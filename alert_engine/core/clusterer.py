from __future__ import annotations

import numpy as np

try:
    from sklearn.cluster import HDBSCAN
except ImportError:  # pragma: no cover - exercised in lightweight environments
    HDBSCAN = None


def cluster_alerts(
    distance_matrix: np.ndarray,
    min_cluster_size: int = 3,
    min_samples: int = 2,
) -> tuple[np.ndarray, np.ndarray]:
    """Cluster alerts using HDBSCAN when available and a simple fallback otherwise."""
    if distance_matrix.shape[0] == 0:
        return np.array([], dtype=int), np.array([], dtype=float)

    if HDBSCAN is not None:
        try:
            clusterer = HDBSCAN(
                min_cluster_size=min_cluster_size,
                min_samples=min_samples,
                metric="precomputed",
                cluster_selection_method="eom",
            )
            clusterer.fit(distance_matrix.copy())
            if np.all(clusterer.labels_ == -1):
                return _fallback_cluster(distance_matrix, threshold=0.35)
            return clusterer.labels_, clusterer.probabilities_
        except Exception:
            pass

    return _fallback_cluster(distance_matrix, threshold=0.35)


def _fallback_cluster(distance_matrix: np.ndarray, *, threshold: float) -> tuple[np.ndarray, np.ndarray]:
    labels = np.full(distance_matrix.shape[0], -1, dtype=int)
    probabilities = np.zeros(distance_matrix.shape[0], dtype=float)
    next_label = 0

    for index in range(distance_matrix.shape[0]):
        if labels[index] != -1:
            continue

        stack = [index]
        labels[index] = next_label
        while stack:
            current = stack.pop()
            for neighbor in range(distance_matrix.shape[0]):
                if labels[neighbor] != -1:
                    continue
                if distance_matrix[current, neighbor] <= threshold:
                    labels[neighbor] = next_label
                    stack.append(neighbor)

        probabilities[labels == next_label] = 0.8
        next_label += 1

    return labels, probabilities
