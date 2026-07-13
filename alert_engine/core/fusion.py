from __future__ import annotations

import numpy as np

try:
    from sklearn.metrics.pairwise import cosine_similarity
except ImportError:  # pragma: no cover - exercised in lightweight environments
    cosine_similarity = None

from core.scorers import temporal_score, topological_score
from models.alert import Alert


def compute_fusion_matrix(
    alerts: list[Alert],
    embeddings: np.ndarray,
    weights: dict[str, float],
    sigma: float = 300.0,
) -> np.ndarray:
    """Fuse temporal, semantic, and topological signals into a distance matrix."""
    n_alerts = len(alerts)
    if n_alerts == 0:
        return np.zeros((0, 0), dtype=float)

    temporal_weight = float(weights.get("temporal", 0.3))
    semantic_weight = float(weights.get("semantic", 0.5))
    topological_weight = float(weights.get("topological", 0.2))

    semantic_matrix = _cosine_similarity(embeddings)
    temporal_matrix = np.eye(n_alerts, dtype=float)
    topological_matrix = np.eye(n_alerts, dtype=float)

    for i in range(n_alerts):
        for j in range(i + 1, n_alerts):
            temporal_value = temporal_score(alerts[i].timestamp, alerts[j].timestamp, sigma=sigma)
            topology_value = topological_score(alerts[i], alerts[j])

            temporal_matrix[i, j] = temporal_value
            temporal_matrix[j, i] = temporal_value

            topological_matrix[i, j] = topology_value
            topological_matrix[j, i] = topology_value

    similarity_matrix = (
        temporal_weight * temporal_matrix
        + semantic_weight * semantic_matrix
        + topological_weight * topological_matrix
    )
    distance_matrix = 1.0 - similarity_matrix
    np.fill_diagonal(distance_matrix, 0.0)
    return np.clip(distance_matrix, 0.0, 1.0)


def _cosine_similarity(embeddings: np.ndarray) -> np.ndarray:
    if embeddings.size == 0:
        return np.zeros((0, 0), dtype=float)

    if cosine_similarity is not None:
        return np.clip(cosine_similarity(embeddings), 0.0, 1.0)

    norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
    safe_norms = np.where(norms == 0.0, 1.0, norms)
    normalized = embeddings / safe_norms
    similarity = normalized @ normalized.T
    return np.clip(similarity, 0.0, 1.0)
