from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.evaluator import evaluate_clustering
from core.optimizer import optimize_weights
from models.alert import Alert


def _build_sample_alerts() -> list[Alert]:
    base = [
        Alert(timestamp="2024-01-01T00:00:00", source="x", severity="critical", service="svc-a", host="R01-M1-N1", message="root cause alpha"),
        Alert(timestamp="2024-01-01T00:00:30", source="x", severity="warning", service="svc-a", host="R01-M1-N1", message="root cause alpha"),
        Alert(timestamp="2024-01-01T00:01:00", source="x", severity="warning", service="svc-b", host="R01-M1-N2", message="impact beta"),
        Alert(timestamp="2024-01-01T00:01:30", source="x", severity="info", service="svc-b", host="R01-M1-N2", message="impact beta"),
    ]
    for alert in base:
        alert.ground_truth_group = "group-1" if alert.service in {"svc-a", "svc-b"} else None
    return base


def test_evaluate_clustering_returns_metrics() -> None:
    labels = np.array([0, 0, 1, 1])
    truth = np.array([0, 0, 1, 1])
    metrics = evaluate_clustering(labels, truth)
    assert metrics["nmi"] >= 1.0
    assert metrics["ari"] >= 1.0


def test_optimize_weights_returns_best_candidate() -> None:
    alerts = _build_sample_alerts()
    embeddings = np.eye(len(alerts), 4)
    result = optimize_weights(alerts, embeddings, min_cluster_size=2, min_samples=1)
    assert "temporal" in result["best_weights"]
    assert result["best_metrics"]["nmi"] >= 0.0
