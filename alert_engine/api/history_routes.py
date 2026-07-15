from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Request, HTTPException

router = APIRouter(prefix="/history", tags=["history"])

# In-memory history cache fallback
history_store: list[dict[str, Any]] = [
  {
    "id": "run-901",
    "alert_count": 427,
    "incident_count": 12,
    "noise_count": 15,
    "weights_temporal": 0.3,
    "weights_semantic": 0.5,
    "weights_topological": 0.2,
    "nmi": 0.784,
    "ari": 0.692,
    "silhouette": 0.423,
    "created_at": "2026-07-13T14:30:00Z"
  },
  {
    "id": "run-902",
    "alert_count": 210,
    "incident_count": 5,
    "noise_count": 10,
    "weights_temporal": 0.4,
    "weights_semantic": 0.4,
    "weights_topological": 0.2,
    "nmi": 0.712,
    "ari": 0.623,
    "silhouette": 0.384,
    "created_at": "2026-07-14T09:15:00Z"
  }
]


@router.get("")
async def get_history(request: Request) -> list[dict[str, Any]]:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return history_store


@router.get("/{run_id}")
async def get_history_detail(request: Request, run_id: str) -> dict[str, Any]:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    for item in history_store:
        if item["id"] == run_id:
            return item
            
    raise HTTPException(status_code=404, detail="Correlation history run not found")
