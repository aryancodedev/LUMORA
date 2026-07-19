from __future__ import annotations

import os
import time
from typing import Callable
import jwt
from fastapi import Request, Response, HTTPException
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


class AuthMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, jwt_secret: str | None = None):
        super().__init__(app)
        # SUPABASE_JWT_SECRET or general secret
        self.jwt_secret = jwt_secret or os.getenv("SUPABASE_JWT_SECRET", "")

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Exclude endpoints that do not require auth
        path = request.url.path
        if path in ["/api/health", "/api/status", "/docs", "/openapi.json", "/api/auth/login", "/api/auth/signup"]:
            return await call_next(request)

        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            # For hackathon convenience, fallback to viewer or allow bypass with developer token if no secret is set
            if not self.jwt_secret:
                request.state.user = {"id": "dev-user", "role": "admin", "email": "dev@lumora.ai"}
                return await call_next(request)
            return JSONResponse(
                status_code=401,
                content={"detail": "Missing or invalid authorization credentials"},
            )

        token = auth_header.split(" ")[1]

        # Check for mock token fallback
        if token == "mock-jwt-token" and not self.jwt_secret:
            request.state.user = {"id": "mock-u-101", "role": "admin", "email": "admin@lumora.ai"}
            return await call_next(request)

        try:
            # Decode using HS256 (standard Supabase signature algorithm for auth JWTs)
            payload = jwt.decode(token, self.jwt_secret, algorithms=["HS256"], options={"verify_aud": False})
            request.state.user = {
                "id": payload.get("sub"),
                "email": payload.get("email"),
                "role": payload.get("user_metadata", {}).get("role", "engineer"),
            }
        except jwt.ExpiredSignatureError:
            return JSONResponse(status_code=401, content={"detail": "Signature has expired"})
        except jwt.InvalidTokenError:
            return JSONResponse(status_code=401, content={"detail": "Invalid authentication token"})

        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.ips: dict[str, list[float]] = {}

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        client_ip = request.client.host if request.client else "unknown"
        now = time.time()

        # Clean old timestamps
        if client_ip not in self.ips:
            self.ips[client_ip] = []
        
        self.ips[client_ip] = [t for t in self.ips[client_ip] if now - t < 60]

        if len(self.ips[client_ip]) >= self.requests_per_minute:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please try again later."},
            )

        self.ips[client_ip].append(now)
        return await call_next(request)
            timestamps = self._store[client_ip]
            while timestamps and timestamps[0] < window_start:
                timestamps.pop(0)

            if len(timestamps) >= self.limit:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Please retry after 60 seconds."},
                    headers={"Retry-After": "60"},
                )

            timestamps.append(now)

            if now - self._last_cleanup >= self._CLEANUP_INTERVAL:
                dead_keys = [ip for ip, ts in self._store.items() if not ts or ts[-1] < window_start]
                for key in dead_keys:
                    del self._store[key]
                self._last_cleanup = now

        return await call_next(request)
