from __future__ import annotations

import re
import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class Alert(BaseModel):
    model_config = ConfigDict(json_schema_extra={
        "example": {
            "id": "bgl-a1b2c3d4e5f6",
            "timestamp": "2005-06-11T17:34:02.779776",
            "source": "BlueGeneL-MMCS",
            "severity": "critical",
            "service": "APP",
            "host": "R04-M1-N4-I:J18-U11",
            "message": "ciod: failed to read message header on control stream",
            "tags": ["label:APPRECOVERY", "level:error", "rack:R04"],
            "ground_truth_group": "INC-001",
        }
    })

    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:12])
    timestamp: datetime
    source: str = ""
    severity: str = "info"
    service: str = ""
    host: str = ""
    message: str = ""
    tags: list[str] = Field(default_factory=list)
    ground_truth_group: Optional[str] = Field(default=None, description="Ground-truth incident group label")
    topology: dict[str, Optional[str]] = Field(default_factory=dict)

    @field_validator("severity", mode="before")
    @classmethod
    def normalize_severity(cls, value: Any) -> str:
        if value is None:
            return "info"
        if isinstance(value, str):
            normalized = value.strip().lower()
            mapping = {
                "fatal": "critical",
                "severe": "critical",
                "error": "critical",
                "failure": "critical",
                "warning": "warning",
                "warn": "warning",
                "info": "info",
                "information": "info",
                "critical": "critical",
            }
            return mapping.get(normalized, "info")
        return str(value).strip().lower()

    @field_validator("source", "service", "host", "message", mode="before")
    @classmethod
    def normalize_text(cls, value: Any) -> str:
        if value is None:
            return ""
        return str(value).strip()

    @model_validator(mode="after")
    def enrich_topology(self) -> "Alert":
        parsed = self.parse_bgl_host(self.host)
        if parsed:
            self.topology = parsed
        return self

    @staticmethod
    def parse_bgl_host(host: str) -> dict[str, Optional[str]]:
        if not host:
            return {}

        normalized = host.strip()
        parts = normalized.split(":", 1)
        prefix = parts[0]
        result: dict[str, Optional[str]] = {}

        rack_match = re.match(r"^(?P<rack>R\d+)-(?P<midplane>M\d+)-(?P<node_card>N\d+)", prefix)
        if rack_match:
            result.update(
                {
                    "rack": rack_match.group("rack"),
                    "midplane": rack_match.group("midplane"),
                    "node_card": rack_match.group("node_card"),
                }
            )

        if len(parts) > 1:
            result["location"] = parts[1]

        return result
