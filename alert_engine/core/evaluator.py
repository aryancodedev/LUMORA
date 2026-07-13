from __future__ import annotations

import math

import numpy as np

try:
    from sklearn.metrics import adjusted_rand_score, normalized_mutual_info_score, silhouette_score
except ImportError:  # pragma: no cover - exercised in lightweight environments
    adjusted_rand_score = None
    normalized_mutual_info_score = None
    silhouette_score = None


def evaluate_clustering(
    labels: np.ndarray,
    true_labels: np.ndarray | None = None,
    distance_matrix: np.ndarray | None = None,
) -> dict[str, float]:
    """Compute clustering quality metrics using scikit-learn when available.

    The function returns NMI, ARI, and silhouette scores. If true labels are not provided,
    only the silhouette score is computed and the others are set to NaN.
    """
    labels = np.asarray(labels)
    if true_labels is not None:
        true_labels = np.asarray(true_labels)
    else:
        true_labels = None

    metrics: dict[str, float] = {}
    if true_labels is not None and len(true_labels) == len(labels):
        metrics["nmi"] = _normalized_mutual_info(true_labels, labels)
        metrics["ari"] = _adjusted_rand_index(true_labels, labels)
    else:
        metrics["nmi"] = float("nan")
        metrics["ari"] = float("nan")

    if 1 < len(np.unique(labels)) < len(labels):
        metrics["silhouette"] = _silhouette(labels, distance_matrix)
    else:
        metrics["silhouette"] = float("nan")

    return metrics


def _normalized_mutual_info(true_labels: np.ndarray, labels: np.ndarray) -> float:
    if normalized_mutual_info_score is not None:
        return float(normalized_mutual_info_score(true_labels, labels))

    true_values, true_counts = np.unique(true_labels, return_counts=True)
    pred_values, pred_counts = np.unique(labels, return_counts=True)
    if len(true_values) == 0 or len(pred_values) == 0:
        return 0.0

    contingency = np.zeros((len(true_values), len(pred_values)), dtype=float)
    for t, p in zip(true_labels, labels):
        ti = int(np.where(true_values == t)[0][0])
        pi = int(np.where(pred_values == p)[0][0])
        contingency[ti, pi] += 1.0

    total = contingency.sum()
    if total == 0:
        return 0.0

    p_true = true_counts / total
    p_pred = pred_counts / total
    p_joint = contingency / total
    mutual_info = 0.0
    for i in range(len(true_values)):
        for j in range(len(pred_values)):
            if p_joint[i, j] > 0:
                mutual_info += p_joint[i, j] * math.log(p_joint[i, j] / (p_true[i] * p_pred[j]))

    entropy_true = -np.sum(p_true * np.log(p_true))
    entropy_pred = -np.sum(p_pred * np.log(p_pred))
    if entropy_true == 0 or entropy_pred == 0:
        return 0.0
    return mutual_info / max(math.sqrt(entropy_true * entropy_pred), 1e-12)


def _adjusted_rand_index(true_labels: np.ndarray, labels: np.ndarray) -> float:
    if adjusted_rand_score is not None:
        return float(adjusted_rand_score(true_labels, labels))

    if len(true_labels) != len(labels):
        return 0.0
    if len(true_labels) == 0:
        return 0.0

    true_values = np.unique(true_labels)
    pred_values = np.unique(labels)
    if len(true_values) == 0 or len(pred_values) == 0:
        return 0.0

    n = len(true_labels)
    sum_comb = 0.0
    for value in true_values:
        count_true = int(np.sum(true_labels == value))
        sum_comb += count_true * (count_true - 1) / 2.0

    sum_pred = 0.0
    for value in pred_values:
        count_pred = int(np.sum(labels == value))
        sum_pred += count_pred * (count_pred - 1) / 2.0

    sum_cross = 0.0
    for value_t in true_values:
        for value_p in pred_values:
            count = int(np.sum((true_labels == value_t) & (labels == value_p)))
            sum_cross += count * (count - 1) / 2.0

    expected = sum_comb * sum_pred / (n * (n - 1) / 2.0)
    return (sum_cross - expected) / max(0.5 * (sum_comb + sum_pred) - expected, 1e-12)


def _silhouette(labels: np.ndarray, distance_matrix: np.ndarray | None = None) -> float:
    if silhouette_score is not None and distance_matrix is not None:
        return float(silhouette_score(distance_matrix, labels, metric="precomputed"))

    if silhouette_score is not None and distance_matrix is None:
        n = len(labels)
        fake_features = np.arange(n).reshape(-1, 1).astype(float)
        return float(silhouette_score(fake_features, labels))

    unique_labels = np.unique(labels)
    if len(unique_labels) < 2:
        return 0.0

    centers = {}
    for label in unique_labels:
        mask = labels == label
        centers[label] = float(np.mean(np.arange(len(labels))[mask]))

    distances = []
    for index, label in enumerate(labels):
        same = np.where(labels == label)[0]
        other = np.where(labels != label)[0]
        if len(same) <= 1 or len(other) == 0:
            distances.append(0.0)
            continue
        intra = np.mean(np.abs(np.arange(len(labels))[same] - index))
        inter = np.mean(np.abs(np.arange(len(labels))[other] - index))
        distances.append((inter - intra) / max(intra, inter, 1e-12))

    return float(np.mean(distances)) if distances else 0.0
