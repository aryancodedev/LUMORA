from __future__ import annotations

from collections import Counter
from typing import Any

import numpy as np

from core.clusterer import cluster_alerts
from core.dedup import deduplicate
from core.embedder import Embedder
from core.fusion import compute_fusion_matrix
from core.root_cause import identify_root_cause
from core.summarizer import Summarizer
from models.alert import Alert
from models.incident import CorrelationResult, Incident


class AlertCorrelationEngine:
    def __init__(self, embedder: Embedder | None = None, config: dict[str, Any] | None = None) -> None:
        self.embedder = embedder or Embedder()
        config = config or {}
        self.summarizer = Summarizer(
            gemini_key=str(config.get("gemini_api_key", "") or ""),
            groq_key=str(config.get("groq_api_key", "") or ""),
        )
        self.weights = config.get("fusion_weights", {"temporal": 0.3, "semantic": 0.5, "topological": 0.2})
        self.hdbscan_params = config.get("hdbscan", {"min_cluster_size": 3, "min_samples": 2})
        self.sigma = float(config.get("temporal_sigma", 300.0))
        self.root_cause_weights = config.get("root_cause_weights", {"time": 0.5, "severity": 0.3, "centrality": 0.2})
        self.triage_minutes_per_alert = float(config.get("avg_triage_minutes_per_alert", 2.0))

    def run(self, alerts: list[Alert], *, min_cluster_size: int | None = None, min_samples: int | None = None) -> CorrelationResult:
        deduped, removed = self._deduplicate(alerts)
        embeddings = self._embed_alerts(deduped)
        fusion_matrix = self._build_fusion_matrix(deduped, embeddings)
        labels, probabilities = cluster_alerts(
            fusion_matrix,
            min_cluster_size=min_cluster_size if min_cluster_size is not None else int(self.hdbscan_params.get("min_cluster_size", 3)),
            min_samples=min_samples if min_samples is not None else int(self.hdbscan_params.get("min_samples", 2)),
        )

        incidents: list[Incident] = []
        for cluster_id in sorted(set(labels)):
            if cluster_id < 0:
                continue
            cluster_indices = [i for i, label in enumerate(labels) if label == cluster_id]
            cluster_alerts_subset = [deduped[i] for i in cluster_indices]
            if len(cluster_alerts_subset) < 2:
                continue
            root_cause = identify_root_cause(
                cluster_alerts_subset,
                w_time=float(self.root_cause_weights.get("time", 0.5)),
                w_severity=float(self.root_cause_weights.get("severity", 0.3)),
                w_centrality=float(self.root_cause_weights.get("centrality", 0.2)),
            )
            confidence = float(np.mean(probabilities[cluster_indices])) if cluster_indices else 0.0

            # Compute per-cluster correlation evidence
            from models.incident import CorrelationEvidence
            evidence = self._compute_cluster_evidence(
                cluster_alerts_subset, cluster_indices, fusion_matrix, embeddings
            )

            # Generate structured report
            report = self.summarizer.generate_report(
                cluster_alerts_subset, root_cause, correlation_evidence=evidence
            )

            incident = Incident(
                id=f"INC-{len(incidents) + 1:03d}",
                alerts=cluster_alerts_subset,
                root_cause=root_cause,
                summary=report.executive_summary,
                confidence=confidence,
                services_affected=sorted({alert.service for alert in cluster_alerts_subset if alert.service}),
                severity_distribution=dict(Counter(alert.severity for alert in cluster_alerts_subset)),
                engineer_hours_saved=max(1.0, len(cluster_alerts_subset) * self.triage_minutes_per_alert / 60.0),
                ground_truth_group=cluster_alerts_subset[0].ground_truth_group,
                report=report,
            )
            incidents.append(incident)

        noise_alerts = [alert for alert, label in zip(deduped, labels) if label < 0]
        metrics = {
            "alerts_considered": len(deduped),
            "duplicates_removed": removed,
            "incident_count": len(incidents),
            "noise_alert_count": len(noise_alerts),
        }
        return CorrelationResult(incidents=incidents, metrics=metrics, noise_alerts=noise_alerts)

    def _deduplicate(self, alerts: list[Alert]) -> tuple[list[Alert], int]:
        return deduplicate(alerts)

    def _embed_alerts(self, alerts: list[Alert]) -> np.ndarray:
        if not alerts:
            return np.zeros((0, 16), dtype=float)
        return self.embedder.embed_batch([alert.message for alert in alerts])

    def _build_fusion_matrix(self, alerts: list[Alert], embeddings: np.ndarray) -> np.ndarray:
        return compute_fusion_matrix(alerts, embeddings, self.weights, sigma=self.sigma)

    def _compute_cluster_evidence(
        self,
        cluster_alerts: list[Alert],
        cluster_indices: list[int],
        fusion_matrix: np.ndarray,
        embeddings: np.ndarray,
    ) -> "CorrelationEvidence":
        """Compute average per-signal scores for explainability."""
        from core.scorers import temporal_score as ts_func, topological_score as tp_func
        from models.incident import CorrelationEvidence

        n = len(cluster_alerts)
        if n < 2:
            return CorrelationEvidence()

        temporal_scores: list[float] = []
        semantic_scores: list[float] = []
        topological_scores: list[float] = []

        for i in range(n):
            for j in range(i + 1, n):
                temporal_scores.append(ts_func(cluster_alerts[i].timestamp, cluster_alerts[j].timestamp, sigma=self.sigma))
                topological_scores.append(tp_func(cluster_alerts[i], cluster_alerts[j]))

                # Cosine similarity between embeddings
                idx_i, idx_j = cluster_indices[i], cluster_indices[j]
                if idx_i < len(embeddings) and idx_j < len(embeddings):
                    dot = float(np.dot(embeddings[idx_i], embeddings[idx_j]))
                    semantic_scores.append(max(0.0, dot))

        avg_t = float(np.mean(temporal_scores)) if temporal_scores else 0.0
        avg_s = float(np.mean(semantic_scores)) if semantic_scores else 0.0
        avg_p = float(np.mean(topological_scores)) if topological_scores else 0.0

        wt = float(self.weights.get("temporal", 0.3))
        ws = float(self.weights.get("semantic", 0.5))
        wp = float(self.weights.get("topological", 0.2))
        fusion = wt * avg_t + ws * avg_s + wp * avg_p

        return CorrelationEvidence(
            avg_temporal_score=round(avg_t, 3),
            avg_semantic_score=round(avg_s, 3),
            avg_topological_score=round(avg_p, 3),
            fusion_score=round(fusion, 3),
            explanation=(
                f"Temporal={avg_t:.0%} (alerts close in time), "
                f"Semantic={avg_s:.0%} (similar message text), "
                f"Topological={avg_p:.0%} (same physical location)"
            ),
        )


