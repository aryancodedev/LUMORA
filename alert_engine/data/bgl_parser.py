from __future__ import annotations

import hashlib
import re
from datetime import datetime
from pathlib import Path
from typing import Any

from models.alert import Alert


BGL_PATTERN = re.compile(
    r"^(?P<label>\S+)\s+"
    r"(?P<epoch>\d+)\s+"
    r"(?P<date>[\d.]+)\s+"
    r"(?P<node>\S+)\s+"
    r"(?P<timestamp>\S+)\s+"
    r"(?P<address>\S+)\s+"
    r"(?P<component>\S+)\s+"
    r"(?P<level>\S+)\s+"
    r"(?P<message>.+)$"
)

SEVERITY_MAP = {
    "fatal": "critical",
    "severe": "critical",
    "error": "critical",
    "failure": "critical",
    "warning": "warning",
    "warn": "warning",
    "info": "info",
    "information": "info",
}


def parse_bgl_line(line: str, group_window_seconds: int = 1800) -> Alert | None:
    """Parse a single BGL log line into an Alert object."""
    stripped = line.strip()
    if not stripped:
        return None

    match = BGL_PATTERN.match(stripped)
    if not match:
        return None

    alert_label = match.group("label")
    epoch_ts = int(match.group("epoch"))
    node_coord = match.group("node")
    precise_ts = match.group("timestamp")
    component = match.group("component")
    log_level = match.group("level").lower()
    message = match.group("message")

    timestamp = parse_timestamp(precise_ts, epoch_ts)
    if timestamp is None:
        return None

    is_alert = alert_label != "-"
    severity = SEVERITY_MAP.get(log_level, "warning") if is_alert else SEVERITY_MAP.get(log_level, "info")

    tags = [f"label:{alert_label}", f"level:{log_level}"]
    rack = node_coord.split("-", 1)[0] if node_coord else None
    if rack:
        tags.append(f"rack:{rack}")

    alert = Alert(
        timestamp=timestamp,
        source="BlueGeneL-MMCS",
        severity=severity,
        service=component,
        host=node_coord,
        message=message,
        tags=tags,
        ground_truth_group=infer_ground_truth_group(
            timestamp=timestamp,
            service=component,
            host=node_coord,
            group_window_seconds=group_window_seconds,
        ),
    )

    return alert


def parse_timestamp(precise_ts: str, epoch_ts: int | None = None) -> datetime | None:
    """Parse BGL timestamp from the precise timestamp string, falling back to epoch time."""
    for fmt in ("%Y-%m-%d-%H.%M.%S.%f", "%Y-%m-%d-%H.%M.%S"):
        try:
            return datetime.strptime(precise_ts, fmt)
        except ValueError:
            continue

    if epoch_ts is not None:
        try:
            return datetime.fromtimestamp(epoch_ts)
        except (OSError, OverflowError, ValueError):
            return None

    return None


def infer_ground_truth_group(
    *,
    timestamp: datetime,
    service: str,
    host: str,
    group_window_seconds: int = 1800,
) -> str:
    """Generate deterministic pseudo ground-truth groups for evaluation."""
    bucket = int(timestamp.timestamp() // group_window_seconds)
    host_key = host or "unknown"
    service_key = service or "unknown"
    signature = f"{bucket}:{service_key}:{host_key}"
    digest = hashlib.sha1(signature.encode("utf-8")).hexdigest()[:12]
    return f"GT-{digest}"


def load_bgl_file(
    filepath: str | Path,
    *,
    alert_only: bool = False,
    max_lines: int | None = None,
    group_window_seconds: int = 1800,
) -> list[Alert]:
    """Load and parse a BGL log file into Alert objects."""
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"BGL file not found: {filepath}")

    alerts: list[Alert] = []
    with path.open("r", encoding="utf-8", errors="ignore") as handle:
        for index, line in enumerate(handle):
            if max_lines is not None and index >= max_lines:
                break

            alert = parse_bgl_line(line, group_window_seconds=group_window_seconds)
            if alert is None:
                continue

            if alert_only and alert.tags and alert.tags[0] == "label:-":
                continue

            alerts.append(alert)

    return alerts


def build_ground_truth_groups(alerts: list[Alert], *, time_window_seconds: int = 1800) -> dict[str, list[Alert]]:
    """Group alerts by their inferred ground-truth labels."""
    grouped: dict[str, list[Alert]] = {}
    for alert in alerts:
        group_id = alert.ground_truth_group or infer_ground_truth_group(
            timestamp=alert.timestamp,
            service=alert.service,
            host=alert.host,
            group_window_seconds=time_window_seconds,
        )
        grouped.setdefault(group_id, []).append(alert)
    return grouped
