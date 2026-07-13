from __future__ import annotations

import numpy as np

from models.alert import Alert

SEVERITY_VALUE = {"critical": 1.0, "warning": 0.6, "info": 0.2}


def identify_root_cause(
    cluster_alerts: list[Alert],
    w_time: float = 0.5,
    w_severity: float = 0.3,
    w_centrality: float = 0.2,
) -> Alert:
    """Select the most likely root-cause alert using time, severity, and centrality heuristics."""
    if not cluster_alerts:
        raise ValueError("cluster_alerts must not be empty")

    if len(cluster_alerts) == 1:
        return cluster_alerts[0]

    n_alerts = len(cluster_alerts)
    sorted_indices = sorted(range(n_alerts), key=lambda idx: cluster_alerts[idx].timestamp)

    time_scores = np.zeros(n_alerts, dtype=float)
    for rank, index in enumerate(sorted_indices):
        time_scores[index] = 1.0 - (rank / (n_alerts - 1))

    severity_scores = np.array([SEVERITY_VALUE.get(alert.severity.lower(), 0.3) for alert in cluster_alerts], dtype=float)

    service_counts: dict[str, int] = {}
    for alert in cluster_alerts:
        service_counts[alert.service] = service_counts.get(alert.service, 0) + 1

    max_count = max(service_counts.values()) if service_counts else 1
    centrality_scores = np.array(
        [service_counts.get(alert.service, 0) / max_count for alert in cluster_alerts],
        dtype=float,
    )

    composite_scores = (
        w_time * time_scores
        + w_severity * severity_scores
        + w_centrality * centrality_scores
    )
    best_index = int(np.argmax(composite_scores))
    return cluster_alerts[best_index]
