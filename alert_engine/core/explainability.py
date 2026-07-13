from __future__ import annotations

from typing import Any

import numpy as np

from core.scorers import topological_score
from models.alert import Alert
from models.incident import Incident


def compute_cross_cluster_links(
    incidents: list[Incident],
    *,
    topological_threshold: float = 0.4,
) -> list[dict[str, Any]]:
    """Detect when two incidents share a common upstream root cause.

    Two incidents are linked if their root cause alerts have high topological
    similarity (same rack or midplane), suggesting a shared physical failure.
    """
    links: list[dict[str, Any]] = []

    for i in range(len(incidents)):
        for j in range(i + 1, len(incidents)):
            inc_a = incidents[i]
            inc_b = incidents[j]

            topo_score = topological_score(inc_a.root_cause, inc_b.root_cause)

            if topo_score >= topological_threshold:
                # Check if they share rack or midplane
                rack_a = inc_a.root_cause.topology.get("rack", "")
                rack_b = inc_b.root_cause.topology.get("rack", "")
                midplane_a = inc_a.root_cause.topology.get("midplane", "")
                midplane_b = inc_b.root_cause.topology.get("midplane", "")

                shared_level = "unknown"
                if rack_a and rack_a == rack_b:
                    shared_level = "rack"
                    if midplane_a and midplane_a == midplane_b:
                        shared_level = "midplane"

                links.append({
                    "incident_a": inc_a.id,
                    "incident_b": inc_b.id,
                    "topological_similarity": round(topo_score, 3),
                    "shared_level": shared_level,
                    "shared_location": f"{rack_a}-{midplane_a}" if shared_level == "midplane" else rack_a,
                    "explanation": (
                        f"{inc_a.id} and {inc_b.id} likely share an upstream root cause: "
                        f"both originate from {shared_level} {rack_a}"
                        + (f"-{midplane_a}" if shared_level == "midplane" else "")
                        + f" (topological similarity: {topo_score:.0%})"
                    ),
                })

    return links


def generate_cluster_explanation(incident: Incident) -> str:
    """Generate a human-readable explanation of why alerts are grouped."""
    evidence = incident.report.correlation_evidence

    lines = [
        f"WHY THESE {incident.alert_count} ALERTS ARE IN {incident.id}:",
        "",
        "Signal Breakdown:",
        f"├── Temporal:     {evidence.avg_temporal_score:.0%} — alerts close in time",
        f"├── Semantic:     {evidence.avg_semantic_score:.0%} — similar message content",
        f"└── Topological:  {evidence.avg_topological_score:.0%} — same physical location",
        "",
        f"Fusion Score:     {evidence.fusion_score:.3f}",
        f"HDBSCAN Confidence: {incident.confidence:.1%}",
    ]

    if incident.report.blast_radius:
        lines.append("")
        lines.append("Blast Radius:")
        for rack, locations in incident.report.blast_radius.items():
            lines.append(f"  {rack}: {', '.join(locations[:5])}")

    return "\n".join(lines)
