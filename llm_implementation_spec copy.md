# IMPLEMENTATION SPEC — Alert Correlation & Deduplication Engine

> **PURPOSE:** Give this entire document to any coding LLM. It should produce a complete, working, demo-ready application.
> **CONSTRAINT:** All code must be Python 3.11+. No paid APIs. No GPU required. Must run on a standard laptop.

---

# SYSTEM OVERVIEW

Build an alert correlation engine that:
1. Ingests raw infrastructure monitoring alerts (from the public Loghub BGL dataset + synthetic overlays)
2. Removes duplicate alerts via text hashing
3. Embeds alert messages into 384-dim vectors using sentence-transformers
4. Scores all alert pairs on 3 signals: temporal proximity, semantic similarity, physical topology distance
5. Fuses the 3 scores into a single distance matrix
6. Clusters the distance matrix using HDBSCAN to form "incidents"
7. Identifies the root cause alert in each cluster
8. Summarizes each cluster using Google Gemini Flash LLM (with template fallback)
9. Exposes everything via a FastAPI REST API
10. Displays results in a Streamlit dashboard with before/after comparison

---

# PHASE 0: PROJECT SETUP

## File Structure (create ALL files)

```
alert_engine/
├── main.py                        # FastAPI application entry point
├── config.yaml                    # All configuration
├── requirements.txt               # Pinned dependencies
├── README.md
│
├── models/
│   ├── __init__.py
│   ├── alert.py                   # Alert Pydantic model
│   └── incident.py                # Incident Pydantic model
│
├── core/
│   ├── __init__.py
│   ├── dedup.py                   # Deduplication logic
│   ├── embedder.py                # Sentence-transformer wrapper
│   ├── scorers.py                 # 3 scoring functions
│   ├── fusion.py                  # Multi-signal fusion matrix
│   ├── clusterer.py               # HDBSCAN wrapper
│   ├── root_cause.py              # Root cause identification
│   ├── summarizer.py              # LLM summarization + fallback
│   └── engine.py                  # CorrelationEngine orchestrator
│
├── data/
│   ├── __init__.py
│   ├── bgl_parser.py              # Loghub BGL dataset parser
│   ├── scenario_generator.py      # Synthetic incident scenario builder
│   └── scenarios/
│       ├── db_outage.json
│       ├── dns_failure.json
│       └── ddos_attack.json
│
├── api/
│   ├── __init__.py
│   └── routes.py                  # FastAPI route definitions
│
├── dashboard/
│   └── app.py                     # Streamlit dashboard
│
└── tests/
    ├── __init__.py
    ├── test_dedup.py
    ├── test_scorers.py
    ├── test_clustering.py
    ├── test_engine.py              # End-to-end integration test
    └── test_api.py
```

## requirements.txt

```
fastapi==0.115.0
uvicorn==0.30.0
pydantic==2.9.0
sentence-transformers==3.0.0
scikit-learn==1.5.0
numpy==1.26.0
google-genai==1.0.0
groq==0.9.0
pyyaml==6.0.2
streamlit==1.38.0
httpx==0.27.0
pytest==8.3.0
```

## config.yaml

```yaml
# LLM API Keys (set these before running)
gemini_api_key: "YOUR_GEMINI_API_KEY"
groq_api_key: "YOUR_GROQ_API_KEY"

# Embedding model
embedding_model: "all-MiniLM-L6-v2"

# Fusion weights (MUST sum to 1.0)
fusion_weights:
  temporal: 0.3
  semantic: 0.5
  topological: 0.2

# HDBSCAN clustering parameters
hdbscan:
  min_cluster_size: 3
  min_samples: 2

# Temporal scoring
temporal_sigma: 300  # seconds (5 minute half-life)

# Root cause identification weights
root_cause_weights:
  time: 0.5
  severity: 0.3
  centrality: 0.2

# Business metrics
avg_triage_minutes_per_alert: 2

# Server
host: "0.0.0.0"
port: 8000
```

---

# PHASE 1: DATA MODELS

## File: `models/alert.py`

```python
"""
Alert data model. This is the universal schema for all alerts in the system.
Every component consumes and produces Alert objects.
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
import uuid

class Alert(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:12])
    timestamp: datetime
    source: str                    # e.g., "BlueGeneL-MMCS", "prometheus", "grafana"
    severity: str                  # "critical" | "warning" | "info"
    service: str                   # e.g., "KERNEL", "APP", "api-gateway", "db-primary"
    host: str                      # e.g., "R04-M1-N4-I:J18-U11", "prod-db-01"
    message: str                   # the alert text content
    tags: list[str] = Field(default_factory=list)

    class Config:
        json_schema_extra = {
            "example": {
                "id": "bgl-a1b2c3d4e5f6",
                "timestamp": "2005-06-11T17:34:02.779776",
                "source": "BlueGeneL-MMCS",
                "severity": "critical",
                "service": "APP",
                "host": "R04-M1-N4-I:J18-U11",
                "message": "ciod: failed to read message header on control stream",
                "tags": ["label:APPRECOVERY", "level:error", "rack:R04"]
            }
        }
```

## File: `models/incident.py`

```python
"""
Incident data model. Represents a cluster of correlated alerts
with an identified root cause and summary.
"""
from pydantic import BaseModel, Field
from models.alert import Alert

class Incident(BaseModel):
    id: str                              # e.g., "INC-001"
    alerts: list[Alert]                  # all member alerts in this cluster
    alert_count: int                     # len(alerts) — for quick access
    root_cause: Alert                    # the identified root cause alert
    summary: str                         # LLM-generated or template summary
    confidence: float                    # HDBSCAN cluster confidence [0, 1]
    services_affected: list[str]         # unique services in this cluster
    severity_distribution: dict[str, int] # e.g., {"critical": 5, "warning": 23, "info": 12}
    engineer_hours_saved: float          # business metric

class CorrelationResult(BaseModel):
    incidents: list[Incident]
    metrics: dict                        # processing metrics
    noise_alerts: list[Alert]            # alerts that didn't cluster (HDBSCAN noise)
```

