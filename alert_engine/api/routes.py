from __future__ import annotations

import os
import json as json_module
from typing import Any

import numpy as np
from fastapi import APIRouter, HTTPException, File, Form, UploadFile

from core.clusterer import cluster_alerts
from core.dedup import deduplicate
from core.engine import AlertCorrelationEngine
from core.evaluator import evaluate_clustering
from core.fusion import compute_fusion_matrix
from core.optimizer import optimize_weights
from models.alert import Alert
from models.incident import CorrelationResult
from core.explainability import compute_cross_cluster_links, generate_cluster_explanation

router = APIRouter(prefix="/api", tags=["correlation"])


def get_engine() -> AlertCorrelationEngine:
    from main import app

    engine = getattr(app.state, "engine", None)
    if engine is None:
        app.state.engine = AlertCorrelationEngine()
    return app.state.engine


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/alerts/correlate", response_model=CorrelationResult)
async def correlate(alerts: list[Alert]) -> CorrelationResult:
    if not alerts:
        raise HTTPException(status_code=400, detail="No alerts provided")

    try:
        engine = get_engine()
        result = engine.run(alerts)
        metrics = _evaluate_result(alerts, result, engine)
        result.metrics.update(metrics)

        # Store result for later retrieval
        from main import app
        app.state.last_result = result

        return result
    except Exception as exc:  # pragma: no cover - defensive path
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.put("/config/weights")
async def update_weights(weights: dict[str, float]) -> dict[str, Any]:
    required = {"temporal", "semantic", "topological"}
    if not required.issubset(weights.keys()):
        raise HTTPException(status_code=400, detail=f"Must provide keys: {sorted(required)}")

    total = sum(float(weights[key]) for key in required)
    if abs(total - 1.0) > 1e-3:
        raise HTTPException(status_code=400, detail=f"Weights must sum to 1.0, got {total}")

    engine = get_engine()
    engine.weights = {
        "temporal": float(weights["temporal"]),
        "semantic": float(weights["semantic"]),
        "topological": float(weights["topological"]),
    }
    return {"status": "updated", "weights": engine.weights}


@router.post("/weights/optimize")
async def optimize(alerts: list[Alert]) -> dict[str, Any]:
    if not alerts:
        raise HTTPException(status_code=400, detail="No alerts provided")

    try:
        engine = get_engine()
        deduped, _ = deduplicate(alerts)
        embeddings = engine.embedder.embed_batch([alert.message for alert in deduped])
        optimization = optimize_weights(deduped, embeddings, min_cluster_size=2, min_samples=1)
        return {
            "best_weights": optimization["best_weights"],
            "best_metrics": optimization["best_metrics"],
        }
    except Exception as exc:  # pragma: no cover - defensive path
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.get("/status")
async def system_status() -> dict[str, Any]:
    """Return health status of all system components."""
    from main import app
    engine = getattr(app.state, "engine", None)

    components: dict[str, Any] = {
        "api": {"status": "healthy"},
        "embedding_model": {
            "status": "healthy" if engine and engine.embedder.model is not None else "degraded",
            "model": engine.embedder.model_name if engine else "not loaded",
            "loaded": engine is not None and engine.embedder.model is not None,
        },
        "gemini_llm": {
            "status": "configured" if engine and engine.summarizer.gemini_key else "not_configured",
        },
        "groq_backup": {
            "status": "configured" if engine and engine.summarizer.groq_key else "not_configured",
        },
        "hdbscan": {
            "status": "available",
        },
    }

    # Check last correlation result
    last_result = getattr(app.state, "last_result", None)
    last_run_info = None
    if last_result is not None:
        last_run_info = {
            "incident_count": len(last_result.incidents),
            "alerts_processed": last_result.metrics.get("alerts_considered", 0),
        }

    return {
        "overall": "healthy",
        "components": components,
        "last_correlation": last_run_info,
        "weights": engine.weights if engine else {},
    }


@router.get("/incidents")
async def list_incidents() -> dict[str, Any]:
    """Return incidents from the last correlation run."""
    from main import app
    last_result = getattr(app.state, "last_result", None)
    if last_result is None:
        return {"incidents": [], "message": "No correlation has been run yet"}
    return {
        "incidents": [inc.model_dump(mode="json") for inc in last_result.incidents],
        "metrics": last_result.metrics,
    }


