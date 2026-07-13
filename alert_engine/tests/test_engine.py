from __future__ import annotations

import sys
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.engine import correlate_alerts
from models.alert import Alert


def build_alerts() -> list[Alert]:
    base_time = datetime(2024, 1, 1, 12, 0, 0)
    alerts = [
        Alert(
            timestamp=base_time,
            source="BlueGeneL-MMCS",
            severity="critical",
            service="APP",
            host="R04-M1-N4-I:J18-U11",
            message="application failed on node",
        ),
        Alert(
            timestamp=base_time + timedelta(seconds=30),
            source="BlueGeneL-MMCS",
            severity="critical",
            service="APP",
            host="R04-M1-N4-I:J18-U11",
            message="application failed on node",
        ),
        Alert(
            timestamp=base_time + timedelta(seconds=60),
            source="BlueGeneL-MMCS",
            severity="warning",
            service="APP",
            host="R04-M1-N4-I:J18-U11",
            message="application failed on node",
        ),
        Alert(
            timestamp=base_time + timedelta(minutes=10),
            source="BlueGeneL-MMCS",
            severity="info",
            service="IO",
            host="R05-M2-N3-I:J20-U11",
            message="io channel stalled",
        ),
    ]
    return alerts


def test_correlate_alerts_creates_incident_for_related_alerts() -> None:
    alerts = build_alerts()
    embeddings = np.ones((len(alerts), 4), dtype=float)

    result = correlate_alerts(alerts, embeddings=embeddings, min_cluster_size=2, min_samples=1)

    assert result.incidents, "expected at least one incident"
    assert any(incident.alert_count >= 3 for incident in result.incidents)