---

# PHASE 2: DATA PIPELINE

## File: `data/bgl_parser.py`

Purpose: Parse raw Loghub BGL log files into structured Alert objects with zero data loss.

```python
"""
Parser for the Loghub BlueGene/L (BGL) supercomputer log dataset.

BGL log format (space-separated, 9+ fields):
  FIELD 1: Alert label ("-" = normal log, anything else = alert tag)
  FIELD 2: Epoch timestamp (integer)
  FIELD 3: Date (YYYY.MM.DD)
  FIELD 4: Node coordinates (Rxx-Mx-Nx-...)
  FIELD 5: Precise timestamp (YYYY-MM-DD-HH.MM.SS.ffffff)
  FIELD 6: Node address (repeated)
  FIELD 7: Component/service (e.g., APP, KERNEL, DISCOVERY)
  FIELD 8: Log level (e.g., info, error, warning, fatal)
  FIELD 9+: Message content (rest of line)

Download BGL dataset from: https://github.com/logpai/loghub
Use BGL_2k.log for development (2000 lines) or full BGL.log for production.
"""
import re
import hashlib
from datetime import datetime
from pathlib import Path
from models.alert import Alert

BGL_PATTERN = re.compile(
    r'^(\S+)\s+'          # 1: alert label or "-"
    r'(\d+)\s+'           # 2: epoch timestamp
    r'([\d.]+)\s+'        # 3: date
    r'(\S+)\s+'           # 4: node coordinates
    r'(\S+)\s+'           # 5: precise timestamp
    r'(\S+)\s+'           # 6: node address (repeated)
    r'(\S+)\s+'           # 7: component/service
    r'(\S+)\s+'           # 8: log level
    r'(.+)$'              # 9: message content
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


def parse_bgl_line(line: str) -> Alert | None:
    """Parse a single BGL log line into an Alert object. Returns None if unparseable."""
    line = line.strip()
    if not line:
        return None
    
    match = BGL_PATTERN.match(line)
    if not match:
        return None
    
    alert_label = match.group(1)
    epoch_ts = int(match.group(2))
    node_coord = match.group(4)
    precise_ts = match.group(5)
    component = match.group(7)
    log_level = match.group(8).lower()
    message = match.group(9)
    
    # Parse timestamp
    try:
        timestamp = datetime.strptime(precise_ts, "%Y-%m-%d-%H.%M.%S.%f")
    except ValueError:
        try:
            timestamp = datetime.fromtimestamp(epoch_ts)
        except (ValueError, OSError):
            return None
    
    # Map severity
    is_alert = alert_label != "-"
    if is_alert:
        severity = SEVERITY_MAP.get(log_level, "warning")
    else:
        severity = SEVERITY_MAP.get(log_level, "info")
    
    # Build tags
    tags = [f"label:{alert_label}", f"level:{log_level}"]
    parts = node_coord.split("-")
    if len(parts) >= 1:
        tags.append(f"rack:{parts[0]}")
    
    # Deterministic ID from content hash
    line_hash = hashlib.md5(line.encode()).hexdigest()[:12]
    
    return Alert(
        id=f"bgl-{line_hash}",
        timestamp=timestamp,
        source="BlueGeneL-MMCS",
        severity=severity,
        service=component,
        host=node_coord,
        message=message,
        tags=tags,
    )


def load_bgl_file(filepath: str, alert_only: bool = False, max_lines: int | None = None) -> list[Alert]:
    """
    Load and parse a BGL log file.
    
    Args:
        filepath: Path to BGL.log or BGL_2k.log file
        alert_only: If True, only return lines where alert_label != "-"
        max_lines: Maximum number of lines to parse (None = all)
    
    Returns:
        List of Alert objects
    """
    alerts = []
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"BGL file not found: {filepath}")
    
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        for i, line in enumerate(f):
            if max_lines and i >= max_lines:
                break
            
            alert = parse_bgl_line(line)
            if alert is None:
                continue
            
            if alert_only and alert.tags[0] == "label:-":
                continue
            
            alerts.append(alert)
    
    return alerts
```

## File: `data/scenario_generator.py`

Purpose: Generate synthetic cascading incident scenarios to overlay on BGL data for demo purposes.