@router.get("/incidents/cross-cluster-links")
async def cross_cluster_links() -> dict[str, Any]:
    """Detect cross-cluster root cause relationships."""
    from main import app
    last_result = getattr(app.state, "last_result", None)
    if last_result is None:
        return {"links": [], "message": "No correlation has been run yet"}

    links = compute_cross_cluster_links(last_result.incidents)
    return {"links": links, "count": len(links)}


@router.get("/incidents/{incident_id}")
async def get_incident(incident_id: str) -> dict[str, Any]:
    """Return full detail for a specific incident including report."""
    from main import app
    last_result = getattr(app.state, "last_result", None)
    if last_result is None:
        raise HTTPException(status_code=404, detail="No correlation has been run yet")

    for inc in last_result.incidents:
        if inc.id == incident_id:
            explanation = generate_cluster_explanation(inc)
            data = inc.model_dump(mode="json")
            data["explanation"] = explanation
            return data

    raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")


@router.post("/analyze/screenshot")
async def analyze_screenshot(
    file: UploadFile = File(...),
    context: str = Form(""),
) -> dict[str, Any]:
    """Analyze an uploaded screenshot using Gemini Vision."""
    from core.vision_analyzer import VisionAnalyzer
    from main import app

    engine = getattr(app.state, "engine", None)
    gemini_key = ""
    if engine:
        gemini_key = engine.summarizer.gemini_key

    image_bytes = await file.read()
    analyzer = VisionAnalyzer(gemini_key=gemini_key)
    analysis = analyzer.analyze_screenshot(image_bytes, context=context)

    # Try to correlate with existing incidents
    last_result = getattr(app.state, "last_result", None)
    correlated_incidents = []
    if last_result and engine:
        correlated_incidents = analyzer.correlate_with_incidents(
            analysis, last_result.incidents, engine.embedder
        )

    return {
        "analysis": analysis,
        "correlated_incidents": correlated_incidents,
    }


@router.post("/weights/optimize-fine")
async def optimize_fine(alerts: list[Alert]) -> dict[str, Any]:
    """Run fine-grained weight optimization with heatmap data."""
    if not alerts:
        raise HTTPException(status_code=400, detail="No alerts provided")

    try:
        from core.optimizer import optimize_weights_fine
        engine = get_engine()
        deduped, _ = deduplicate(alerts)
        embeddings = engine.embedder.embed_batch([a.message for a in deduped])
        result = optimize_weights_fine(deduped, embeddings, min_cluster_size=2, min_samples=1)
        return {
            "best_weights": result["best_weights"],
            "best_metrics": result["best_metrics"],
            "heatmap_data": result["heatmap_data"],
            "candidates_evaluated": result["candidates_evaluated"],
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


def _evaluate_result(alerts: list[Alert], result: CorrelationResult, engine: AlertCorrelationEngine) -> dict[str, Any]:
    deduped, _ = deduplicate(alerts)
    if not deduped:
        return {"nmi": float("nan"), "ari": float("nan"), "silhouette": float("nan")}

    embeddings = engine.embedder.embed_batch([alert.message for alert in deduped])
    distance_matrix = compute_fusion_matrix(deduped, embeddings, engine.weights, sigma=engine.sigma)
    labels, _ = cluster_alerts(
        distance_matrix,
        min_cluster_size=int(engine.hdbscan_params.get("min_cluster_size", 3)),
        min_samples=int(engine.hdbscan_params.get("min_samples", 2)),
    )

    true_labels = np.array(
        [alert.ground_truth_group or f"noise-{index}" for index, alert in enumerate(deduped)],
        dtype=object,
    )
    metrics = evaluate_clustering(labels, true_labels, distance_matrix)
    metrics.update(
        {
            "alerts_considered": len(deduped),
            "duplicates_removed": len(alerts) - len(deduped),
            "incident_count": len(result.incidents),
            "noise_alert_count": len(result.noise_alerts),
        }
    )
    return metrics
