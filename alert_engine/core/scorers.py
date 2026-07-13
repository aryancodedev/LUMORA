from __future__ import annotations

import math
import re
from datetime import datetime

import numpy as np

from models.alert import Alert

TOPOLOGY_REGEX = re.compile(r"(R\d+)-(M\d+)-(N\d+)")


def temporal_score(t1: datetime, t2: datetime, sigma: float = 300.0) -> float:
    """Return a similarity score in [0, 1] using Gaussian decay over time difference."""
    delta_seconds = abs((t1 - t2).total_seconds())
    return math.exp(-(delta_seconds**2) / (2 * sigma**2))


def semantic_score(emb1: np.ndarray, emb2: np.ndarray) -> float:
    """Return the cosine similarity between two normalized embedding vectors."""
    return float(max(0.0, np.dot(emb1, emb2)))


def topological_score(alert1: Alert, alert2: Alert) -> float:
    """Compute a topology similarity score from BlueGene/Rxx-Mxx-Nxx coordinates."""
    match1 = TOPOLOGY_REGEX.search(alert1.host)
    match2 = TOPOLOGY_REGEX.search(alert2.host)

    if match1 and match2:
        rack1 = match1.group(1)
        midplane1 = match1.group(2)
        node_card1 = match1.group(3)

        rack2 = match2.group(1)
        midplane2 = match2.group(2)
        node_card2 = match2.group(3)

        if rack1 != rack2:
            return 0.0
        if midplane1 != midplane2:
            return 0.4
        if node_card1 != node_card2:
            return 0.7
        return 1.0

    set1 = {alert1.service, alert1.host} | set(alert1.tags)
    set2 = {alert2.service, alert2.host} | set(alert2.tags)
    intersection = len(set1 & set2)
    union = len(set1 | set2)
    return intersection / union if union > 0 else 0.0