```python
"""
Synthetic incident scenario generator.
Creates realistic cascading alert storms where one root cause
triggers a chain of downstream failures across multiple services.

These scenarios are used for:
1. Testing the correlation pipeline
2. Ensuring a reliable demo
3. Demonstrating enterprise-style alert patterns
"""
import random
import json
import uuid
from datetime import datetime, timedelta
from pathlib import Path
from models.alert import Alert


def generate_db_outage_scenario(base_time: datetime = None) -> list[Alert]:
    """
    Scenario: Database connection pool exhaustion cascading to API and dashboard failures.
    
    Timeline:
    - T+0min: DB connection pool warning fires on db-primary
    - T+1min: API gateway starts timing out
    - T+2min: Auth service fails
    - T+3-15min: Dashboard errors, health checks fail, cascading alerts
    
    Expected output: ~300 alerts, 1 incident cluster, root cause = db-primary alert
    """
    if base_time is None:
        base_time = datetime(2026, 7, 15, 2, 47, 0)
    
    alerts = []
    
    # Root cause alert (fires first)
    alerts.append(Alert(
        id=f"syn-{uuid.uuid4().hex[:8]}",
        timestamp=base_time,
        source="prometheus",
        severity="critical",
        service="db-primary",
        host="prod-db-01",
        message="Connection pool exhausted: 0/100 connections available",
        tags=["production", "us-east-1", "database", "pool"]
    ))
    
    # Cascading services and their alert messages
    cascade_config = [
        {
            "service": "api-gateway",
            "hosts": ["prod-api-01", "prod-api-02", "prod-api-03"],
            "messages": [
                "Request timeout after 30s waiting for database response",
                "Upstream connection timeout: db-primary unreachable",
                "Circuit breaker OPEN for db-primary connections",
                "5xx error rate exceeded 50% threshold",
            ],
            "delay_range": (60, 180),  # 1-3 minutes after root cause
            "count": 60,
        },
        {
            "service": "auth-service",
            "hosts": ["prod-auth-01", "prod-auth-02"],
            "messages": [
                "Authentication failed: database connection refused",
                "Session validation timeout: cannot reach db-primary",
                "Login endpoint returning 503: dependency failure",
            ],
            "delay_range": (90, 300),
            "count": 45,
        },
        {
            "service": "dashboard",
            "hosts": ["prod-dash-01", "prod-dash-02"],
            "messages": [
                "Dashboard loading error: API returned 502",
                "Widget data fetch failed: gateway timeout",
                "Real-time metrics unavailable: upstream error",
            ],
            "delay_range": (120, 600),
            "count": 80,
        },
        {
            "service": "health-monitor",
            "hosts": ["prod-mon-01"],
            "messages": [
                "Health check FAILED for api-gateway: HTTP 503",
                "Health check FAILED for auth-service: connection refused",
                "Health check FAILED for dashboard: HTTP 502",
                "Service degradation detected: 4/7 services unhealthy",
            ],
            "delay_range": (60, 900),
            "count": 100,
        },
    ]
    
    severity_weights = ["critical"] * 15 + ["warning"] * 40 + ["info"] * 45
    
    for cfg in cascade_config:
        for _ in range(cfg["count"]):
            delay = random.randint(*cfg["delay_range"])
            alerts.append(Alert(
                id=f"syn-{uuid.uuid4().hex[:8]}",
                timestamp=base_time + timedelta(seconds=delay),
                source=random.choice(["prometheus", "grafana", "pagerduty"]),
                severity=random.choice(severity_weights),
                service=cfg["service"],
                host=random.choice(cfg["hosts"]),
                message=random.choice(cfg["messages"]),
                tags=["production", "us-east-1", cfg["service"].split("-")[0]]
            ))
    
    # Add noise alerts (unrelated to the incident)
    noise_services = ["cdn-edge", "email-worker", "cron-scheduler", "log-aggregator"]
    noise_messages = [
        "Routine log rotation completed",
        "Scheduled backup finished successfully",
        "Certificate renewal: 45 days remaining",
        "Memory usage at 62%: within normal range",
        "Disk cleanup freed 2.3GB on /var/log",
    ]
    for _ in range(30):
        delay = random.randint(0, 900)
        alerts.append(Alert(
            id=f"syn-{uuid.uuid4().hex[:8]}",
            timestamp=base_time + timedelta(seconds=delay),
            source="prometheus",
            severity="info",
            service=random.choice(noise_services),
            host=f"prod-misc-{random.randint(1,5):02d}",
            message=random.choice(noise_messages),
            tags=["production", "us-east-1", "routine"]
        ))
    
    # Sort by timestamp
    alerts.sort(key=lambda a: a.timestamp)
    return alerts


def generate_dns_failure_scenario(base_time: datetime = None) -> list[Alert]:
    """Scenario: DNS resolution failure cascading to CDN and auth."""
    if base_time is None:
        base_time = datetime(2026, 7, 15, 10, 15, 0)
    
    alerts = []
    
    # Root cause
    alerts.append(Alert(
        id=f"syn-{uuid.uuid4().hex[:8]}",
        timestamp=base_time,
        source="prometheus",
        severity="critical",
        service="dns-resolver",
        host="prod-dns-02",
        message="DNS resolution failed for cdn.example.com: SERVFAIL",
        tags=["production", "us-east-1", "dns", "network"]
    ))
    
    cascade = [
        ("cdn-edge", ["prod-cdn-01", "prod-cdn-02", "prod-cdn-03"],
         ["CDN returning 502: origin DNS resolution failed", "Edge cache MISS: cannot resolve origin backend",
          "TLS handshake failed: DNS lookup timeout for origin"],
         (30, 240), 80),
        ("auth-service", ["prod-auth-01", "prod-auth-02"],
         ["OAuth callback failed: cannot resolve provider endpoint", "SSO redirect error: DNS timeout"],
         (60, 300), 40),
        ("api-gateway", ["prod-api-01", "prod-api-02"],
         ["External API call failed: DNS resolution timeout", "Webhook delivery failed: NXDOMAIN for callback URL"],
         (90, 360), 35),
    ]
    
    severity_weights = ["critical"] * 10 + ["warning"] * 40 + ["info"] * 50
    for svc, hosts, msgs, delay_range, count in cascade:
        for _ in range(count):
            delay = random.randint(*delay_range)
            alerts.append(Alert(
                id=f"syn-{uuid.uuid4().hex[:8]}",
                timestamp=base_time + timedelta(seconds=delay),
                source=random.choice(["prometheus", "grafana"]),
                severity=random.choice(severity_weights),
                service=svc,
                host=random.choice(hosts),
                message=random.choice(msgs),
                tags=["production", "us-east-1", svc.split("-")[0]]
            ))
    
    for _ in range(20):
        delay = random.randint(0, 400)
        alerts.append(Alert(
            id=f"syn-{uuid.uuid4().hex[:8]}",
            timestamp=base_time + timedelta(seconds=delay),
            source="prometheus", severity="info",
            service=random.choice(["cron-scheduler", "email-worker"]),
            host=f"prod-misc-{random.randint(1,3):02d}",
            message=random.choice(["Routine task completed", "Heartbeat OK", "Queue depth normal"]),
            tags=["production", "routine"]
        ))
    
    alerts.sort(key=lambda a: a.timestamp)
    return alerts


def generate_ddos_scenario(base_time: datetime = None) -> list[Alert]:
    """Scenario: DDoS traffic spike causing rate limiting and service degradation."""
    if base_time is None:
        base_time = datetime(2026, 7, 15, 18, 30, 0)
    
    alerts = []
    
    alerts.append(Alert(
        id=f"syn-{uuid.uuid4().hex[:8]}",
        timestamp=base_time,
        source="prometheus",
        severity="critical",
        service="load-balancer",
        host="prod-lb-01",
        message="Incoming request rate exceeded 50,000 req/s: possible DDoS detected",
        tags=["production", "us-east-1", "network", "security"]
    ))
    
    cascade = [
        ("waf-firewall", ["prod-waf-01", "prod-waf-02"],
         ["Rate limit triggered: blocking IPs from 185.x.x.x/16", "WAF rule match: SQL injection pattern from 91.x.x.x",
          "Connection flood detected: SYN packets exceeding 10K/s"],
         (10, 120), 70),
        ("api-gateway", ["prod-api-01", "prod-api-02", "prod-api-03"],
         ["Request queue depth exceeded 5000", "Response latency p99 > 15s", "Thread pool exhausted: rejecting new connections"],
         (30, 300), 55),
        ("auto-scaler", ["prod-scale-01"],
         ["Scaling event: spinning up 5 additional instances", "Scale-up failed: resource quota exceeded",
          "Instance health check timeout during scale-up"],
         (60, 360), 25),
    ]
    
    severity_weights = ["critical"] * 20 + ["warning"] * 35 + ["info"] * 45
    for svc, hosts, msgs, delay_range, count in cascade:
        for _ in range(count):
            delay = random.randint(*delay_range)
            alerts.append(Alert(
                id=f"syn-{uuid.uuid4().hex[:8]}",
                timestamp=base_time + timedelta(seconds=delay),
                source=random.choice(["prometheus", "grafana", "cloudflare"]),
                severity=random.choice(severity_weights),
                service=svc, host=random.choice(hosts), message=random.choice(msgs),
                tags=["production", "us-east-1", svc.split("-")[0]]
            ))
    
    for _ in range(25):
        delay = random.randint(0, 400)
        alerts.append(Alert(
            id=f"syn-{uuid.uuid4().hex[:8]}",
            timestamp=base_time + timedelta(seconds=delay),
            source="prometheus", severity="info",
            service=random.choice(["db-primary", "cache-redis"]),
            host=f"prod-internal-{random.randint(1,3):02d}",
            message=random.choice(["Connection count within limits", "Memory usage stable", "Replication lag normal"]),
            tags=["production", "internal"]
        ))
    
    alerts.sort(key=lambda a: a.timestamp)
    return alerts


def save_scenario(alerts: list[Alert], filepath: str):
    """Save a scenario to a JSON file."""
    Path(filepath).parent.mkdir(parents=True, exist_ok=True)
    data = [a.model_dump(mode="json") for a in alerts]
    with open(filepath, "w") as f:
        json.dump(data, f, indent=2, default=str)


def load_scenario(filepath: str) -> list[Alert]:
    """Load a scenario from a JSON file."""
    with open(filepath, "r") as f:
        data = json.load(f)
    return [Alert(**item) for item in data]


if __name__ == "__main__":
    # Generate and save all 3 demo scenarios
    save_scenario(generate_db_outage_scenario(), "data/scenarios/db_outage.json")
    save_scenario(generate_dns_failure_scenario(), "data/scenarios/dns_failure.json")
    save_scenario(generate_ddos_scenario(), "data/scenarios/ddos_attack.json")
    print("All 3 scenarios generated and saved.")
```

