<p align="center">
  <h1 align="center">🚨 ALERT — Alert Correlation & Deduplication Engine</h1>
  <p align="center">
    <strong>Synergy 2026 HPE Hackathon — Problem Statement #10</strong><br>
    <em>Transforming thousands of raw supercomputer alerts into actionable incidents using multi-signal AI fusion</em>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square&logo=python" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi" alt="FastAPI">
  <img src="https://img.shields.io/badge/AI-HDBSCAN%20%2B%20Transformers%20%2B%20Gemini-FF6F00?style=flat-square" alt="AI Stack">
  <img src="https://img.shields.io/badge/Dashboard-Streamlit%20%2B%20Plotly-FF4B4B?style=flat-square&logo=streamlit" alt="Streamlit">
  <img src="https://img.shields.io/badge/Data-Loghub%20BGL%20Dataset-green?style=flat-square" alt="BGL Dataset">
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License">
</p>

---

## 📖 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Architecture Overview](#-architecture-overview)
- [AI Pipeline — The 7-Step Process](#-ai-pipeline--the-7-step-process)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Core Modules Deep Dive](#-core-modules-deep-dive)
- [API Reference](#-api-reference)
- [Dashboard](#-dashboard)
- [Evaluation & Metrics](#-evaluation--metrics)
- [Quick Start](#-quick-start)
- [Configuration](#-configuration)
- [Data: BGL Supercomputer Logs](#-data-bgl-supercomputer-logs)
- [Team Roles](#-team-roles)
- [Design Decisions & Trade-offs](#-design-decisions--trade-offs)

---

## 🔥 The Problem

**Alert fatigue is the #1 pain point in infrastructure operations.**

Supercomputers and massive parallel infrastructures generate **millions of log lines**. When a hardware failure occurs:

- A node card fails in a rack (e.g., `R04-M1-N4`)
- This physical failure triggers a **cascade of downstream alerts** across components (`APP`, `KERNEL`, `MONITOR`)
- The operator is **flooded with thousands of raw log lines** and must manually trace which rack, midplane, or node card triggered the cascade

> *"An engineer at LLNL's BlueGene/L facility faces 1,000+ alerts during a single hardware cascade. Manually triaging each takes ~2 minutes. Our engine compresses that to ~12 incidents in under 15 seconds."*

---

## 💡 Our Solution

We built an **AI-powered correlation engine** that ingests real BGL supercomputer log data and:

1. **Deduplicates** redundant alerts using normalized text hashing
2. **Embeds** alert messages into 384-dimensional semantic vectors
3. **Scores** alert pairs across **three independent signals** (temporal, semantic, topological)
4. **Fuses** scores into a weighted distance matrix
5. **Clusters** correlated alerts into incidents using density-based clustering
6. **Identifies root causes** using a composite heuristic
7. **Summarizes** each incident in plain English using LLM

```
┌─────────────┐    ┌─────────────────────────────────────────────┐    ┌────────────────┐
│  1000+ Raw  │───▶│            AI CORRELATION ENGINE            │───▶│  ~12 Incidents │
│   Alerts    │    │  Dedup → Embed → Score → Fuse → Cluster    │    │  + Root Causes │
│  (BGL Logs) │    │  → Root Cause → LLM Summarize              │    │  + Summaries   │
└─────────────┘    └─────────────────────────────────────────────┘    └────────────────┘
```

### Key Differentiators

| Feature | Traditional Approach | Our Approach |
|---------|---------------------|--------------|
| **Grouping** | Time-window (alerts within 5 min) | Multi-signal fusion (temporal + semantic + topological) |
| **Clustering** | K-means (requires K) | HDBSCAN (automatic K, handles noise) |
| **Text Understanding** | TF-IDF keyword matching | Sentence-transformer embeddings (handles paraphrasing) |
| **Root Cause** | Manual or rule-based | Composite heuristic (time + severity + centrality) |
| **Summarization** | Template strings | LLM-generated with structured fallback |
| **Topology** | Ignored | BlueGene Rack→Midplane→NodeCard distance |
| **Evaluation** | None / "it looks right" | NMI, ARI, Silhouette — real metrics |

---

## 🏗️ Architecture Overview

The system follows a **clean three-layer architecture** with strict separation of concerns:

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND LAYER (Streamlit Dashboard)                           │
│  • Upload BGL logs                                              │
│  • Side-by-side: Raw alerts vs. Correlated incidents            │
│  • Interactive weight sliders (temporal / semantic / topological)│
│  • Timeline chart, severity distribution, blast radius map      │
│  • Screenshot analysis via Gemini Vision                        │
│  Calls backend via HTTP REST                                    │
├─────────────────────────────────────────────────────────────────┤
│  BACKEND LAYER (FastAPI)                                        │
│  • POST /api/alerts/correlate                                   │
│  • PUT  /api/config/weights                                     │
│  • POST /api/weights/optimize                                   │
│  • POST /api/weights/optimize-fine                              │
│  • GET  /api/incidents, /api/incidents/{id}                     │
│  • GET  /api/incidents/cross-cluster-links                      │
│  • POST /api/analyze/screenshot                                 │
│  • GET  /api/health, /api/status                                │
│  Imports and calls AI layer as a Python class                   │
├─────────────────────────────────────────────────────────────────┤
│  AI LAYER (AlertCorrelationEngine)                              │
│  • Deduplication (SHA-256 hash on normalized text)              │
│  • Embedding (all-MiniLM-L6-v2, 384-dim, batch mode)           │
│  • Three-Signal Scoring (Gaussian temporal + cosine semantic    │
│    + hierarchical topological)                                  │
│  • Weighted Linear Fusion → n×n distance matrix                 │
│  • HDBSCAN Clustering (precomputed metric, confidence scores)   │
│  • Root Cause Heuristic (time_rank + severity + centrality)     │
│  • LLM Summarization (Gemini Flash → Groq → Template fallback) │
│  • Evaluator (NMI, ARI, Silhouette)                             │
│  • Weight Optimizer (grid search over fusion weights)           │
│  • Cross-Cluster Explainability                                 │
│  • Vision Analyzer (screenshot → error extraction → correlation)│
│  Exposes: engine.run(alerts) → CorrelationResult                │
└─────────────────────────────────────────────────────────────────┘
```

**The golden rule:** The backend never touches embeddings, clustering, or LLM directly. The frontend never touches AI or the backend's internal state.

---

## 🧠 AI Pipeline — The 7-Step Process

### Step 1: Deduplication (`core/dedup.py`)

Removes exact duplicate alerts before expensive embedding computation.

- **Method:** SHA-256 hash on normalized text (lowercase, IPs/timestamps/UUIDs/numbers replaced with tokens)
- **Fingerprint:** `message + service + host + source + timestamp`
- **Complexity:** O(n) — zero false positives

### Step 2: Embedding (`core/embedder.py`)

Converts alert messages into 384-dimensional vectors for semantic comparison.

- **Model:** `all-MiniLM-L6-v2` (sentence-transformers)
- **Performance:** ~100-200 texts/sec on CPU, batch size 64
- **Normalization:** L2-normalized embeddings (cosine similarity = dot product)
- **Fallback:** Token-frequency hash vectors when sentence-transformers unavailable

### Step 3: Three-Signal Scoring (`core/scorers.py`)

This is the **core innovation**. We score alert pairs on three independent signals:

| Signal | Formula | Intuition |
|--------|---------|-----------|
| **Temporal** | `exp(-Δt² / 2σ²)` Gaussian decay | Alerts close in time → likely related |
| **Semantic** | `dot(emb₁, emb₂)` cosine similarity | Similar text → similar problem |
| **Topological** | Hierarchical BGL distance | Same physical location → same failure |

**Topological scoring** is BGL-specific and uses BlueGene's naming convention (`Rxx-Mxx-Nxx`):
- Same node card → 1.0
- Same midplane, different node card → 0.7
- Same rack, different midplane → 0.4
- Different rack → 0.0
- Falls back to Jaccard similarity on tags when coordinates unavailable

### Step 4: Fusion (`core/fusion.py`)

Combines all three scores into a single n×n distance matrix:

```
similarity[i,j] = w_t · temporal[i,j] + w_s · semantic[i,j] + w_p · topological[i,j]
distance[i,j]   = 1.0 - similarity[i,j]
```

Default weights: `w_t=0.3, w_s=0.5, w_p=0.2` (configurable via API and optimizer)

### Step 5: Clustering (`core/clusterer.py`)

Groups correlated alerts into incident clusters using HDBSCAN.

- **Algorithm:** `sklearn.cluster.HDBSCAN` with `metric='precomputed'`
- **Key advantage:** No need to specify number of clusters (K). Handles noise points.
- **Outputs:** Cluster labels + per-alert membership probabilities (confidence scores)
- **Fallback:** Connected-component clustering with distance threshold when HDBSCAN unavailable

### Step 6: Root Cause Identification (`core/root_cause.py`)

Identifies the most likely root cause alert in each cluster using a composite heuristic:

```
root_score(i) = 0.5 · time_rank(i) + 0.3 · severity(i) + 0.2 · centrality(i)
```

- **Time rank:** Earliest alert in cluster scores highest (cascade starts here)
- **Severity:** critical=1.0, warning=0.6, info=0.2
- **Centrality:** Most common service in cluster scores highest

### Step 7: LLM Summarization (`core/summarizer.py`)

Generates structured incident reports with a **three-tier fallback chain**:

1. **Gemini Flash** (primary) — structured JSON output with executive summary, root cause analysis, recommended actions
2. **Groq Llama 3.3 70B** (backup) — same structured output
3. **Template engine** (guaranteed) — deterministic, no API needed, always works

Each incident report includes:
- Executive summary
- Impact assessment (deterministic — services, hosts, racks, severity breakdown)
- Root cause analysis
- Recommended actions
- Chronological timeline (up to 10 key alerts)
- Blast radius map (Rack → Midplane → NodeCard)
- Correlation evidence (per-signal scores)

---

## 🛠️ Technology Stack

| Layer | Technology | Why This Choice |
|-------|-----------|-----------------|
| **Backend API** | FastAPI + Uvicorn | Async, auto-docs (Swagger), Pydantic validation built-in |
| **Embeddings** | `sentence-transformers` / `all-MiniLM-L6-v2` | Runs locally, no API cost, 384-dim vectors |
| **Similarity** | `sklearn.metrics.pairwise.cosine_similarity` | Brute-force numpy beats FAISS for <10K items |
| **Clustering** | `sklearn.cluster.HDBSCAN` | No K parameter, handles noise, confidence scores, built into scikit-learn |
| **LLM (primary)** | Google Gemini Flash via `google-genai` | Most generous free tier (~1500 req/day), structured output |
| **LLM (backup)** | Groq Llama 3.3 70B | Fastest inference, 30 RPM free |
| **Data models** | Pydantic v2 | Validation, serialization, auto-generated schemas |
| **Config** | PyYAML | Human-readable, simple |
| **Dashboard** | Streamlit + Plotly | Rapid prototyping, interactive charts |
| **Data source** | Loghub BGL Dataset | Real LLNL supercomputer logs, 131K-processor system |
| **Testing** | pytest | Standard, reliable |

### What We Deliberately Don't Use

| Excluded | Reason |
|----------|--------|
| FAISS | Slower than numpy for <10K items (index build overhead) |
| Redis | Python `dict` sufficient at this scale |
| MinHash LSH | Embedding cosine already handles fuzzy dedup |
| WebSocket | Batch mode + button click is safer for demo |
| LangChain | Not a RAG problem. Direct API calls are simpler |
| Docker | Deferred to stretch goal — `python main.py` is faster for demo |

---

## 📁 Project Structure

```
ALERT/
├── README.md                              ← You are here
├── core_idea.md                           ← Team briefing document
├── architecture_audit.md                  ← Independent 11-phase architecture review
├── engineering_blueprint.md               ← Exact AI logic, API contracts, team guide
├── implementation_plan.md                 ← Strategic analysis & execution plan
├── data_and_general_architecture_guide.md ← Data pipeline documentation
├── llm_implementation_spec.md             ← LLM integration specification
├── debug_cluster.py                       ← Clustering debug utility
│
└── alert_engine/                          ← Main application
    ├── main.py                            ← FastAPI app entry point
    ├── config.yaml                        ← All configuration (weights, keys, params)
    ├── requirements.txt                   ← Pinned dependency versions (14 packages)
    ├── sample_bgl.log                     ← Small sample for quick testing
    │
    ├── models/                            ← Pydantic data models
    │   ├── alert.py                       ← Alert schema (with BGL topology parser)
    │   └── incident.py                    ← Incident, IncidentReport, CorrelationEvidence,
    │                                         CorrelationResult schemas
    │
    ├── core/                              ← AI Layer (12 modules)
    │   ├── engine.py                      ← AlertCorrelationEngine orchestrator
    │   ├── embedder.py                    ← Sentence-transformer wrapper + fallback
    │   ├── scorers.py                     ← Temporal, semantic, topological scorers
    │   ├── fusion.py                      ← Multi-signal fusion matrix builder
    │   ├── clusterer.py                   ← HDBSCAN wrapper + fallback clustering
    │   ├── root_cause.py                  ← Composite root cause heuristic
    │   ├── dedup.py                       ← SHA-256 exact-hash deduplication
    │   ├── summarizer.py                  ← LLM summarization (Gemini/Groq/template)
    │   ├── evaluator.py                   ← NMI, ARI, Silhouette metrics
    │   ├── optimizer.py                   ← Grid search weight optimization
    │   ├── explainability.py              ← Cross-cluster links, cluster explanations
    │   └── vision_analyzer.py             ← Gemini Vision screenshot analysis
    │
    ├── api/                               ← Backend Layer
    │   └── routes.py                      ← 10 FastAPI endpoints
    │
    ├── data/                              ← Data ingestion
    │   ├── bgl_parser.py                  ← BGL log regex parser + ground-truth inference
    │   ├── downloader.py                  ← Auto-download BGL dataset from Loghub
    │   ├── BGL_2k.log                     ← 2000-line BGL dataset slice
    │   └── sample_bgl.log                 ← Minimal test file
    │
    ├── dashboard/                         ← Frontend Layer
    │   └── app.py                         ← Streamlit dashboard (412 lines)
    │
    └── tests/                             ← Test suite
        ├── test_engine.py                 ← End-to-end engine test
        └── test_core_modules.py           ← Unit tests for core modules
```

---

## 🔬 Core Modules Deep Dive

### `models/alert.py` — Alert Schema

The `Alert` model includes **BGL topology parsing** built into the Pydantic model:

- Auto-parses BlueGene host coordinates (`R04-M1-N4-I:J18-U11`) into `{rack, midplane, node_card, location}`
- Normalizes severity levels (`fatal/severe/error/failure → critical`, `warn → warning`, etc.)
- Supports ground-truth labels for evaluation

### `models/incident.py` — Incident & Report Schemas

Rich data models with automatic computation:

- **`CorrelationEvidence`**: Per-signal scores explaining *why* alerts are grouped
- **`TimelineEntry`**: Chronological key events with root cause flagging
- **`IncidentReport`**: Multi-section report (executive summary, impact, root cause analysis, blast radius, recommended actions)
- **`Incident`**: Auto-computes `alert_count`, `time_range_start/end`, `report.duration_seconds`
- **`CorrelationResult`**: Top-level container with incidents + metrics + noise alerts

### `core/engine.py` — AlertCorrelationEngine

The orchestrator class that wires the entire pipeline:

```python
engine = AlertCorrelationEngine(config=config)
result = engine.run(alerts)  # → CorrelationResult
```

Also computes **per-cluster correlation evidence** for explainability — average temporal, semantic, and topological scores within each cluster.

### `core/explainability.py` — Cross-Cluster Analysis

Detects when **two separate incidents share a common upstream root cause** by checking topological similarity between root cause alerts. If two incidents originate from the same rack or midplane, they're linked.

### `core/vision_analyzer.py` — Screenshot Analysis

Uses **Gemini Vision** to analyze uploaded screenshots of error terminals/dashboards, extract error information, and correlate findings with existing incidents.

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Auto-generated Swagger docs available at `http://localhost:8000/docs`.

### Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/alerts/correlate` | **Main endpoint.** Send alerts, get incidents back |
| `PUT` | `/api/config/weights` | Update fusion weights (temporal/semantic/topological) |
| `POST` | `/api/weights/optimize` | Run grid search to find optimal weights |
| `POST` | `/api/weights/optimize-fine` | Fine-grained optimization with heatmap data |
| `GET` | `/api/incidents` | List incidents from last correlation |
| `GET` | `/api/incidents/{id}` | Full incident detail with explanation |
| `GET` | `/api/incidents/cross-cluster-links` | Detect shared root causes across clusters |
| `POST` | `/api/analyze/screenshot` | Upload error screenshot for Gemini Vision analysis |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/status` | Full system component status |

### Correlate Alerts — Request/Response Contract

```http
POST /api/alerts/correlate
Content-Type: application/json

[
  {
    "timestamp": "2005-06-11T17:34:02",
    "source": "BlueGeneL-MMCS",
    "severity": "critical",
    "service": "APP",
    "host": "R04-M1-N4-I:J18-U11",
    "message": "ciod: failed to read message header on control stream",
    "tags": ["label:APPRECOVERY", "level:error", "rack:R04"]
  }
]
```

**Response:**

```json
{
  "incidents": [
    {
      "id": "INC-001",
      "alert_count": 47,
      "root_cause": { "severity": "critical", "service": "APP", "host": "R04-M1-N4-I:J18-U11", "message": "..." },
      "summary": "A critical APP failure on R04-M1-N4 triggered a cascade of 47 alerts...",
      "confidence": 0.912,
      "services_affected": ["APP", "KERNEL", "MONITOR"],
      "severity_distribution": { "critical": 12, "warning": 25, "info": 10 },
      "engineer_hours_saved": 1.6,
      "report": {
        "executive_summary": "...",
        "impact_assessment": "...",
        "root_cause_analysis": "...",
        "recommended_actions": ["...", "..."],
        "timeline": [...],
        "blast_radius": { "R04": ["M1-N4", "M1-N3"] },
        "correlation_evidence": { "avg_temporal_score": 0.85, "avg_semantic_score": 0.72, "avg_topological_score": 0.91 }
      }
    }
  ],
  "metrics": {
    "alerts_considered": 450,
    "duplicates_removed": 23,
    "incident_count": 8,
    "noise_alert_count": 12,
    "nmi": 0.784,
    "ari": 0.692,
    "silhouette": 0.423
  },
  "noise_alerts": [...]
}
```

---

## 📊 Dashboard

The Streamlit dashboard (`dashboard/app.py`) provides a full operational interface:

### Features

- **📤 Log Upload:** Upload BGL `.log` files directly
- **📈 KPI Metrics Bar:** Raw alerts, after dedup, incident count, NMI/ARI/Silhouette scores, hours saved
- **⏱️ Alert Timeline:** Stacked bar chart of alerts over time, colored by severity (Plotly)
- **🔀 Side-by-Side View:** Raw alert stream (scrollable table) vs. Correlated incidents (cards)
- **📋 Incident Drill-Down:** Expandable cards with full report (executive summary, impact, root cause, timeline, blast radius, correlation evidence)
- **⚙️ Weight Sliders:** Interactive temporal/semantic/topological weight controls with auto-normalization
- **⚡ Weight Optimizer:** One-click grid search to find optimal weights
- **🔬 Fine-Grained Optimizer:** Exhaustive search with 3D NMI heatmap visualization
- **🔗 Cross-Cluster Links:** Detects shared upstream root causes
- **📸 Screenshot Analysis:** Upload error screenshots for Gemini Vision analysis + incident correlation

---

## 📏 Evaluation & Metrics

We use **real clustering evaluation metrics** from scikit-learn — no "vibe coding":

| Metric | What It Measures | Range | Good Score |
|--------|-----------------|-------|------------|
| **NMI** (Normalized Mutual Information) | Agreement between predicted clusters and ground-truth groups | [0, 1] | > 0.7 |
| **ARI** (Adjusted Rand Index) | Pair-counting agreement adjusted for chance | [-1, 1] | > 0.5 |
| **Silhouette** | How well-defined and separated clusters are | [-1, 1] | > 0.3 |

### Ground-Truth Generation

Since BGL doesn't have pre-labeled incidents, we generate **pseudo ground-truth groups** using a deterministic hash over `(time_bucket, service, host)` — same-service alerts on the same host within a 30-minute window share a group label.

### Weight Optimization

The **optimizer** (`core/optimizer.py`) runs grid search over fusion weights:

1. **Coarse:** 4 pre-defined candidates (fast, ~2 seconds)
2. **Fine-grained:** All valid `(w_t, w_s, w_p)` combinations at 0.1 step (66 candidates, ~30-60 seconds)

Returns best weights + NMI score + 3D heatmap data for visualization.

---

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- (Optional) Google Gemini API key for LLM summaries
- (Optional) Groq API key for backup LLM

### Installation

```bash
cd ALERT/alert_engine

# Create virtual environment
python -m venv .venv
# Windows:
.\.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Configuration

Edit `config.yaml` to add your API keys:

```yaml
gemini_api_key: "YOUR_GEMINI_KEY"  # from aistudio.google.com
groq_api_key: "YOUR_GROQ_KEY"      # from console.groq.com (backup)
```

Or use environment variables:

```bash
set GEMINI_API_KEY=your_key_here
set GROQ_API_KEY=your_key_here
```

### Run the Backend

```bash
cd alert_engine
python main.py
# Server starts at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

### Run the Dashboard

```bash
cd alert_engine
streamlit run dashboard/app.py
# Dashboard opens at http://localhost:8501
```

### Run Tests

```bash
cd alert_engine
pytest tests/ -v
```

---

## ⚙️ Configuration

All configuration lives in `config.yaml`:

```yaml
# API Keys
gemini_api_key: ""            # Google AI Studio key
groq_api_key: ""              # Groq console key (backup)

# Embedding Model
embedding_model: "all-MiniLM-L6-v2"

# Fusion Weights (must sum to 1.0)
fusion_weights:
  temporal: 0.3               # Weight for time-based correlation
  semantic: 0.5               # Weight for text similarity
  topological: 0.2            # Weight for physical location

# HDBSCAN Clustering Parameters
hdbscan:
  min_cluster_size: 3         # Minimum alerts to form an incident
  min_samples: 2              # Core sample density

# Temporal Scoring
temporal_sigma: 300           # Gaussian decay sigma in seconds (5 min)

# Root Cause Heuristic Weights
root_cause_weights:
  time: 0.5                   # Earliest alert
  severity: 0.3               # Highest severity
  centrality: 0.2             # Most common service

# Business Metrics
avg_triage_minutes_per_alert: 2  # For engineer-hours-saved calculation

# Server
host: "0.0.0.0"
port: 8000
```

---

## 📦 Data: BGL Supercomputer Logs

We use the **original Loghub BGL (BlueGene/L) dataset** — real logs from LLNL's 131,072-processor supercomputer.

### BGL Log Format

```
APPRECOVERY 1117838042 2005.06.03 R04-M1-N4-I:J18-U11 2005-06-03-18.34.02.779776 R04-M1-N4-I:J18-U11 APP FATAL ciod: failed to read message header on control stream
```

Fields: `label | epoch | date | node | timestamp | address | component | level | message`

### Parser (`data/bgl_parser.py`)

- Regex-based parser that extracts all 9 fields
- Parses BGL host coordinates into topology: `{rack: "R04", midplane: "M1", node_card: "N4"}`
- Infers ground-truth groups for evaluation
- Handles both alert lines (labeled) and non-alert lines
- Supports file loading with `alert_only` filter and `max_lines` limit

---

## 👥 Team Roles

### 🧠 AI Lead
- Build BGL log parser, topology distance metric, evaluation metrics
- Implement weight optimizer to maximize NMI score
- Build the complete `AlertCorrelationEngine` pipeline
- Tune HDBSCAN parameters, fusion weights, root cause heuristic

### ⚙️ Backend Engineer
- Develop FastAPI routes (10 endpoints)
- Implement auto-download script for BGL dataset
- Set up CORS, error handling, system status
- Integration testing

### 🎨 Frontend Engineer
- Build Streamlit dashboard with side-by-side view
- Implement weight sliders, KPI metrics, timeline chart
- Incident drill-down with full report view
- Screenshot analysis interface

---

## 🎯 Design Decisions & Trade-offs

| Decision | Rationale |
|----------|-----------|
| **Real BGL data over synthetic** | Proves the system works on messy, real-world data. More impressive to judges. |
| **HDBSCAN over K-means** | No need to guess K. Handles noise. Gives confidence scores. Genuinely superior. |
| **Three-signal fusion over single signal** | Core innovation. Time-only grouping is what every team does. We add semantic + physical. |
| **Sentence-transformers over TF-IDF** | Handles paraphrasing ("connection timeout" ≈ "request timed out") that TF-IDF misses. |
| **In-memory over database** | Hackathon scale doesn't need persistence. Python dicts are faster than Redis at <10K items. |
| **Template fallback for LLM** | System works perfectly without any API key. Graceful degradation > hard failure. |
| **Precomputed distance matrix** | HDBSCAN on precomputed is O(n²) memory but gives us full control over the fusion logic. |
| **Hierarchical topology score** | BGL-specific innovation. Uses physical hardware distance, not just tag overlap. |

---

## 📄 License

This project is built for the **Synergy 2026 HPE Hackathon** at Manipal University Jaipur.

---

<p align="center">
  <strong>Built with 🔥 by the ALERT Team</strong><br>
  <em>Synergy 2026 — HPE Hackathon — Problem Statement #10</em>
</p>
