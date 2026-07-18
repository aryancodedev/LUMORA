# LUMORA — Presentation Content

> Synergy 2026 HPE Hackathon — Problem Statement #10
> **Intelligent Alert Correlation & Deduplication Engine**

---

## Slide 1: Title

### 🚨 LUMORA
**Intelligent Alert Correlation Engine**

*Transforming thousands of raw supercomputer alerts into actionable incidents using multi-signal AI fusion*

**Synergy 2026 HPE Hackathon — Problem Statement #10**

---

## Slide 2: The Problem

### Alert Fatigue is Killing Operations

- Supercomputers generate **millions of log lines** during failures
- A single hardware cascade produces **1,000+ raw alerts**
- Operators must **manually triage** each alert — ~2 minutes each
- Result: **33+ hours** to process one cascade event
- Current tools group by time window only — **missing semantic and physical relationships**

> *"During a single rack failure on LLNL's BlueGene/L, operators received 1,847 alerts across 4 components in 12 minutes. All were symptoms of one bad node card."*

---

## Slide 3: Motivation — Why This Matters

### The Cost of Alert Noise

| Metric | Current State | With LUMORA |
|--------|--------------|-------------|
| Alerts per cascade | 1,000+ | ~12 incidents |
| Triage time | 33+ hours | 15 seconds |
| Root cause identification | Manual investigation | Automatic |
| Cross-component correlation | None | Three-signal fusion |

**Every minute of downtime on a supercomputer costs thousands of dollars.**

---

## Slide 4: Our Solution — Three-Signal Fusion

### How LUMORA Correlates Alerts

We don't just group by time. We fuse **three independent signals**:

1. **Temporal Proximity** — Gaussian decay: alerts close in time are likely related
2. **Semantic Similarity** — Sentence-transformer embeddings: similar text = similar problem
3. **Physical Topology** — BlueGene R→M→N hierarchy: same location = same failure

```
similarity(i,j) = w_t · temporal + w_s · semantic + w_p · topological
```

**No other tool uses physical hardware coordinates for alert correlation.**

---

## Slide 5: The 7-Step Pipeline

### From Raw Logs to Actionable Incidents

```
Raw BGL Logs (1000+)
    │
    ▼
1. Deduplication ─── SHA-256 fingerprint, O(n)
    │
    ▼
2. Embedding ─────── all-MiniLM-L6-v2, 384 dimensions
    │
    ▼
3. Scoring ───────── Temporal + Semantic + Topological
    │
    ▼
4. Fusion ────────── Weighted distance matrix
    │
    ▼
5. Clustering ────── HDBSCAN (automatic K, noise handling)
    │
    ▼
6. Root Cause ────── Composite heuristic (time + severity + centrality)
    │
    ▼
7. Summarization ─── Gemini Flash → Groq → Template (3-tier fallback)
    │
    ▼
~12 Incidents with root causes and reports
```

---

## Slide 6: Architecture

### Clean Three-Layer Design

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 + Vite 8 + TailwindCSS 4 | Interactive dashboard |
| **Backend** | FastAPI + Uvicorn | REST API + WebSocket |
| **AI Engine** | 12 Python modules | Correlation pipeline |

**Key design principle:** Frontend never touches AI. Backend never touches embeddings. Clean separation of concerns.

---

## Slide 7: Technical Innovation

### What Makes LUMORA Different

| Innovation | Description |
|-----------|-------------|
| **BGL Topology Scoring** | Uses physical rack→midplane→node card coordinates from BlueGene naming convention |
| **Three-Signal Fusion** | Configurable weighted combination — no other tool does this |
| **HDBSCAN Clustering** | No need to specify K. Automatically discovers cluster count and handles noise |
| **3-Tier LLM Fallback** | Gemini → Groq → Template. System **always** produces reports, even offline |
| **Configurable Weights** | Users can tune temporal/semantic/topological balance for different failure modes |

---

## Slide 8: AI Components

### 12 Core Modules

