from __future__ import annotations

import hashlib
import re

from models.alert import Alert


def normalize_text(text: str) -> str:
    """Normalize an alert message so that duplicate alerts are detected robustly."""
    normalized = text.strip().lower()
    normalized = re.sub(r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", "<IP>", normalized)
    normalized = re.sub(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}", "<TS>", normalized)
    normalized = re.sub(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", "<UUID>", normalized)
    normalized = re.sub(r"\d+", "<NUM>", normalized)
    return normalized


def deduplicate(alerts: list[Alert]) -> tuple[list[Alert], int]:
    """Remove only exact duplicates that repeat at the same timestamp and context."""
    seen: set[str] = set()
    unique_alerts: list[Alert] = []

    for alert in alerts:
        fingerprint = "|".join(
            [
                normalize_text(alert.message),
                normalize_text(alert.service),
                normalize_text(alert.host),
                normalize_text(alert.source),
                alert.timestamp.isoformat(),
            ]
        )
        digest = hashlib.sha256(fingerprint.encode("utf-8")).hexdigest()
        if digest in seen:
            continue
        seen.add(digest)
        unique_alerts.append(alert)

    return unique_alerts, len(alerts) - len(unique_alerts)
