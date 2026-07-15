from __future__ import annotations

from typing import Any
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    email: str
    password: str
    display_name: str


@router.post("/login")
async def login(payload: LoginRequest) -> dict[str, Any]:
    # Mock authentication validation for deployment flexibility
    # In production, the frontend handles authentication via Supabase direct API call,
    # but this endpoint acts as a mock/proxy/backup when Supabase is disabled.
    if payload.email == "admin@lumora.ai" and payload.password == "admin123":
        return {
            "token": "mock-jwt-token",
            "user": {
                "id": "mock-u-101",
                "email": payload.email,
                "display_name": "Lead Site Reliability Engineer",
                "role": "admin",
            }
        }
    
    if len(payload.password) >= 6:
        return {
            "token": "mock-jwt-token",
            "user": {
                "id": "mock-u-102",
                "email": payload.email,
                "display_name": payload.email.split("@")[0],
                "role": "engineer",
            }
        }

    raise HTTPException(status_code=400, detail="Invalid email or password credentials")


@router.post("/signup")
async def signup(payload: SignupRequest) -> dict[str, Any]:
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters long")
    
    return {
        "token": "mock-jwt-token",
        "user": {
            "id": "mock-u-103",
            "email": payload.email,
            "display_name": payload.display_name,
            "role": "engineer",
        }
    }


@router.post("/logout")
async def logout() -> dict[str, str]:
    return {"status": "ok"}