---

# PHASE 3: CORE AI LAYER

## File: `core/dedup.py`

```python
"""Exact-hash deduplication. Removes alerts with identical normalized text."""
import re
import hashlib
from models.alert import Alert


def normalize_text(text: str) -> str:
    """Normalize alert text by removing dynamic parts."""
    t = text.strip().lower()
    t = re.sub(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', '<IP>', t)
    t = re.sub(r'\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}', '<TS>', t)
    t = re.sub(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '<UUID>', t)
    t = re.sub(r'\d+', '<NUM>', t)
    return t


def deduplicate(alerts: list[Alert]) -> tuple[list[Alert], int]:
    """
    Remove exact duplicate alerts based on normalized text hash.
    Returns (unique_alerts, duplicates_removed_count).
    """
    seen = set()
    unique = []
    for alert in alerts:
        h = hashlib.sha256(normalize_text(alert.message).encode()).hexdigest()
        if h not in seen:
            seen.add(h)
            unique.append(alert)
    return unique, len(alerts) - len(unique)
```

## File: `core/embedder.py`

```python
"""Sentence-transformer embedding wrapper. Converts alert texts to 384-dim vectors."""
import numpy as np
from sentence_transformers import SentenceTransformer


class Embedder:
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model = SentenceTransformer(model_name)
    
    def embed_batch(self, texts: list[str]) -> np.ndarray:
        """
        Embed a list of texts into normalized vectors.
        Returns: numpy array of shape (N, 384), L2-normalized.
        """
        return self.model.encode(
            texts,
            batch_size=64,
            show_progress_bar=False,
            normalize_embeddings=True
        )
```

