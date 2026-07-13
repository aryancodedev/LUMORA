from __future__ import annotations

from itertools import product
from typing import Any

import numpy as np

from core.clusterer import cluster_alerts
from core.evaluator import evaluate_clustering
from core.fusion import compute_fusion_matrix
from models.alert import Alert


def optimize_weights(
    alerts: list[Alert],
    embeddings: np.ndarray,
    *,
    min_cluster_size: int = 2,
    min_samples: int = 1,
    candidate_weights: list[dict[str, float]] | None = None,
) -> dict[str, Any]:
    """Run a simple grid search over fusion weights and return the best candidate."""
    if candidate_weights is None:
        candidate_weights = [
            {"temporal": 0.2, "semantic": 0.6, "topological": 0.2},
            {"temporal": 0.3, "semantic": 0.5, "topological": 0.2},
            {"temporal": 0.4, "semantic": 0.4, "topological": 0.2},
            {"temporal": 0.5, "semantic": 0.3, "topological": 0.2},
        ]

    best_result: dict[str, Any] | None = None
    all_evaluated: list[dict[str, Any]] = []

    for weights in candidate_weights:
        distance_matrix = compute_fusion_matrix(alerts, embeddings, weights)
        labels, _ = cluster_alerts(
            distance_matrix,
            min_cluster_size=min_cluster_size,
            min_samples=min_samples,
        )

        truth = np.array([alert.ground_truth_group is not None for alert in alerts], dtype=int)
        metrics = evaluate_clustering(labels, truth)
        result = {
            "weights": weights,
            "labels": labels,
            "metrics": metrics,
        }
        all_evaluated.append({"weights": weights, "metrics": metrics})

        if best_result is None or metrics.get("nmi", float("-inf")) > best_result["metrics"].get("nmi", float("-inf")):
            best_result = result

    if best_result is None:
        raise ValueError("No candidate weights could be evaluated")

    return {
        "best_weights": best_result["weights"],
        "best_labels": best_result["labels"],
        "best_metrics": best_result["metrics"],
        "all_results": all_evaluated,
    }


def optimize_weights_fine(
    alerts: list[Alert],
    embeddings: np.ndarray,
    *,
    min_cluster_size: int = 2,
    min_samples: int = 1,
    step: float = 0.1,
) -> dict[str, Any]:
    """Fine-grained grid search over all weight combinations summing to 1.0.

    Returns best weights, metrics, and a heatmap-ready matrix of NMI scores.
    """
    import itertools

    # Generate all weight combinations where w_t + w_s + w_p = 1.0
    steps = int(1.0 / step) + 1
    values = [round(i * step, 2) for i in range(steps)]
    candidates = []
    for t, s in itertools.product(values, values):
        p = round(1.0 - t - s, 2)
        if 0.0 <= p <= 1.0:
            candidates.append({"temporal": t, "semantic": s, "topological": p})

    best_result: dict[str, Any] | None = None
    all_evaluated: list[dict[str, Any]] = []
    heatmap_data: list[dict[str, float]] = []

    for weights in candidates:
        distance_matrix = compute_fusion_matrix(alerts, embeddings, weights)
        labels, _ = cluster_alerts(
            distance_matrix,
            min_cluster_size=min_cluster_size,
            min_samples=min_samples,
        )

        truth = np.array([alert.ground_truth_group is not None for alert in alerts], dtype=int)
        metrics = evaluate_clustering(labels, truth)

        nmi_val = metrics.get("nmi", float("nan"))
        all_evaluated.append({"weights": weights, "metrics": metrics})
        heatmap_data.append({
            "temporal": weights["temporal"],
            "semantic": weights["semantic"],
            "topological": weights["topological"],
            "nmi": nmi_val if not (isinstance(nmi_val, float) and nmi_val != nmi_val) else 0.0,
        })

        if best_result is None or metrics.get("nmi", float("-inf")) > best_result["metrics"].get("nmi", float("-inf")):
            best_result = {"weights": weights, "metrics": metrics}

    if best_result is None:
        raise ValueError("No candidate weights could be evaluated")

    return {
        "best_weights": best_result["weights"],
        "best_metrics": best_result["metrics"],
        "all_results": all_evaluated,
        "heatmap_data": heatmap_data,
        "candidates_evaluated": len(candidates),
    }
