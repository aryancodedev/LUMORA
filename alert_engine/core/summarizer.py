from __future__ import annotations

import json
from collections import Counter
from datetime import datetime
from typing import Any

from models.alert import Alert
from models.incident import CorrelationEvidence, IncidentReport, TimelineEntry


class Summarizer:
    """Generate structured incident reports with Gemini/Groq and a rich fallback."""

    def __init__(self, gemini_key: str = "", groq_key: str = "") -> None:
        self.gemini_key = gemini_key
        self.groq_key = groq_key

    def summarize(self, alerts: list[Alert], root_cause: Alert) -> str:
        """Generate a one-line summary string (backward compatible).
        
        Use generate_report() for the full structured report.
        """
        if not alerts:
            return "No alerts available"
        report = self.generate_report(alerts, root_cause)
        return report.executive_summary or self._template_summary(alerts, root_cause)

    def generate_report(
        self,
        alerts: list[Alert],
        root_cause: Alert,
        correlation_evidence: CorrelationEvidence | None = None,
    ) -> IncidentReport:
        """Generate a full structured incident report."""
        if not alerts:
            return IncidentReport(executive_summary="No alerts available", generated_by="template")

        # Build deterministic sections (no LLM needed)
        timeline = self._build_timeline(alerts, root_cause)
        impact = self._build_impact_assessment(alerts)
        blast_radius = self._build_blast_radius(alerts)
        duration = 0.0
        if len(alerts) >= 2:
            timestamps = sorted(a.timestamp for a in alerts)
            duration = (timestamps[-1] - timestamps[0]).total_seconds()

        evidence = correlation_evidence or CorrelationEvidence()

        # Try LLM for narrative sections
        executive_summary = ""
        root_cause_analysis = ""
        recommended_actions: list[str] = []
        generated_by = "template"

        prompt = self._build_structured_prompt(alerts, root_cause, impact, evidence)

        if self.gemini_key:
            try:
                llm_result = self._call_gemini_structured(prompt)
                executive_summary = llm_result.get("executive_summary", "")
                root_cause_analysis = llm_result.get("root_cause_analysis", "")
                recommended_actions = llm_result.get("recommended_actions", [])
                generated_by = "gemini"
            except Exception:
                pass

        if not executive_summary and self.groq_key:
            try:
                llm_result = self._call_groq_structured(prompt)
                executive_summary = llm_result.get("executive_summary", "")
                root_cause_analysis = llm_result.get("root_cause_analysis", "")
                recommended_actions = llm_result.get("recommended_actions", [])
                generated_by = "groq"
            except Exception:
                pass

        # Fallback if both LLMs fail
        if not executive_summary:
            executive_summary = self._template_summary(alerts, root_cause)
            root_cause_analysis = (
                f"Root cause identified as [{root_cause.severity.upper()}] "
                f"{root_cause.service}/{root_cause.host}: {root_cause.message}. "
                f"This was the earliest alert in the cluster with the highest severity."
            )
            recommended_actions = self._template_actions(alerts, root_cause)
            generated_by = "template"

        return IncidentReport(
            executive_summary=executive_summary,
            impact_assessment=impact,
            root_cause_analysis=root_cause_analysis,
            recommended_actions=recommended_actions,
            timeline=timeline,
            correlation_evidence=evidence,
            blast_radius=blast_radius,
            duration_seconds=duration,
            generated_by=generated_by,
        )

    # ── Deterministic builders (no LLM) ──────────────────────────

    def _build_timeline(self, alerts: list[Alert], root_cause: Alert) -> list[TimelineEntry]:
        """Build a chronological timeline of key alerts (max 10 entries)."""
        sorted_alerts = sorted(alerts, key=lambda a: a.timestamp)

        # Always include root cause + first + last + sample of critical alerts
        key_alerts: list[Alert] = []
        seen_ids: set[str] = set()

        for a in [root_cause, sorted_alerts[0], sorted_alerts[-1]]:
            if a.id not in seen_ids:
                key_alerts.append(a)
                seen_ids.add(a.id)

        # Add critical alerts
        for a in sorted_alerts:
            if a.id not in seen_ids and a.severity == "critical":
                key_alerts.append(a)
                seen_ids.add(a.id)
            if len(key_alerts) >= 8:
                break

        # Fill remaining slots with evenly spaced alerts
        if len(key_alerts) < 8 and len(sorted_alerts) > len(key_alerts):
            remaining = [a for a in sorted_alerts if a.id not in seen_ids]
            step = max(1, len(remaining) // (8 - len(key_alerts)))
            for i in range(0, len(remaining), step):
                if len(key_alerts) >= 10:
                    break
                key_alerts.append(remaining[i])

        key_alerts.sort(key=lambda a: a.timestamp)

        return [
            TimelineEntry(
                timestamp=a.timestamp,
                severity=a.severity,
                service=a.service,
                host=a.host,
                message=a.message[:120],
                is_root_cause=(a.id == root_cause.id),
            )
            for a in key_alerts
        ]

    def _build_impact_assessment(self, alerts: list[Alert]) -> str:
        """Build a deterministic impact assessment string."""
        sev_counts = Counter(a.severity for a in alerts)
        services = sorted({a.service for a in alerts if a.service})
        hosts = sorted({a.host for a in alerts if a.host})
        racks = sorted({a.topology.get("rack", "") for a in alerts if a.topology.get("rack")})

        parts = [
            f"Affected Services: {', '.join(services[:6])}",
            f"Affected Hosts: {len(hosts)} hosts across {len(racks)} rack(s)",
            f"Severity Breakdown: {', '.join(f'{k}={v}' for k, v in sorted(sev_counts.items()))}",
        ]
        if len(alerts) >= 2:
            ts = sorted(a.timestamp for a in alerts)
            delta = ts[-1] - ts[0]
            mins = delta.total_seconds() / 60
            parts.append(f"Duration: {mins:.1f} minutes ({ts[0].strftime('%H:%M:%S')} → {ts[-1].strftime('%H:%M:%S')})")

        return " | ".join(parts)

    def _build_blast_radius(self, alerts: list[Alert]) -> dict[str, list[str]]:
        """Build rack → [midplane → [node_card]] blast radius map."""
        radius: dict[str, list[str]] = {}
        for a in alerts:
            rack = a.topology.get("rack", "unknown")
            midplane = a.topology.get("midplane", "")
            node_card = a.topology.get("node_card", "")
            location = f"{midplane}-{node_card}" if midplane and node_card else a.host
            if rack not in radius:
                radius[rack] = []
            if location and location not in radius[rack]:
                radius[rack].append(location)
        return radius

    # ── LLM calls ────────────────────────────────────────────────

    def _build_structured_prompt(
        self,
        alerts: list[Alert],
        root_cause: Alert,
        impact: str,
        evidence: CorrelationEvidence,
    ) -> str:
        sample = alerts[:15]
        lines = "\n".join(
            f"  - [{a.severity}] {a.service}/{a.host} @ {a.timestamp.strftime('%H:%M:%S')}: {a.message[:100]}"
            for a in sorted(sample, key=lambda x: x.timestamp)
        )
        return f"""You are a senior infrastructure incident analyst at a supercomputer facility.
Analyze the following correlated alert cluster and produce a structured incident report.

ROOT CAUSE ALERT:
  [{root_cause.severity}] {root_cause.service}/{root_cause.host} @ {root_cause.timestamp.strftime('%H:%M:%S')}
  Message: {root_cause.message}

IMPACT:
  {impact}

CORRELATION EVIDENCE:
  Temporal similarity: {evidence.avg_temporal_score:.2f}
  Semantic similarity: {evidence.avg_semantic_score:.2f}
  Topological similarity: {evidence.avg_topological_score:.2f}

SAMPLE ALERTS ({len(alerts)} total):
{lines}

Respond ONLY with a valid JSON object (no markdown, no code fences) in this exact format:
{{
  "executive_summary": "2-3 sentence description of what happened, the impact, and the root cause",
  "root_cause_analysis": "Detailed explanation of WHY this alert is the root cause, what evidence supports it",
  "recommended_actions": ["action 1", "action 2", "action 3"]
}}"""

    def _call_gemini_structured(self, prompt: str) -> dict[str, Any]:
        try:
            import google.generativeai as genai
        except ImportError as exc:
            raise RuntimeError("google-generativeai is not installed") from exc

        genai.configure(api_key=self.gemini_key)
        model = genai.GenerativeModel("gemini-2.0-flash")
        response = model.generate_content(prompt)
        text = getattr(response, "text", "").strip()
        if not text:
            raise RuntimeError("Gemini returned no content")

        # Strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("\n", 1)[1] if "\n" in text else text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        return json.loads(text)

    def _call_groq_structured(self, prompt: str) -> dict[str, Any]:
        try:
            from groq import Groq
        except ImportError as exc:
            raise RuntimeError("groq is not installed") from exc

        client = Groq(api_key=self.groq_key)
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600,
            temperature=0.2,
        )
        content = response.choices[0].message.content.strip()
        if not content:
            raise RuntimeError("Groq returned no content")

        if content.startswith("```"):
            content = content.split("\n", 1)[1] if "\n" in content else content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        return json.loads(content)

    # ── Fallbacks ────────────────────────────────────────────────

    def _template_summary(self, alerts: list[Alert], root_cause: Alert) -> str:
        services = sorted({a.service for a in alerts if a.service})
        services_text = ", ".join(services[:4])
        if len(services) > 4:
            services_text += f" and {len(services) - 4} more"
        sev_counts = Counter(a.severity for a in alerts)
        critical_pct = round(sev_counts.get("critical", 0) / max(len(alerts), 1) * 100)
        return (
            f"A {root_cause.severity} {root_cause.service} failure on {root_cause.host} "
            f"triggered a cascade of {len(alerts)} alerts across {services_text}. "
            f"{critical_pct}% of alerts were critical severity."
        )

    def _template_actions(self, alerts: list[Alert], root_cause: Alert) -> list[str]:
        actions = [
            f"Investigate {root_cause.service} on {root_cause.host} for the reported failure",
            f"Check hardware health of {root_cause.topology.get('rack', 'affected rack')}",
        ]
        services = sorted({a.service for a in alerts if a.service and a.service != root_cause.service})
        if services:
            actions.append(f"Verify dependent services ({', '.join(services[:3])}) have recovered")
        actions.append("Review system logs for additional context around the incident timeframe")
        return actions