## File: `core/scorers.py`

```python
"""Three scoring functions: temporal, semantic, topological."""
import math
import re
import numpy as np
from datetime import datetime
from models.alert import Alert

TOPOLOGY_REGEX = re.compile(r'(R\d+)-(M\d+)-(N\d+)')


def temporal_score(t1: datetime, t2: datetime, sigma: float = 300.0) -> float:
    """Gaussian decay on time difference. Returns [0, 1]."""
    delta = abs((t1 - t2).total_seconds())
    return math.exp(-(delta ** 2) / (2 * sigma ** 2))


def semantic_score(emb1: np.ndarray, emb2: np.ndarray) -> float:
    """Cosine similarity between two L2-normalized vectors. Returns [0, 1]."""
    return float(max(0.0, np.dot(emb1, emb2)))


def topological_score(alert1: Alert, alert2: Alert) -> float:
    """
    Infrastructure topology similarity.
    Uses BlueGene/L physical coordinates if available,
    otherwise falls back to Jaccard on service/host/tags.
    Returns [0, 1] where 1 = very close, 0 = far apart.
    """
    # Try physical coordinate matching first (BGL data)
    m1 = TOPOLOGY_REGEX.search(alert1.host)
    m2 = TOPOLOGY_REGEX.search(alert2.host)
    
    if m1 and m2:
        r1, mid1, n1 = m1.groups()
        r2, mid2, n2 = m2.groups()
        
        if r1 != r2:
            return 0.0    # different racks
        if mid1 != mid2:
            return 0.4    # same rack, different midplane
        if n1 != n2:
            return 0.7    # same midplane, different node card
        return 1.0        # same node card
    
    # Fallback: Jaccard on {service, host} ∪ tags
    set1 = {alert1.service, alert1.host} | set(alert1.tags)
    set2 = {alert2.service, alert2.host} | set(alert2.tags)
    intersection = len(set1 & set2)
    union = len(set1 | set2)
    return intersection / union if union > 0 else 0.0
```

## File: `core/fusion.py`

```python
"""Multi-signal fusion: combine temporal, semantic, topological into distance matrix."""
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from models.alert import Alert
from core.scorers import temporal_score, topological_score


def compute_fusion_matrix(
    alerts: list[Alert],
    embeddings: np.ndarray,
    weights: dict,
    sigma: float = 300.0,
) -> np.ndarray:
    """
    Compute n×n fused DISTANCE matrix. Entry [i,j] ∈ [0,1].
    0 = identical, 1 = completely unrelated.
    """
    n = len(alerts)
    w_t = weights["temporal"]
    w_s = weights["semantic"]
    w_p = weights["topological"]
    
    # Semantic: batch computation (fast)
    sem_matrix = np.clip(cosine_similarity(embeddings), 0.0, 1.0)
    
    # Temporal + Topological: pairwise
    temp_matrix = np.eye(n)
    topo_matrix = np.eye(n)
    
    for i in range(n):
        for j in range(i + 1, n):
            t = temporal_score(alerts[i].timestamp, alerts[j].timestamp, sigma)
            p = topological_score(alerts[i], alerts[j])
            temp_matrix[i, j] = temp_matrix[j, i] = t
            topo_matrix[i, j] = topo_matrix[j, i] = p
    
    # Fuse
    similarity = w_t * temp_matrix + w_s * sem_matrix + w_p * topo_matrix
    distance = 1.0 - similarity
    np.fill_diagonal(distance, 0.0)
    return np.clip(distance, 0.0, 1.0)
```

## File: `core/clusterer.py`

```python
"""HDBSCAN clustering wrapper."""
import numpy as np
from sklearn.cluster import HDBSCAN


def cluster_alerts(
    distance_matrix: np.ndarray,
    min_cluster_size: int = 3,
    min_samples: int = 2,
) -> tuple[np.ndarray, np.ndarray]:
    """
    Cluster using HDBSCAN on precomputed distance matrix.
    Returns (labels, probabilities).
    Labels: -1 = noise.
    """
    clusterer = HDBSCAN(
        min_cluster_size=min_cluster_size,
        min_samples=min_samples,
        metric="precomputed",
        cluster_selection_method="eom",
    )
    clusterer.fit(distance_matrix)
    return clusterer.labels_, clusterer.probabilities_
```

## File: `core/root_cause.py`

```python
"""Root cause identification within an incident cluster."""
import numpy as np
from models.alert import Alert

SEVERITY_VALUE = {"critical": 1.0, "warning": 0.6, "info": 0.2}


def identify_root_cause(
    cluster_alerts: list[Alert],
    w_time: float = 0.5,
    w_severity: float = 0.3,
    w_centrality: float = 0.2,
) -> Alert:
    """
    Composite heuristic: earliest + highest severity + most connected service.
    Returns the single most likely root cause Alert.
    """
    n = len(cluster_alerts)
    if n <= 1:
        return cluster_alerts[0]
    
    # Time rank (earliest = highest score)
    sorted_idx = sorted(range(n), key=lambda i: cluster_alerts[i].timestamp)
    time_scores = [0.0] * n
    for rank, idx in enumerate(sorted_idx):
        time_scores[idx] = 1.0 - (rank / (n - 1))
    
    # Severity score
    sev_scores = [SEVERITY_VALUE.get(a.severity.lower(), 0.3) for a in cluster_alerts]
    
    # Centrality: how many others share the same service
    svc_counts: dict[str, int] = {}
    for a in cluster_alerts:
        svc_counts[a.service] = svc_counts.get(a.service, 0) + 1
    max_count = max(svc_counts.values())
    cent_scores = [svc_counts[a.service] / max_count for a in cluster_alerts]
    
    # Composite
    composite = [
        w_time * time_scores[i] + w_severity * sev_scores[i] + w_centrality * cent_scores[i]
        for i in range(n)
    ]
    return cluster_alerts[int(np.argmax(composite))]
```

