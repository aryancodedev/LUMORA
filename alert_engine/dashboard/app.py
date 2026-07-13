from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

import httpx
import streamlit as st
import plotly.express as px
import plotly.graph_objects as go
import pandas as pd

APP_ROOT = Path(__file__).resolve().parents[1]
if str(APP_ROOT) not in sys.path:
    sys.path.insert(0, str(APP_ROOT))

from data.bgl_parser import parse_bgl_line

API_BASE = os.getenv("ALERT_API_BASE", "http://127.0.0.1:8000/api")


def _format_metric(value: Any, *, digits: int = 3) -> str:
    if value is None or (isinstance(value, float) and value != value):
        return "n/a"
    if isinstance(value, (int, float)):
        return f"{float(value):.{digits}f}"
    return str(value)


def _severity_color(severity: str) -> str:
    return {"critical": "🔴", "warning": "🟡", "info": "🟢"}.get(severity, "⚪")


# ── Page Config ──────────────────────────────────────────────
st.set_page_config(page_title="Alert Correlation Engine", layout="wide", page_icon="🚨")

st.markdown("""
<style>
    .stMetric { border: 1px solid #333; border-radius: 8px; padding: 10px; }
    .incident-card { border: 1px solid #444; border-radius: 10px; padding: 15px; margin-bottom: 10px; }
</style>
""", unsafe_allow_html=True)

st.title("🚨 Alert Correlation & Deduplication Engine")
st.caption("Synergy 2026 HPE Hackathon — Problem #10 | Real BGL Supercomputer Data")

# ── Sidebar ──────────────────────────────────────────────────
with st.sidebar:
    # System Status
    st.header("📊 System Status")
    try:
        status_resp = httpx.get(f"{API_BASE}/status", timeout=5)
        if status_resp.status_code == 200:
            status = status_resp.json()
            components = status.get("components", {})
            for name, info in components.items():
                s = info.get("status", "unknown")
                icon = "🟢" if s in ("healthy", "available", "configured") else "🔴" if s == "degraded" else "⚪"
                st.caption(f"{icon} {name.replace('_', ' ').title()}: {s}")
        else:
            st.caption("⚪ API: unreachable")
    except Exception:
        st.error("❌ API Server Offline")

    st.divider()

    # Fusion Weights
    st.header("⚙️ Fusion Weights")
    raw_temporal = st.slider("Temporal", 0.0, 1.0, 0.3, 0.05)
    raw_semantic = st.slider("Semantic", 0.0, 1.0, 0.5, 0.05)
    raw_topological = st.slider("Topological", 0.0, 1.0, 0.2, 0.05)

    total = raw_temporal + raw_semantic + raw_topological
    if total > 0:
        temporal_weight = raw_temporal / total
        semantic_weight = raw_semantic / total
        topological_weight = raw_topological / total
    else:
        temporal_weight, semantic_weight, topological_weight = 0.33, 0.34, 0.33
    st.caption(f"Normalized: T={temporal_weight:.2f} S={semantic_weight:.2f} P={topological_weight:.2f}")

    st.divider()

    # Input
    st.header("📤 Input")
    uploaded_file = st.file_uploader("Upload a BGL log", type=["log", "txt"])

    st.header("🧪 Actions")
    correlate_button = st.button("🔗 Correlate Alerts", use_container_width=True, type="primary")
    optimize_button = st.button("⚡ Optimize Weights", use_container_width=True)
    optimize_fine_button = st.button("🔬 Fine-Grained Optimize", use_container_width=True)

    st.divider()

    # Screenshot Analysis
    st.header("📸 Visual Analysis")
    screenshot_file = st.file_uploader("Upload Error Screenshot", type=["png", "jpg", "jpeg", "webp"], key="screenshot")
    screenshot_context = st.text_area("Context (optional)", placeholder="e.g., This appeared after deploying v2.3", height=60)
    analyze_screenshot_btn = st.button("🔍 Analyze Screenshot", use_container_width=True)


# ── Main Area ────────────────────────────────────────────────

