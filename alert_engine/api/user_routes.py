from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/users", tags=["users"])


class PreferenceUpdate(BaseModel):
    theme: str
    default_weights_temporal: float
    default_weights_semantic: float
    default_weights_topological: float
    notifications_enabled: bool


@router.get("/me")
async def get_me(request: Request) -> dict[str, Any]:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return {"user": user}


@router.get("/me/preferences")
async def get_preferences(request: Request) -> dict[str, Any]:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    # Return default user preferences
    return {
        "theme": "dark",
        "default_weights_temporal": 0.3,
        "default_weights_semantic": 0.5,
        "default_weights_topological": 0.2,
        "notifications_enabled": True
    }


@router.put("/me/preferences")
async def update_preferences(request: Request, pref: PreferenceUpdate) -> dict[str, Any]:
    user = getattr(request.state, "user", None)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    return {
        "status": "updated",
        "preferences": pref.model_dump()
    }