## File: `core/summarizer.py`

```python
"""LLM summarization with Gemini → Groq → template fallback chain."""
from models.alert import Alert


class Summarizer:
    def __init__(self, gemini_key: str = "", groq_key: str = ""):
        self.gemini_key = gemini_key
        self.groq_key = groq_key
    
    def summarize(self, alerts: list[Alert], root_cause: Alert) -> str:
        """Generate one-line incident summary. Never crashes."""
        prompt = self._build_prompt(alerts, root_cause)
        
        # Try Gemini
        if self.gemini_key:
            try:
                return self._call_gemini(prompt)
            except Exception:
                pass
        
        # Try Groq
        if self.groq_key:
            try:
                return self._call_groq(prompt)
            except Exception:
                pass
        
        # Template fallback (always works)
        return self._template(alerts, root_cause)
    
    def _build_prompt(self, alerts: list[Alert], root: Alert) -> str:
        sample = alerts[:15]
        lines = "\n".join(f"- [{a.severity}] {a.service}/{a.host}: {a.message}" for a in sample)
        return (
            f"You are an infrastructure incident analyst.\n"
            f"Given {len(alerts)} related monitoring alerts, write exactly ONE sentence "
            f"describing the incident.\n\n"
            f"Root cause: [{root.severity}] {root.service}/{root.host}: {root.message}\n\n"
            f"Sample alerts:\n{lines}\n\n"
            f"Respond with ONLY the one-sentence summary."
        )
    
    def _call_gemini(self, prompt: str) -> str:
        import google.generativeai as genai
        genai.configure(api_key=self.gemini_key)
        model = genai.GenerativeModel("gemini-2.0-flash")
        resp = model.generate_content(prompt)
        text = resp.text.strip()
        if len(text) > 10:
            return text
        raise ValueError("Empty response")
    
    def _call_groq(self, prompt: str) -> str:
        from groq import Groq
        client = Groq(api_key=self.groq_key)
        resp = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.3,
        )
        return resp.choices[0].message.content.strip()
    
    def _template(self, alerts: list[Alert], root: Alert) -> str:
        services = sorted(set(a.service for a in alerts))
        svc_str = ", ".join(services[:4])
        if len(services) > 4:
            svc_str += f" and {len(services)-4} more"
        return f"{root.message} on {root.service}/{root.host} caused {len(alerts)} alerts across {svc_str}."
```

## File: `core/engine.py`

```python
"""
CorrelationEngine — the single orchestrator.
This is the ONLY class the backend imports.
Usage: engine.correlate(alerts) → CorrelationResult
"""
import time
import numpy as np
from models.alert import Alert
from models.incident import Incident, CorrelationResult
from core.dedup import deduplicate
from core.embedder import Embedder
from core.fusion import compute_fusion_matrix
from core.clusterer import cluster_alerts
from core.root_cause import identify_root_cause
from core.summarizer import Summarizer


class CorrelationEngine:
    def __init__(self, config: dict):
        self.embedder = Embedder(config.get("embedding_model", "all-MiniLM-L6-v2"))
        self.summarizer = Summarizer(
            gemini_key=config.get("gemini_api_key", ""),
            groq_key=config.get("groq_api_key", ""),
        )
        self.weights = config.get("fusion_weights", {"temporal": 0.3, "semantic": 0.5, "topological": 0.2})
        self.hdbscan_params = config.get("hdbscan", {"min_cluster_size": 3, "min_samples": 2})
        self.sigma = config.get("temporal_sigma", 300)
        self.rc_weights = config.get("root_cause_weights", {"time": 0.5, "severity": 0.3, "centrality": 0.2})
        self.triage_min = config.get("avg_triage_minutes_per_alert", 2)
    
    def correlate(self, alerts: list[Alert]) -> CorrelationResult:
        start = time.time()
        
        # 1. Dedup
        unique, dupes_removed = deduplicate(alerts)
        
        # 2. Embed
        texts = [a.message for a in unique]
        embeddings = self.embedder.embed_batch(texts)
        
        # 3-4. Score + Fuse
        dist_matrix = compute_fusion_matrix(unique, embeddings, self.weights, self.sigma)
        
        # 5. Cluster
        labels, probs = cluster_alerts(
            dist_matrix,
            self.hdbscan_params["min_cluster_size"],
            self.hdbscan_params["min_samples"],
        )
        
        # 6-7. Build incidents
        incidents = []
        noise_alerts = []
        cluster_ids = sorted(set(labels))
        
        for cid in cluster_ids:
            mask = labels == cid
            indices = np.where(mask)[0]
            cluster_list = [unique[i] for i in indices]
            
            if cid == -1:
                noise_alerts = cluster_list
                continue
            
            root = identify_root_cause(
                cluster_list,
                self.rc_weights["time"],
                self.rc_weights["severity"],
                self.rc_weights["centrality"],
            )
            summary = self.summarizer.summarize(cluster_list, root)
            confidence = float(np.mean(probs[mask]))
            
            sev_dist: dict[str, int] = {}
            for a in cluster_list:
                sev_dist[a.severity] = sev_dist.get(a.severity, 0) + 1
            
            incidents.append(Incident(
                id=f"INC-{cid:03d}",
                alerts=cluster_list,
                alert_count=len(cluster_list),
                root_cause=root,
                summary=summary,
                confidence=round(confidence, 3),
                services_affected=sorted(set(a.service for a in cluster_list)),
                severity_distribution=sev_dist,
                engineer_hours_saved=round(len(cluster_list) * self.triage_min / 60, 1),
            ))
        
        elapsed = round(time.time() - start, 2)
        
        total_clustered = sum(inc.alert_count for inc in incidents)
        noise_reduction = round((1 - len(incidents) / max(len(unique), 1)) * 100, 1)
        
        metrics = {
            "total_alerts_received": len(alerts),
            "duplicates_removed": dupes_removed,
            "unique_alerts": len(unique),
            "incidents_found": len(incidents),
            "noise_alerts": len(noise_alerts),
            "noise_reduction_pct": noise_reduction,
            "processing_time_seconds": elapsed,
        }
        
        return CorrelationResult(
            incidents=incidents,
            metrics=metrics,
            noise_alerts=noise_alerts,
        )
    
    def update_weights(self, weights: dict):
        self.weights = weights
```

