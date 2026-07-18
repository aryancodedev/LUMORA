<p align="center">
  <h1 align="center">🚨 LUMORA — Intelligent Alert Correlation Engine</h1>
  <p align="center">
    <strong>Synergy 2026 HPE Hackathon — Problem Statement #10</strong><br>
    <em>Transforming thousands of raw supercomputer alerts into actionable incidents using multi-signal AI fusion</em>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-blue?style=flat-square&logo=python" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi" alt="FastAPI">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite" alt="Vite 8">
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=flat-square&logo=tailwindcss" alt="TailwindCSS 4">
  <img src="https://img.shields.io/badge/AI-HDBSCAN%20%2B%20Transformers%20%2B%20Gemini-FF6F00?style=flat-square" alt="AI Stack">
  <img src="https://img.shields.io/badge/Data-Loghub%20BGL%20Dataset-green?style=flat-square" alt="BGL Dataset">
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License">
</p>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [The Problem](#-the-problem)
- [Motivation](#-motivation)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [Architecture Overview](#-architecture-overview)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Running the System](#-running-the-system)
- [Configuration](#-configuration)
- [AI Components Deep Dive](#-ai-components-deep-dive)
- [Evaluation & Metrics](#-evaluation--metrics)
- [Future Work](#-future-work)

---

## 🔍 Overview

**LUMORA** is an AI-powered alert correlation and deduplication engine built for the Synergy 2026 HPE Hackathon. It ingests real BlueGene/L (BGL) supercomputer log data and compresses thousands of raw alerts into a handful of actionable incidents using a novel **three-signal fusion pipeline** — temporal proximity, semantic similarity, and physical topology awareness.

> *"An engineer at LLNL's BlueGene/L facility faces 1,000+ alerts during a single hardware cascade. Manually triaging each takes ~2 minutes. LUMORA compresses that to ~12 incidents in under 15 seconds."*

---

## 🔥 The Problem

**Alert fatigue is the #1 pain point in infrastructure operations.**

Supercomputers and massive parallel infrastructures generate **millions of log lines**. When a hardware failure occurs:

- A node card fails in a rack (e.g., `R04-M1-N4`)
- This physical failure triggers a **cascade of downstream alerts** across components (`APP`, `KERNEL`, `MONITOR`)
- The operator is **flooded with thousands of raw log lines** and must manually trace which rack, midplane, or node card triggered the cascade

Current tools lack the ability to correlate alerts across **time**, **meaning**, and **physical location** simultaneously.

---

## 💡 Motivation

| Current Approach | Limitation |
|------------------|-----------|
| Time-window grouping (alerts within 5 min) | Misses semantically related alerts outside the window |
| TF-IDF keyword matching | Can't handle paraphrased or context-dependent alerts |
| Manual triage | Doesn't scale beyond dozens of alerts |
| Rule-based correlation | Requires constant rule maintenance; can't adapt to new failure modes |

We designed LUMORA to fuse **three independent signals** into a unified correlation framework that adapts to the data rather than relying on static rules.

---

## 💡 Our Solution

LUMORA is a **7-step AI pipeline** that transforms raw alerts into structured incidents:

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

| Feature | Traditional Approach | LUMORA |
|---------|---------------------|--------|
| **Grouping** | Time-window (alerts within 5 min) | Multi-signal fusion (temporal + semantic + topological) |
| **Clustering** | K-means (requires K) | HDBSCAN (automatic K, handles noise) |
| **Text Understanding** | TF-IDF keyword matching | Sentence-transformer embeddings (handles paraphrasing) |
| **Root Cause** | Manual or rule-based | Composite heuristic (time + severity + centrality) |
| **Summarization** | Template strings | LLM-generated with structured fallback |
| **Topology** | Ignored | BlueGene Rack→Midplane→NodeCard distance |
| **Evaluation** | None / "it looks right" | NMI, ARI, Silhouette — real metrics |

---

## ✨ Key Features

- **Three-Signal Fusion** — Temporal, semantic, and topological scoring combined via configurable weights
- **Density-Based Clustering** — HDBSCAN with automatic cluster discovery and noise handling
- **3-Tier LLM Fallback** — Gemini Flash → Groq Llama 3.3 → Template engine (always works, even offline)
- **Interactive Weight Tuning** — Adjust fusion weights via sliders and see clustering results change
- **Weight Optimizer** — Grid search and fine-grained optimization with NMI heatmap visualization
- **Root Cause Detection** — Composite heuristic identifies the most likely trigger alert per incident
- **Cross-Cluster Explainability** — Discover shared root causes across incidents
- **Screenshot Analysis** — Upload error screenshots for AI-powered analysis via Gemini Vision
- **Real-Time Pipeline Streaming** — WebSocket-based pipeline progress visualization
- **Modern React Dashboard** — Professional UI with Framer Motion animations, dark mode, and Recharts visualizations

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND LAYER (React 19 + Vite 8 + TailwindCSS 4)            │
│  • Upload BGL logs                                              │
│  • Side-by-side: Raw alerts vs. Correlated incidents            │
│  • Interactive weight sliders (temporal / semantic / topological)│
│  • Timeline chart, severity distribution, blast radius map      │
│  • Screenshot analysis via Gemini Vision                        │
│  Calls backend via HTTP REST + WebSocket                        │
├─────────────────────────────────────────────────────────────────┤
│  BACKEND LAYER (FastAPI + Uvicorn)                              │
│  • POST /api/alerts/correlate                                   │
│  • PUT  /api/config/weights                                     │
│  • POST /api/weights/optimize[-fine]                            │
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

For detailed architecture diagrams, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 🛠️ Technology Stack

| Layer | Technology | Why This Choice |
|-------|-----------|-----------------|
| **Frontend** | React 19 + Vite 8 + TailwindCSS 4 | Modern SPA with blazing-fast HMR, utility-first styling |
| **Animations** | Framer Motion | Smooth micro-animations and page transitions |
| **Charts** | Recharts | React-native charting, composable API |
| **Backend API** | FastAPI + Uvicorn | Async, auto-docs (Swagger), Pydantic validation |
| **Embeddings** | `sentence-transformers` / `all-MiniLM-L6-v2` | Runs locally, no API cost, 384-dim vectors |
| **Clustering** | `sklearn.cluster.HDBSCAN` | No K parameter, handles noise, confidence scores |
| **LLM (primary)** | Google Gemini Flash | Most generous free tier (~1500 req/day), structured output |
| **LLM (backup)** | Groq Llama 3.3 70B | Fastest inference, 30 RPM free |
| **Data models** | Pydantic v2 | Validation, serialization, auto-generated schemas |
| **Auth** | Supabase (optional) | JWT auth, disabled by default for demo |
| **Data source** | Loghub BGL Dataset | Real LLNL supercomputer logs, 131K-processor system |

### What We Deliberately Don't Use

| Excluded | Reason |
|----------|--------|
| FAISS | Slower than numpy for <10K items (index build overhead) |
| Redis | Python `dict` sufficient at this scale |
| LangChain | Not a RAG problem — direct API calls are simpler |
| MinHash LSH | Embedding cosine already handles fuzzy dedup |

---

## 📁 Project Structure

```
LUMORA/
├── alert_engine/                # Backend — Python FastAPI application
│   ├── main.py                  # FastAPI entry point with startup hooks
│   ├── config.yaml              # System configuration
│   ├── requirements.txt         # Python dependencies
│   ├── Dockerfile               # Container image definition
│   ├── docker-compose.yml       # Multi-service orchestration
│   ├── api/                     # REST API routes
│   │   ├── routes.py            # Core 10+ endpoints
│   │   ├── auth_routes.py       # Authentication endpoints
│   │   ├── history_routes.py    # Correlation history
│   │   └── user_routes.py       # User management
│   ├── core/                    # AI correlation engine
│   │   ├── engine.py            # AlertCorrelationEngine orchestrator
│   │   ├── dedup.py             # SHA-256 deduplication
│   │   ├── embedder.py          # Sentence-transformer embedding
│   │   ├── scorers.py           # 3-signal scoring (temporal, semantic, topological)
│   │   ├── fusion.py            # Weighted matrix fusion
│   │   ├── clusterer.py         # HDBSCAN clustering
│   │   ├── root_cause.py        # Root cause heuristic
│   │   ├── summarizer.py        # 3-tier LLM fallback summarization
│   │   ├── evaluator.py         # NMI, ARI, Silhouette metrics
│   │   ├── optimizer.py         # Weight grid search optimizer
│   │   ├── explainability.py    # Cross-cluster explainability
│   │   └── vision_analyzer.py   # Gemini Vision screenshot analysis
│   ├── models/                  # Pydantic data models
│   ├── data/                    # BGL dataset and parser
│   │   ├── bgl_parser.py        # BGL log regex parser
│   │   ├── downloader.py        # Auto-download BGL from Loghub
│   │   ├── BGL_2k.log           # 2000-line BGL dataset slice
│   │   └── sample_bgl.log       # Small test sample
│   ├── auth/                    # Supabase authentication (optional)
│   ├── middleware/               # Rate limiting, CORS
│   ├── services/                # Business logic services
│   ├── ws/                      # WebSocket pipeline streaming
│   ├── dashboard/               # Legacy Streamlit dashboard (superseded by React)
│   └── tests/                   # pytest test suite
├── frontend/                    # Frontend — React SPA
│   ├── package.json             # Node dependencies
│   ├── vite.config.ts           # Vite configuration
│   ├── index.html               # Entry HTML
│   └── src/
│       ├── App.tsx              # Root component with routing
│       ├── main.tsx             # React DOM entry point
│       ├── index.css            # TailwindCSS + global styles
│       ├── components/          # UI components
│       │   ├── alerts/          # Alert table, filters, upload
│       │   ├── analytics/       # Cost savings, metrics, noise analysis
│       │   ├── auth/            # Login, signup, protected route
│       │   ├── correlation/     # Pipeline visualizer, split view, weight controls
│       │   ├── dashboard/       # KPI cards, timeline, system status
│       │   ├── incidents/       # Incident cards, detail, blast radius, evidence
│       │   ├── layout/          # Sidebar, top bar, app layout
│       │   └── shared/          # Animated counter, empty state, severity badge
│       ├── pages/               # Route pages
│       ├── services/            # API service clients
│       ├── hooks/               # Custom React hooks
│       ├── types/               # TypeScript type definitions
│       ├── animations/          # Framer Motion animation configs
│       ├── config/              # Constants, routes, navigation
│       ├── contexts/            # React context providers
│       └── mock/                # Mock data for development
├── docs/                        # Documentation
│   ├── ARCHITECTURE.md          # System architecture diagrams
│   ├── ENGINEERING_REPORT.md    # Engineering phase report & roadmap
│   ├── AUDIT_REPORT.md          # Final audit & revision recommendations
│   └── PRESENTATION_CONTENT.md  # Presentation deck content
├── .gitignore
├── LICENSE                      # MIT License
└── README.md                    # This file
```

---

## 🚀 Installation

### Prerequisites

- **Python 3.10+** — Backend runtime
- **Node.js 18+** — Frontend build toolchain
- **Git** — Version control

### 1. Clone the Repository

```bash
git clone https://github.com/aryancodedev/LUMORA.git
cd LUMORA
```

### 2. Backend Setup

```bash
cd alert_engine
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Environment Configuration

```bash
# Copy the example env file
cp alert_engine/.env.example alert_engine/.env

# Edit with your API keys (optional — system works without them via template fallback)
# GEMINI_API_KEY=your_key_here
# GROQ_API_KEY=your_key_here
```

---

## ▶️ Running the System

### Production Mode (Single Process)

The FastAPI backend serves the built React frontend as static files:

```bash
cd alert_engine
python main.py
```

Open **http://localhost:8000** in your browser.

### Development Mode (Two Terminals)

**Terminal 1 — Backend:**
```bash
cd alert_engine
python main.py
# API available at http://localhost:8000
# Swagger docs at http://localhost:8000/docs
```

**Terminal 2 — Frontend (with HMR):**
```bash
cd frontend
npm run dev
# Frontend available at http://localhost:5173
```

---

## ⚙️ Configuration

### `alert_engine/config.yaml`

```yaml
weights:
  temporal: 0.3
  semantic: 0.5
  topological: 0.2

clustering:
  min_cluster_size: 5
  min_samples: 3

temporal:
  sigma_minutes: 10.0

embedding:
  model: "all-MiniLM-L6-v2"
  batch_size: 64
```

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | No | — | Google Gemini Flash API key |
| `GROQ_API_KEY` | No | — | Groq API key (backup LLM) |
| `AUTH_ENABLED` | No | `false` | Enable Supabase JWT auth |
| `SUPABASE_URL` | No | — | Supabase project URL |
| `SUPABASE_KEY` | No | — | Supabase anon key |

> **Note:** The system works fully without any API keys — the template fallback engine generates deterministic reports.

---

## 🧠 AI Components Deep Dive

### Deduplication (`core/dedup.py`)

- **Method:** SHA-256 hash on normalized fingerprint (message + service + host + source + timestamp)
- **Normalization:** Lowercase, IPs/timestamps/UUIDs/numbers replaced with tokens
- **Complexity:** O(n) — zero false positives

### Embedding (`core/embedder.py`)

- **Model:** `all-MiniLM-L6-v2` (sentence-transformers, 384 dimensions)
- **Performance:** ~100-200 texts/sec on CPU, batch size 64
- **Normalization:** L2-normalized (cosine similarity = dot product)
- **Fallback:** Token-frequency hash vectors when model unavailable

### Three-Signal Scoring (`core/scorers.py`)

| Signal | Formula | Intuition |
|--------|---------|-----------|
| **Temporal** | `exp(-Δt² / 2σ²)` Gaussian decay | Alerts close in time → likely related |
| **Semantic** | `dot(emb₁, emb₂)` cosine similarity | Similar text → similar problem |
| **Topological** | Hierarchical BGL distance | Same physical location → same failure |

**Topological scoring** uses BlueGene's naming convention (`Rxx-Mxx-Nxx`):
- Same node card → 1.0
- Same midplane, different node card → 0.7
- Same rack, different midplane → 0.4
- Different rack → 0.0

### Fusion (`core/fusion.py`)

```
similarity[i,j] = w_t · temporal[i,j] + w_s · semantic[i,j] + w_p · topological[i,j]
distance[i,j]   = 1.0 - similarity[i,j]
```

### Clustering (`core/clusterer.py`)

- **Algorithm:** `sklearn.cluster.HDBSCAN` with `metric='precomputed'`
- **Key advantage:** No need to specify K. Handles noise points.
- **Fallback:** Connected-component clustering with distance threshold

### Root Cause Identification (`core/root_cause.py`)

```
root_score(i) = 0.5 · time_rank(i) + 0.3 · severity(i) + 0.2 · centrality(i)
```

### LLM Summarization (`core/summarizer.py`)

Three-tier fallback chain guaranteeing the system **always** produces reports:

1. **Gemini Flash** (primary) — structured JSON with executive summary, root cause, recommendations
2. **Groq Llama 3.3 70B** (backup) — same structured output, fastest inference
3. **Template engine** (guaranteed) — deterministic, no API needed, works offline

---

## 📊 Evaluation & Metrics

| Metric | Description | Usage |
|--------|-------------|-------|
| **NMI** (Normalized Mutual Information) | Measures clustering agreement with ground truth | Higher = better match |
| **ARI** (Adjusted Rand Index) | Chance-adjusted clustering similarity | >0.5 = good |
| **Silhouette Score** | Measures cluster cohesion vs. separation (no ground truth needed) | >0.3 = meaningful clusters |

The system computes all three metrics automatically after each correlation run and displays them on the dashboard.

---

## 🔮 Future Work

- **FAISS Integration** — Replace brute-force cosine for 10K+ alert scalability
- **Live Weight Tuning** — Cache distance matrices for instant re-clustering on weight change
- **Comparative Run View** — Side-by-side comparison of different weight configurations
- **Error Injection Demo** — Simulate LLM failures to demonstrate the resilience of the fallback chain
- **Cost-of-Noise Calculator** — Quantify engineer hours and dollars saved per correlation run
- **CI/CD Pipeline** — GitHub Actions for automated testing on push
- **Kubernetes Deployment** — Production-grade container orchestration

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  <strong>Built with ❤️ for Synergy 2026 HPE Hackathon</strong>
</p>