| Module | Purpose | Lines |
|--------|---------|-------|
| `dedup.py` | SHA-256 fingerprint deduplication | 41 |
| `embedder.py` | Sentence-transformer batch encoding | 36 |
| `scorers.py` | Three-signal scoring functions | 52 |
| `fusion.py` | Weighted matrix fusion | 66 |
| `clusterer.py` | HDBSCAN + connected-component fallback | 62 |
| `root_cause.py` | Composite root cause heuristic | 49 |
| `summarizer.py` | 3-tier LLM fallback chain | 292 |
| `evaluator.py` | NMI, ARI, Silhouette metrics | 147 |
| `optimizer.py` | Grid search weight optimization | 125 |
| `explainability.py` | Cross-cluster link detection | 84 |
| `vision_analyzer.py` | Gemini Vision screenshot analysis | 121 |
| `engine.py` | Full pipeline orchestrator | 198 |

---

## Slide 9: Evaluation & Metrics

### We Don't Guess — We Measure

| Metric | What It Measures | Target |
|--------|-----------------|--------|
| **NMI** | Agreement with ground truth labels | > 0.7 |
| **ARI** | Chance-adjusted clustering quality | > 0.5 |
| **Silhouette** | Cluster cohesion vs. separation (no GT needed) | > 0.3 |

- **Weight Optimizer** — Automated grid search finds best weight configuration
- **Fine-Grained Optimizer** — 3D NMI heatmap for parameter landscape visualization
- All metrics computed automatically after each correlation run

---

## Slide 10: Resilience — The Fallback Chain

### The System Always Works

```
  Gemini Flash API ───► Structured JSON report
       │
       ▼ (if fails)
  Groq Llama 3.3 ──────► Same structured output
       │
       ▼ (if fails)
  Template Engine ──────► Deterministic report (no API needed)
```

- **WiFi down?** Template fallback works offline
- **API rate limited?** Automatic cascade to next tier
- **All LLMs unavailable?** Templates still produce complete reports

**This is not a GPT wrapper. The AI runs locally.**

---

## Slide 11: Technology Stack

### Deliberately Chosen, Not Over-Engineered

| Used | Why |
|------|-----|
| sentence-transformers | Local embeddings, no API cost |
| HDBSCAN | Automatic K, handles noise |
| Gemini Flash | Most generous free tier |
| Pydantic v2 | Type-safe data models |
| React 19 + Vite 8 | Modern, fast SPA framework |

| **NOT** Used | Why Not |
|-------------|---------|
| FAISS | Numpy beats FAISS for <10K items |
| LangChain | Not a RAG problem |
| Redis | Python dict is sufficient |
| MinHash LSH | Embedding cosine handles fuzzy dedup |

---

## Slide 12: Demo Script

### Live Demonstration (4 minutes)

**Act 1 — The Raw Storm** (45s)
> Upload BGL log → show 1000+ scrolling alerts

**Act 2 — Correlation** (60s)
> Click Correlate → side-by-side: raw alerts vs. ~12 incidents

**Act 3 — Proving Accuracy** (60s)
> Show NMI/ARI/Silhouette → adjust weights → watch metrics change → run optimizer

**Act 4 — Root Cause & Report** (45s)
> Expand incident → show root cause, timeline, blast radius, LLM summary

**Act 5 — Resilience** (30s)
> "Even without LLM APIs, the system works — local AI, not a GPT wrapper"

---

## Slide 13: Future Work

### Roadmap Beyond the Hackathon

- **FAISS Integration** — Scale to 100K+ alerts
- **Live Weight Tuning** — Cached distance matrix for instant re-clustering
- **Kubernetes Deployment** — Production-grade container orchestration
- **Multi-Format Support** — Pluggable parser for Syslog, CloudWatch, etc.
- **CI/CD Pipeline** — Automated testing on every push

---

## Slide 14: Thank You

### LUMORA — Intelligent Alert Correlation Engine

**Turning noise into signal. Turning alerts into incidents. Turning chaos into clarity.**

Built with ❤️ for Synergy 2026 HPE Hackathon

---

> **Presentation content prepared:** July 2026
> **Target duration:** 4 minutes presentation + Q&A