---

# PHASE 4: BACKEND API

## File: `api/routes.py`

```python
"""FastAPI route definitions."""
from fastapi import APIRouter, HTTPException
from models.alert import Alert
from models.incident import CorrelationResult

router = APIRouter(prefix="/api", tags=["correlation"])

# The engine is injected from main.py via app.state
def get_engine():
    from main import app
    return app.state.engine


@router.post("/alerts/correlate", response_model=CorrelationResult)
async def correlate(alerts: list[Alert]):
    """Main endpoint: send alerts, get correlated incidents back."""
    if not alerts:
        raise HTTPException(400, "No alerts provided")
    try:
        return get_engine().correlate(alerts)
    except Exception as e:
        raise HTTPException(500, f"Correlation failed: {str(e)[:200]}")


@router.put("/config/weights")
async def update_weights(weights: dict):
    """Update fusion weights from frontend sliders."""
    required = {"temporal", "semantic", "topological"}
    if not required.issubset(weights.keys()):
        raise HTTPException(400, f"Must provide keys: {required}")
    total = sum(weights[k] for k in required)
    if abs(total - 1.0) > 0.01:
        raise HTTPException(400, f"Weights must sum to 1.0, got {total}")
    get_engine().update_weights(weights)
    return {"status": "updated", "weights": weights}


@router.get("/health")
async def health():
    return {"status": "ok"}
```

## File: `main.py`

```python
"""FastAPI application entry point."""
import yaml
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
from core.engine import CorrelationEngine

app = FastAPI(
    title="Alert Correlation & Deduplication Engine",
    description="Synergy 2026 HPE Hackathon — Problem Statement #10",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.on_event("startup")
async def startup():
    with open("config.yaml") as f:
        config = yaml.safe_load(f)
    app.state.engine = CorrelationEngine(config)
    print("✅ CorrelationEngine initialized")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
```

---

# PHASE 5: STREAMLIT DASHBOARD

## File: `dashboard/app.py`