if uploaded_file is not None:
    raw_text = uploaded_file.read().decode("utf-8", errors="ignore")
    alerts = [alert for line in raw_text.splitlines() if (alert := parse_bgl_line(line)) is not None]

    if not alerts:
        st.warning("No alerts could be parsed from the uploaded log")
        st.stop()

    payload = [alert.model_dump(mode="json") for alert in alerts]

    # Show raw alert count
    st.info(f"📋 Parsed **{len(alerts)}** alerts from uploaded log file")

    # ── Correlate ────────────────────────────────────────────
    if correlate_button:
        with st.spinner("Correlating alerts..."):
            try:
                httpx.put(
                    f"{API_BASE}/config/weights",
                    json={"temporal": temporal_weight, "semantic": semantic_weight, "topological": topological_weight},
                    timeout=20,
                )
                response = httpx.post(f"{API_BASE}/alerts/correlate", json=payload, timeout=180)
                response.raise_for_status()
                result = response.json()
            except Exception as exc:
                st.error(f"API request failed: {exc}")
                st.stop()

        st.session_state["result"] = result
        st.session_state["raw_alerts"] = alerts
        st.session_state["payload"] = payload

    # ── Display Results ──────────────────────────────────────
    if "result" in st.session_state:
        result = st.session_state["result"]
        alerts = st.session_state.get("raw_alerts", alerts)
        metrics = result.get("metrics", {})
        incidents = result.get("incidents", [])

        # KPI Metrics Bar
        st.subheader("📈 Key Metrics")
        kpi_cols = st.columns(7)
        alerts_in = metrics.get("alerts_considered", 0)
        dupes = metrics.get("duplicates_removed", 0)
        inc_count = len(incidents)
        noise_count = metrics.get("noise_alert_count", 0)
        noise_pct = round((1 - inc_count * 5 / max(alerts_in, 1)) * 100, 1) if alerts_in > 0 else 0
        total_hours = sum(i.get("engineer_hours_saved", 0) for i in incidents)

        kpi_cols[0].metric("Raw Alerts", len(alerts))
        kpi_cols[1].metric("After Dedup", alerts_in, delta=f"-{dupes} dupes")
        kpi_cols[2].metric("Incidents", inc_count)
        kpi_cols[3].metric("NMI Score", _format_metric(metrics.get("nmi")))
        kpi_cols[4].metric("ARI Score", _format_metric(metrics.get("ari")))
        kpi_cols[5].metric("Silhouette", _format_metric(metrics.get("silhouette")))
        kpi_cols[6].metric("Hours Saved", f"{total_hours:.1f}h")

        st.divider()

        # ── Timeline Chart ───────────────────────────────────
        st.subheader("⏱️ Alert Timeline")
        alert_df = pd.DataFrame([
            {
                "timestamp": a.timestamp,
                "severity": a.severity,
                "service": a.service,
                "message": a.message[:60],
            }
            for a in alerts
        ])

        if not alert_df.empty and "timestamp" in alert_df.columns:
            alert_df["minute"] = alert_df["timestamp"].dt.floor("min")
            timeline_data = alert_df.groupby(["minute", "severity"]).size().reset_index(name="count")

            fig_timeline = px.bar(
                timeline_data,
                x="minute",
                y="count",
                color="severity",
                color_discrete_map={"critical": "#ef4444", "warning": "#f59e0b", "info": "#22c55e"},
                title="Alert Volume Over Time",
                labels={"minute": "Time", "count": "Alert Count"},
            )
            fig_timeline.update_layout(
                height=300,
                margin=dict(l=20, r=20, t=40, b=20),
                legend=dict(orientation="h", yanchor="bottom", y=1.02),
            )
            st.plotly_chart(fig_timeline, use_container_width=True)

        st.divider()

        # ── Side-by-Side: Raw Stream vs Correlated View ─────
        st.subheader("🔀 Raw Alerts vs. Correlated Incidents")
        left_col, right_col = st.columns([1, 1])

        with left_col:
            st.markdown("#### 📋 Raw Alert Stream")
            raw_df = pd.DataFrame([
                {
                    "Time": a.timestamp.strftime("%H:%M:%S") if hasattr(a.timestamp, 'strftime') else str(a.timestamp)[:8],
                    "Sev": _severity_color(a.severity),
                    "Service": a.service,
                    "Host": a.host[:20],
                    "Message": a.message[:50],
                }
                for a in sorted(alerts, key=lambda x: x.timestamp)[:200]
            ])
            st.dataframe(raw_df, use_container_width=True, height=500)

        with right_col:
            st.markdown("#### 🎯 Correlated Incidents")
            for incident in incidents:
                sev_dist = incident.get("severity_distribution", {})
                crit_count = sev_dist.get("critical", 0)
                warn_count = sev_dist.get("warning", 0)

                with st.container(border=True):
                    header_col, conf_col = st.columns([3, 1])
                    with header_col:
                        st.markdown(f"**{incident['id']}** — {incident['root_cause']['service']}")
                    with conf_col:
                        conf = incident.get("confidence", 0)
                        st.markdown(f"**{conf:.0%}** conf")

                    st.caption(incident.get("summary", "")[:150])

                    tag_cols = st.columns(4)
                    tag_cols[0].caption(f"🔴 {crit_count} critical")
                    tag_cols[1].caption(f"🟡 {warn_count} warning")
                    tag_cols[2].caption(f"📊 {incident.get('alert_count', 0)} alerts")
                    tag_cols[3].caption(f"⏱️ {incident.get('engineer_hours_saved', 0):.1f}h saved")

                    # Drill-down expander
                    with st.expander(f"📋 Full Report — {incident['id']}"):
                        report = incident.get("report", {})

                        if report.get("executive_summary"):
                            st.markdown("**Executive Summary**")
                            st.write(report["executive_summary"])

                        if report.get("impact_assessment"):
                            st.markdown("**Impact Assessment**")
                            st.write(report["impact_assessment"])

                        if report.get("root_cause_analysis"):
                            st.markdown("**Root Cause Analysis**")
                            st.write(report["root_cause_analysis"])

                        if report.get("recommended_actions"):
                            st.markdown("**Recommended Actions**")
                            for idx, action in enumerate(report["recommended_actions"], 1):
                                st.write(f"{idx}. {action}")

                        # Correlation Evidence
                        evidence = report.get("correlation_evidence", {})
                        if evidence:
                            st.markdown("**Correlation Evidence**")
                            ev_cols = st.columns(3)
                            ev_cols[0].metric("Temporal", f"{evidence.get('avg_temporal_score', 0):.0%}")
                            ev_cols[1].metric("Semantic", f"{evidence.get('avg_semantic_score', 0):.0%}")
                            ev_cols[2].metric("Topological", f"{evidence.get('avg_topological_score', 0):.0%}")

                        # Timeline
                        timeline_entries = report.get("timeline", [])
                        if timeline_entries:
                            st.markdown("**Timeline**")
                            for entry in timeline_entries:
                                ts = entry.get("timestamp", "")
                                if isinstance(ts, str) and len(ts) > 10:
                                    ts = ts[11:19]
                                sev = entry.get("severity", "info")
                                icon = "🎯" if entry.get("is_root_cause") else _severity_color(sev)
                                st.caption(f"{icon} {ts} [{sev.upper()}] {entry.get('service', '')}/{entry.get('host', '')[:15]}: {entry.get('message', '')[:80]}")

                        # Blast Radius
                        blast = report.get("blast_radius", {})
                        if blast:
                            st.markdown("**Blast Radius**")
                            for rack, locations in blast.items():
                                st.caption(f"🏗️ {rack}: {', '.join(locations[:6])}")

                        st.caption(f"_Report generated by: {report.get('generated_by', 'template')}_")

        st.divider()

        # ── Severity Distribution ────────────────────────────
        st.subheader("📊 Severity Distribution Across Incidents")
        sev_data = []
        for inc in incidents:
            for sev, count in inc.get("severity_distribution", {}).items():
                sev_data.append({"Incident": inc["id"], "Severity": sev, "Count": count})

        if sev_data:
            sev_df = pd.DataFrame(sev_data)
            fig_sev = px.bar(
                sev_df, x="Incident", y="Count", color="Severity",
                color_discrete_map={"critical": "#ef4444", "warning": "#f59e0b", "info": "#22c55e"},
                title="Severity Distribution per Incident",
            )
            fig_sev.update_layout(height=300, margin=dict(l=20, r=20, t=40, b=20))
            st.plotly_chart(fig_sev, use_container_width=True)

        # ── Cross-Cluster Links ──────────────────────────────
        try:
            links_resp = httpx.get(f"{API_BASE}/incidents/cross-cluster-links", timeout=10)
            if links_resp.status_code == 200:
                links_data = links_resp.json()
                links = links_data.get("links", [])
                if links:
                    st.subheader("🔗 Cross-Cluster Root Cause Links")
                    for link in links:
                        st.info(f"🔗 {link.get('explanation', '')}")
        except Exception:
            pass

    # ── Optimize Weights ─────────────────────────────────────
    if optimize_button and "payload" in st.session_state:
        with st.spinner("Optimizing weights..."):
            try:
                response = httpx.post(f"{API_BASE}/weights/optimize", json=st.session_state["payload"], timeout=120)
                response.raise_for_status()
                optimization = response.json()
            except Exception as exc:
                st.error(f"Weight optimization failed: {exc}")
                st.stop()
        st.subheader("⚡ Optimized Weights")
        opt_cols = st.columns(3)
        best = optimization.get("best_weights", {})
        opt_cols[0].metric("Temporal", f"{best.get('temporal', 0):.2f}")
        opt_cols[1].metric("Semantic", f"{best.get('semantic', 0):.2f}")
        opt_cols[2].metric("Topological", f"{best.get('topological', 0):.2f}")
        st.json(optimization.get("best_metrics", {}))

    # ── Fine-Grained Optimizer ───────────────────────────────
    if optimize_fine_button and "payload" in st.session_state:
        with st.spinner("Running fine-grained optimization (this may take 30-60 seconds)..."):
            try:
                response = httpx.post(f"{API_BASE}/weights/optimize-fine", json=st.session_state["payload"], timeout=300)
                response.raise_for_status()
                fine_result = response.json()
            except Exception as exc:
                st.error(f"Fine-grained optimization failed: {exc}")
                st.stop()
        st.subheader("🔬 Fine-Grained Optimization Results")
        best = fine_result.get("best_weights", {})
        st.write(f"**Best weights:** T={best.get('temporal', 0):.2f} S={best.get('semantic', 0):.2f} P={best.get('topological', 0):.2f}")
        st.write(f"**Candidates evaluated:** {fine_result.get('candidates_evaluated', 0)}")

        heatmap = fine_result.get("heatmap_data", [])
        if heatmap:
            hm_df = pd.DataFrame(heatmap)
            fig_hm = px.scatter_3d(
                hm_df, x="temporal", y="semantic", z="topological",
                color="nmi", size="nmi",
                color_continuous_scale="Viridis",
                title="NMI Score Across Weight Space",
            )
            fig_hm.update_layout(height=500)
            st.plotly_chart(fig_hm, use_container_width=True)


