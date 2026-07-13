from __future__ import annotations

import base64
import json
from pathlib import Path
from typing import Any


class VisionAnalyzer:
    """Analyze screenshots of error terminals/dashboards using Gemini Vision."""

    def __init__(self, gemini_key: str = "") -> None:
        self.gemini_key = gemini_key

    def analyze_screenshot(self, image_bytes: bytes, context: str = "") -> dict[str, Any]:
        """Analyze an uploaded screenshot and extract error information."""
        if not self.gemini_key:
            return {
                "error_type": "unknown",
                "service": "unknown",
                "severity": "unknown",
                "analysis": "Gemini API key not configured. Cannot analyze screenshot.",
                "recommended_actions": [],
            }

        try:
            return self._call_gemini_vision(image_bytes, context)
        except Exception as exc:
            return {
                "error_type": "analysis_failed",
                "service": "unknown",
                "severity": "unknown",
                "analysis": f"Screenshot analysis failed: {str(exc)}",
                "recommended_actions": [],
            }

    def _call_gemini_vision(self, image_bytes: bytes, context: str = "") -> dict[str, Any]:
        try:
            import google.generativeai as genai
        except ImportError as exc:
            raise RuntimeError("google-generativeai is not installed") from exc

        genai.configure(api_key=self.gemini_key)
        model = genai.GenerativeModel("gemini-2.0-flash")

        b64_image = base64.b64encode(image_bytes).decode("utf-8")

        prompt = f"""You are a senior infrastructure engineer analyzing a screenshot from an engineer's terminal or monitoring dashboard.

Analyze the screenshot and extract:
1. The type of error shown (e.g., Python traceback, shell error, monitoring alert, crash dialog)
2. The service or system affected
3. The severity level (critical, warning, or info)
4. A detailed analysis of what went wrong
5. 3-4 recommended remediation actions

{f"Additional context from the engineer: {context}" if context else ""}

Respond ONLY with a valid JSON object (no markdown, no code fences):
{{
  "error_type": "type of error",
  "service": "affected service name",
  "severity": "critical|warning|info",
  "analysis": "2-3 sentence analysis of what the screenshot shows",
  "extracted_text": "key error message extracted from the screenshot",
  "recommended_actions": ["action 1", "action 2", "action 3"]
}}"""

        response = model.generate_content([
            prompt,
            {"mime_type": "image/png", "data": b64_image},
        ])

        text = getattr(response, "text", "").strip()
        if not text:
            raise RuntimeError("Gemini returned no content")

        if text.startswith("```"):
            text = text.split("\n", 1)[1] if "\n" in text else text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        return json.loads(text)

    def correlate_with_incidents(
        self,
        analysis: dict[str, Any],
        incidents: list,
        embedder: Any = None,
    ) -> list[dict[str, Any]]:
        """Find incidents that match the analyzed screenshot error."""
        if not incidents or not embedder:
            return []

        import numpy as np

        extracted_text = analysis.get("extracted_text", "") or analysis.get("analysis", "")
        if not extracted_text:
            return []

        # Embed the extracted error text
        query_emb = embedder.embed_batch([extracted_text])[0]

        matches = []
        for incident in incidents:
            # Embed the incident summary
            inc_emb = embedder.embed_batch([incident.summary])[0]
            similarity = float(max(0.0, np.dot(query_emb, inc_emb)))

            if similarity > 0.3:
                matches.append({
                    "incident_id": incident.id,
                    "similarity": round(similarity, 3),
                    "summary": incident.summary[:200],
                    "alert_count": incident.alert_count,
                })

        matches.sort(key=lambda x: x["similarity"], reverse=True)
        return matches[:5]
