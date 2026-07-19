from __future__ import annotations

import os
import sys
from pathlib import Path

import yaml
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

APP_ROOT = Path(__file__).resolve().parent
if str(APP_ROOT) not in sys.path:
    sys.path.insert(0, str(APP_ROOT))

# Load local environment variables from .env if present
env_path = APP_ROOT / ".env"
if env_path.exists():
    with env_path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, val = line.split("=", 1)
                os.environ[key.strip()] = val.strip()


from api.routes import router
from api.auth_routes import router as auth_router
from api.user_routes import router as user_router
from api.history_routes import router as history_router
from api.middleware import AuthMiddleware, RateLimitMiddleware
from core.engine import AlertCorrelationEngine

app = FastAPI(
    title="Alert Correlation Engine",
    description="FastAPI service for alert correlation and weight optimization",
    version="0.1.0",
)

# Set custom exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal Server Error: {str(exc)[:150]}"}
    )

# Standard CORS configuration
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
# Fallback to allow all if specified by env
if os.getenv("ALLOW_ALL_ORIGINS") == "true":
    allowed_origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Note: This backend uses in-memory history and mock user preferences.
# For production, replace in-memory stores with a database and real user
# persistence. Authentication is currently mock-friendly for demo purposes.

# Custom Middlewares
app.add_middleware(RateLimitMiddleware, requests_per_minute=100)
app.add_middleware(AuthMiddleware, jwt_secret=os.getenv("SUPABASE_JWT_SECRET"))

# Routers
app.include_router(router)
app.include_router(auth_router, prefix="/api")
app.include_router(user_router, prefix="/api")
app.include_router(history_router, prefix="/api")


@app.on_event("startup")
async def startup() -> None:
    config_path = Path(__file__).resolve().parent / "config.yaml"
    with config_path.open("r", encoding="utf-8") as handle:
        config = yaml.safe_load(handle) or {}

    # Environment variables override config file keys
    config["gemini_api_key"] = os.getenv("GEMINI_API_KEY", config.get("gemini_api_key", ""))
    config["groq_api_key"] = os.getenv("GROQ_API_KEY", config.get("groq_api_key", ""))

    app.state.engine = AlertCorrelationEngine(config=config)
    app.state.config = config
    app.state.last_result = None


@app.get("/")
async def root() -> dict[str, str]:
    return {"message": "Alert Correlation Engine is running"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