# ── Screenshot Analysis ──────────────────────────────────────
if screenshot_file and analyze_screenshot_btn:
    with st.spinner("Analyzing screenshot with Gemini Vision..."):
        try:
            files = {"file": (screenshot_file.name, screenshot_file.getvalue(), screenshot_file.type)}
            data = {"context": screenshot_context}
            response = httpx.post(f"{API_BASE}/analyze/screenshot", files=files, data=data, timeout=60)
            response.raise_for_status()
            ss_result = response.json()
        except Exception as exc:
            st.error(f"Screenshot analysis failed: {exc}")
            ss_result = None

    if ss_result:
        st.subheader("📸 Screenshot Analysis Results")

        analysis = ss_result.get("analysis", {})
        ss_cols = st.columns(3)
        ss_cols[0].metric("Error Type", analysis.get("error_type", "unknown"))
        ss_cols[1].metric("Service", analysis.get("service", "unknown"))
        ss_cols[2].metric("Severity", analysis.get("severity", "unknown"))

        st.markdown("**Analysis:**")
        st.write(analysis.get("analysis", "No analysis available"))

        if analysis.get("extracted_text"):
            st.markdown("**Extracted Error Text:**")
            st.code(analysis["extracted_text"])

        actions = analysis.get("recommended_actions", [])
        if actions:
            st.markdown("**Recommended Actions:**")
            for idx, action in enumerate(actions, 1):
                st.write(f"{idx}. {action}")

        correlated = ss_result.get("correlated_incidents", [])
        if correlated:
            st.markdown("**🔗 Correlated Active Incidents:**")
            for match in correlated:
                st.info(f"**{match['incident_id']}** (similarity: {match['similarity']:.0%}) — {match['summary'][:100]}")

elif not uploaded_file:
    st.info("👈 Upload a BGL log file using the sidebar to get started. You can also upload error screenshots for AI analysis.")
