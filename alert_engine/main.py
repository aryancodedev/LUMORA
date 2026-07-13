from __future__ import annotations

import sys
from pathlib import Path

import yaml
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

APP_ROOT = Path(__file__).resolve().parent
if str(APP_ROOT) not in sys.path:
    sys.path.insert(0, str(APP_ROOT))

from api.routes import router
from core.engine import AlertCorrelationEngine

app = FastAPI(
    title="Alert Correlation Engine",
    description="FastAPI service for alert correlation and weight optimization",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.on_event("startup")
async def startup() -> None:
    config_path = Path(__file__).resolve().parent / "config.yaml"
    with config_path.open("r", encoding="utf-8") as handle:
        config = yaml.safe_load(handle) or {}

    # Environment variables override config file keys
    import os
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