```python
"""
Streamlit dashboard for the Alert Correlation Engine.
Run with: streamlit run dashboard/app.py
"""
import streamlit as st
import httpx
import json
from pathlib import Path
from collections import Counter

API_BASE = "http://localhost:8000/api"

st.set_page_config(page_title="Alert Correlation Engine", layout="wide")
st.title("🚨 Alert Correlation & Deduplication Engine")

# --- Sidebar: Controls ---
st.sidebar.header("⚙️ Configuration")
w_temporal = st.sidebar.slider("Temporal Weight", 0.0, 1.0, 0.3, 0.05)
w_semantic = st.sidebar.slider("Semantic Weight", 0.0, 1.0, 0.5, 0.05)
w_topological = st.sidebar.slider("Topological Weight", 0.0, 1.0, 0.2, 0.05)

# Normalize weights to sum to 1.0
total = w_temporal + w_semantic + w_topological
if total > 0:
    w_temporal /= total
    w_semantic /= total
    w_topological /= total

st.sidebar.write(f"T: {w_temporal:.2f} | S: {w_semantic:.2f} | P: {w_topological:.2f}")

# --- Scenario Selector ---
st.sidebar.header("📂 Demo Scenarios")
scenario_dir = Path("data/scenarios")
scenario_files = list(scenario_dir.glob("*.json")) if scenario_dir.exists() else []
scenario_names = ["Upload Custom"] + [f.stem for f in scenario_files]
selected = st.sidebar.selectbox("Select Scenario", scenario_names)

# --- Load Alerts ---
alerts_data = None
if selected != "Upload Custom":
    filepath = scenario_dir / f"{selected}.json"
    with open(filepath) as f:
        alerts_data = json.load(f)
else:
    uploaded = st.sidebar.file_uploader("Upload JSON", type=["json"])
    if uploaded:
        alerts_data = json.load(uploaded)

# --- Main Content ---
if alerts_data:
    col1, col2 = st.columns(2)
    
    with col1:
        st.header(f"📥 Raw Alerts ({len(alerts_data)})")
        sev_counts = Counter(a.get("severity", "unknown") for a in alerts_data)
        st.write(f"🔴 Critical: {sev_counts.get('critical', 0)} | 🟡 Warning: {sev_counts.get('warning', 0)} | 🔵 Info: {sev_counts.get('info', 0)}")
        with st.expander("View Raw Alert Stream", expanded=False):
            for a in alerts_data[:50]:
                severity_icon = {"critical": "🔴", "warning": "🟡", "info": "🔵"}.get(a.get("severity", ""), "⚪")
                st.text(f"{severity_icon} [{a.get('service','?')}/{a.get('host','?')}] {a.get('message','')[:100]}")
    
    # --- Correlate Button ---
    if st.button("🔍 Correlate Alerts", type="primary", use_container_width=True):
        # Update weights
        try:
            httpx.put(f"{API_BASE}/config/weights", json={
                "temporal": w_temporal, "semantic": w_semantic, "topological": w_topological
            }, timeout=10)
        except Exception:
            pass
        
        # Run correlation
        with st.spinner("Processing alerts through fusion pipeline..."):
            try:
                resp = httpx.post(f"{API_BASE}/alerts/correlate", json=alerts_data, timeout=120)
                result = resp.json()
            except Exception as e:
                st.error(f"API Error: {e}")
                st.stop()
        
        # --- Display Results ---
        metrics = result.get("metrics", {})
        
        # Metrics bar
        m1, m2, m3, m4 = st.columns(4)
        m1.metric("Total Alerts", metrics.get("total_alerts_received", 0))
        m2.metric("Incidents Found", metrics.get("incidents_found", 0))
        m3.metric("Noise Reduction", f"{metrics.get('noise_reduction_pct', 0)}%")
        m4.metric("Processing Time", f"{metrics.get('processing_time_seconds', 0)}s")
        
        with col2:
            st.header(f"📊 Correlated Incidents ({metrics.get('incidents_found', 0)})")
            
            for inc in result.get("incidents", []):
                with st.container(border=True):
                    sev_icon = "🔴" if inc["root_cause"]["severity"] == "critical" else "🟡"
                    st.subheader(f"{sev_icon} {inc['id']}: {inc['root_cause']['service']}")
                    st.write(f"**Summary:** {inc['summary']}")
                    st.write(f"**Root Cause:** `{inc['root_cause']['message'][:120]}`")
                    st.write(f"**Alerts:** {inc['alert_count']} | **Confidence:** {inc['confidence']:.1%} | **Hours Saved:** {inc['engineer_hours_saved']}h")
                    st.write(f"**Services:** {', '.join(inc['services_affected'])}")
                    
                    with st.expander(f"View {inc['alert_count']} member alerts"):
                        for a in inc["alerts"][:20]:
                            st.text(f"  [{a['severity']}] {a['service']}/{a['host']}: {a['message'][:80]}")
else:
    st.info("👈 Select a demo scenario or upload alert data from the sidebar to begin.")
```

---

# PHASE 6: TESTS

## File: `tests/test_engine.py`

```python
"""End-to-end integration test for the correlation engine."""
import yaml
from core.engine import CorrelationEngine
from data.scenario_generator import generate_db_outage_scenario


def test_full_pipeline():
    config = {
        "embedding_model": "all-MiniLM-L6-v2",
        "gemini_api_key": "",
        "groq_api_key": "",
        "fusion_weights": {"temporal": 0.3, "semantic": 0.5, "topological": 0.2},
        "hdbscan": {"min_cluster_size": 3, "min_samples": 2},
        "temporal_sigma": 300,
        "root_cause_weights": {"time": 0.5, "severity": 0.3, "centrality": 0.2},
        "avg_triage_minutes_per_alert": 2,
    }
    engine = CorrelationEngine(config)
    
    alerts = generate_db_outage_scenario()
    result = engine.correlate(alerts)
    
    assert result.metrics["total_alerts_received"] == len(alerts)
    assert result.metrics["incidents_found"] >= 1
    assert result.metrics["processing_time_seconds"] < 60
    assert len(result.incidents) >= 1
    
    for inc in result.incidents:
        assert inc.summary  # not empty
        assert inc.root_cause is not None
        assert inc.alert_count > 0
        assert 0 <= inc.confidence <= 1
    
    print(f"✅ Pipeline test passed: {len(alerts)} alerts → {len(result.incidents)} incidents in {result.metrics['processing_time_seconds']}s")


if __name__ == "__main__":
    test_full_pipeline()
```

---

# PHASE 7: RUN COMMANDS

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Generate demo scenarios
python -m data.scenario_generator

# 3. Run tests
python -m tests.test_engine

# 4. Start backend
python main.py
# → Server starts at http://localhost:8000
# → Swagger docs at http://localhost:8000/docs

# 5. Start dashboard (in a new terminal)
streamlit run dashboard/app.py
# → Dashboard opens at http://localhost:8501
```

---

# PHASE 8: VERIFICATION CHECKLIST

Before considering this demo-ready, verify ALL of the following:

```
[ ] pip install completes without errors
[ ] python -m data.scenario_generator creates 3 JSON files in data/scenarios/
[ ] python -m tests.test_engine passes with "Pipeline test passed" message
[ ] python main.py starts FastAPI server on port 8000
[ ] GET http://localhost:8000/api/health returns {"status": "ok"}
[ ] POST http://localhost:8000/api/alerts/correlate with db_outage.json returns incidents
[ ] Swagger docs at http://localhost:8000/docs load correctly
[ ] streamlit run dashboard/app.py opens the dashboard
[ ] Selecting "db_outage" scenario and clicking "Correlate" shows results
[ ] Weight sliders change the clustering output on re-correlation
[ ] System works even with empty gemini_api_key (template fallback)
[ ] Processing 300 alerts takes < 30 seconds
[ ] All incident cards show: summary, root cause, confidence, services, hours saved
```