def correlate_alerts(
    alerts: list[Alert],
    embeddings: np.ndarray | None = None,
    *,
    min_cluster_size: int = 3,
    min_samples: int = 2,
) -> CorrelationResult:
    engine = AlertCorrelationEngine()
    if embeddings is None:
        embeddings = engine._embed_alerts(alerts)
    deduped, removed = deduplicate(alerts)
    fusion_matrix = compute_fusion_matrix(deduped, embeddings[: len(deduped)], {"temporal": 0.35, "semantic": 0.45, "topological": 0.20})
    labels, probabilities = cluster_alerts(fusion_matrix, min_cluster_size=min_cluster_size, min_samples=min_samples)

    incidents = []
    for cluster_id in sorted(set(labels)):
        if cluster_id < 0:
            continue
        cluster_alerts_subset = [alert for alert, label in zip(deduped, labels) if label == cluster_id]
        if len(cluster_alerts_subset) < 2:
            continue
        root_cause = identify_root_cause(cluster_alerts_subset)
        incident = Incident(
            id=f"INC-{len(incidents) + 1:03d}",
            alerts=cluster_alerts_subset,
            root_cause=root_cause,
            summary=f"Correlated {len(cluster_alerts_subset)} alerts around {root_cause.service}",
            confidence=float(np.mean(probabilities[[i for i, label in enumerate(labels) if label == cluster_id]])) if len(cluster_alerts_subset) > 0 else 0.0,
            services_affected=sorted({alert.service for alert in cluster_alerts_subset if alert.service}),
            severity_distribution=dict(Counter(alert.severity for alert in cluster_alerts_subset)),
            engineer_hours_saved=max(1.0, len(cluster_alerts_subset) * 0.75),
            ground_truth_group=cluster_alerts_subset[0].ground_truth_group,
        )
        incidents.append(incident)

    noise_alerts = [alert for alert, label in zip(deduped, labels) if label < 0]
    metrics = {
        "alerts_considered": len(deduped),
        "duplicates_removed": removed,
        "incident_count": len(incidents),
        "noise_alert_count": len(noise_alerts),
    }
    return CorrelationResult(incidents=incidents, metrics=metrics, noise_alerts=noise_alerts)
