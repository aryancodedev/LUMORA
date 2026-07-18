# LUMORA — System Architecture

> Comprehensive architecture documentation for the LUMORA Alert Correlation Engine.

---

## 1. High-Level System Architecture

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         LUMORA SYSTEM ARCHITECTURE                       │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │  PRESENTATION LAYER                                                 │ │
│  │  React 19 + Vite 8 + TailwindCSS 4 + Framer Motion                │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐             │ │
│  │  │Dashboard │ │ Alerts   │ │Incidents │ │ Analytics │             │ │
│  │  │  Page    │ │  Page    │ │  Page    │ │   Page    │             │ │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └─────┬─────┘             │ │
│  │       │             │            │              │                   │ │
│  │  ┌────▼─────────────▼────────────▼──────────────▼─────┐            │ │
│  │  │         Service Layer (Axios HTTP Clients)          │            │ │
│  │  │  correlation-service │ weight-service │ system-svc  │            │ │
│  │  └─────────────────────┬──────────────────────────────┘            │ │
│  └────────────────────────┼────────────────────────────────────────────┘ │
│                           │ HTTP REST + WebSocket                        │
│  ┌────────────────────────▼────────────────────────────────────────────┐ │
│  │  API LAYER (FastAPI + Uvicorn)                                      │ │
│  │  ┌─────────────────┐ ┌──────────────┐ ┌────────────────┐          │ │
│  │  │   routes.py     │ │ auth_routes  │ │ history_routes │          │ │
│  │  │  10+ endpoints  │ │  JWT auth    │ │  run history   │          │ │
│  │  └────────┬────────┘ └──────────────┘ └────────────────┘          │ │
│  │           │                                                        │ │
│  │  ┌────────▼──────────────────────────────────────────────────┐     │ │
│  │  │              Middleware Stack                              │     │ │
│  │  │  CORS │ Rate Limiting │ Auth (optional) │ Error Handler  │     │ │
│  │  └────────┬──────────────────────────────────────────────────┘     │ │
│  └───────────┼────────────────────────────────────────────────────────┘ │
│              │                                                          │
│  ┌───────────▼────────────────────────────────────────────────────────┐ │
│  │  AI ENGINE LAYER (AlertCorrelationEngine)                          │ │
│  │                                                                    │ │
│  │  ┌────────┐  ┌──────────┐  ┌─────────┐  ┌────────┐  ┌─────────┐ │ │
│  │  │ Dedup  │─▶│ Embedder │─▶│ Scorers │─▶│ Fusion │─▶│Clusterer│ │ │
│  │  └────────┘  └──────────┘  └─────────┘  └────────┘  └────┬────┘ │ │
│  │                                                            │      │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐          │      │ │
│  │  │ Root Cause │◀─┤ Summarizer │◀─┤ Evaluator  │◀─────────┘      │ │
│  │  └────────────┘  └────────────┘  └────────────┘                  │ │
│  │                                                                    │ │
│  │  ┌──────────────┐  ┌───────────────┐  ┌──────────────────┐       │ │
│  │  │  Optimizer   │  │Explainability │  │ Vision Analyzer  │       │ │
│  │  └──────────────┘  └───────────────┘  └──────────────────┘       │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  DATA LAYER                                                        │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐        │ │
│  │  │  BGL Parser  │  │  BGL_2k.log  │  │  SQLite (opt.)   │        │ │
│  │  │  (regex)     │  │  (Loghub)    │  │  lumora.db       │        │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────┘        │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. AI Pipeline — Sequence Diagram

```
User                   Frontend              Backend API           AI Engine              External LLMs
 │                        │                       │                    │                       │
 │  Upload BGL log        │                       │                    │                       │
 │───────────────────────▶│                       │                    │                       │
 │                        │  POST /correlate      │                    │                       │
 │                        │──────────────────────▶│                    │                       │
 │                        │                       │  correlate(alerts) │                       │
 │                        │                       │───────────────────▶│                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 1: Dedup    │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │ SHA-256    │    │                       │
 │                        │                       │   │ fingerprint│    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 2: Embed    │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │MiniLM-L6  │    │                       │
 │                        │                       │   │384-dim     │    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 3: Score    │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │Temporal   │    │                       │
 │                        │                       │   │Semantic   │    │                       │
 │                        │                       │   │Topological│    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 4: Fuse     │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │ w_t·T +   │    │                       │
 │                        │                       │   │ w_s·S +   │    │                       │
 │                        │                       │   │ w_p·P     │    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 5: Cluster  │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │ HDBSCAN   │    │                       │
 │                        │                       │   │precomputed│    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 6: Root     │                       │
 │                        │                       │   ┌───────────┐    │                       │
 │                        │                       │   │ Heuristic │    │                       │
 │                        │                       │   │ Composite │    │                       │
 │                        │                       │   └───────────┘    │                       │
 │                        │                       │                    │                       │
 │                        │                       │   Step 7: LLM      │                       │
 │                        │                       │   ┌───────────┐    │  Gemini Flash         │
 │                        │                       │   │Summarize  │───▶│──────────────────────▶│
 │                        │                       │   │(fallback) │◀───│◀──────────────────────│
 │                        │                       │   └───────────┘    │  (or Groq / Template) │
 │                        │                       │                    │                       │
 │                        │                       │◀───────────────────│                       │
 │                        │  CorrelationResult    │                    │                       │
 │                        │◀──────────────────────│                    │                       │
 │  Display incidents     │                       │                    │                       │
 │◀───────────────────────│                       │                    │                       │
```

---

## 3. Three-Signal Fusion Architecture

```
                    ┌──────────────────────────────────────┐
                    │         RAW ALERT PAIRS (i, j)       │
                    └─────────┬────────┬────────┬──────────┘
                              │        │        │
                    ┌─────────▼──┐ ┌───▼────┐ ┌─▼──────────┐
                    │  TEMPORAL   │ │SEMANTIC│ │TOPOLOGICAL │
                    │  SCORER    │ │ SCORER │ │  SCORER    │
                    │            │ │        │ │            │
                    │ Gaussian   │ │Cosine  │ │Hierarchical│
                    │ decay:     │ │sim:    │ │BGL dist:   │
                    │ e^(-Δt²/  │ │dot(e₁, │ │R→M→N      │
                    │   2σ²)    │ │    e₂) │ │levels      │
                    └─────┬──────┘ └───┬────┘ └──┬─────────┘
                          │            │         │
                          │    w_t     │  w_s    │  w_p
                          │            │         │
                    ┌─────▼────────────▼─────────▼─────────┐
                    │         FUSION MODULE                  │
                    │                                       │
                    │  sim(i,j) = w_t·T + w_s·S + w_p·P   │
                    │  dist(i,j) = 1.0 - sim(i,j)          │
                    │                                       │
                    │  Default: w_t=0.3, w_s=0.5, w_p=0.2  │
                    └───────────────┬───────────────────────┘
                                    │
                              n × n distance matrix
                                    │
                    ┌───────────────▼───────────────────────┐
                    │            HDBSCAN                     │
                    │     metric = 'precomputed'            │
                    │     min_cluster_size = 5              │
                    │     min_samples = 3                   │
                    └───────────────┬───────────────────────┘
                                    │
                         cluster labels + probabilities
```

---

## 4. LLM Fallback Chain

```
                    ┌──────────────────────────────┐
                    │     INCIDENT DATA PAYLOAD    │
                    │  (alerts, root cause, stats) │
                    └──────────────┬───────────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │     TIER 1: GEMINI FLASH     │
                    │  Google Cloud API            │
                    │  Structured JSON output      │
                    │  ~1500 req/day free           │
                    └──────────┬──────┬────────────┘
                               │      │
                          Success   Failure/Timeout
                               │      │
                    ┌──────────▼──┐   │
                    │  STRUCTURED  │   │
                    │   REPORT    │   │
                    └─────────────┘   │
                                      │
                    ┌─────────────────▼────────────┐
                    │    TIER 2: GROQ LLAMA 3.3    │
                    │  Groq Cloud API              │
                    │  Fastest inference            │
                    │  30 RPM free                  │
                    └──────────┬──────┬────────────┘
                               │      │
                          Success   Failure/Timeout
                               │      │
                    ┌──────────▼──┐   │
                    │  STRUCTURED  │   │
                    │   REPORT    │   │
                    └─────────────┘   │
                                      │
                    ┌─────────────────▼────────────┐
                    │   TIER 3: TEMPLATE ENGINE    │
                    │  Deterministic, local         │
                    │  No API needed               │
                    │  Always works, even offline    │
                    └──────────────┬───────────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │       TEMPLATE REPORT        │
                    │  (deterministic, guaranteed)  │
                    └──────────────────────────────┘
```

---

## 5. Frontend Component Architecture

```
                              ┌──────────┐
                              │  App.tsx  │
                              │ (Router)  │
                              └─────┬─────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
              ┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
              │ AuthContext│  │  AppLayout │  │  Routes   │
              └───────────┘  │ (Sidebar + │  │  Config   │
                              │  TopBar)   │  └───────────┘
                              └─────┬──────┘
                                    │
          ┌────────────┬────────────┼────────────┬────────────┐
          │            │            │            │            │
    ┌─────▼─────┐ ┌───▼───┐ ┌─────▼─────┐ ┌───▼───┐ ┌─────▼──────┐
    │ Dashboard │ │Alerts │ │ Incidents │ │Weight │ │ Screenshot │
    │   Page    │ │ Page  │ │   Page    │ │ Optim │ │  Analysis  │
    └─────┬─────┘ └───┬───┘ └─────┬─────┘ └───┬───┘ └─────┬──────┘
          │           │           │            │            │
    ┌─────▼─────┐ ┌───▼───┐ ┌────▼────┐ ┌────▼────┐ ┌────▼────┐
    │ KPI Grid  │ │ Alert │ │Incident │ │ Weight  │ │ Upload  │
    │ Timeline  │ │ Table │ │  Cards  │ │Controls │ │ + AI    │
    │ Status    │ │Upload │ │ Detail  │ │         │ │Analysis │
    │ Recent    │ │Filter │ │Evidence │ │         │ │         │
    └───────────┘ └───────┘ └─────────┘ └─────────┘ └─────────┘
```

---

## 6. Data Flow — BGL Log Processing

```
    ┌─────────────────┐
    │  BGL_2k.log     │    Raw BGL supercomputer log file
    │  (2000 lines)   │    Format: timestamp node date ... message
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │   BGL Parser    │    Regex extraction of 9 fields
    │  bgl_parser.py  │    Timestamp, node, date, facility,
    │                 │    level, component, content, message
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │   Alert Model   │    Pydantic validation + BGL topology parsing
    │   alert.py      │    Auto-extracts R##-M##-N## coordinates
    │                 │    Severity normalization (FATAL→critical)
    └────────┬────────┘
             │
         List[Alert]
             │
    ┌────────▼────────┐
    │  Correlation     │    7-step AI pipeline
    │    Engine        │    → CorrelationResult
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │  CorrelationResult│
    │  • incidents[]   │    Structured output with
    │  • metrics{}     │    incidents, root causes,
    │  • summary       │    evaluation metrics
    └──────────────────┘
```

---

## 7. BGL Topology Distance Model

```
    BlueGene/L Physical Hierarchy:

    ┌──────────────────────────────────────────────────────────┐
    │                    SYSTEM (131,072 CPUs)                  │
    │                                                          │
    │  ┌────────────────────┐    ┌────────────────────┐       │
    │  │     RACK (R##)     │    │     RACK (R##)     │       │
    │  │                    │    │                    │       │
    │  │  ┌──────────────┐  │    │  ┌──────────────┐  │       │
    │  │  │ MIDPLANE     │  │    │  │ MIDPLANE     │  │       │
    │  │  │  (M0/M1)     │  │    │  │  (M0/M1)     │  │       │
    │  │  │              │  │    │  │              │  │       │
    │  │  │ ┌──┐ ┌──┐   │  │    │  │ ┌──┐ ┌──┐   │  │       │
    │  │  │ │N0│ │N1│...│  │    │  │ │N0│ │N1│...│  │       │
    │  │  │ └──┘ └──┘   │  │    │  │ └──┘ └──┘   │  │       │
    │  │  │  NODE CARDS  │  │    │  │  NODE CARDS  │  │       │
    │  │  └──────────────┘  │    │  └──────────────┘  │       │
    │  └────────────────────┘    └────────────────────┘       │
    └──────────────────────────────────────────────────────────┘

    Topological Distance Scoring:
    ┌─────────────────────────────────┬───────────┐
    │ Relationship                    │ Score     │
    ├─────────────────────────────────┼───────────┤
    │ Same node card                  │ 1.0       │
    │ Same midplane, different NC     │ 0.7       │
    │ Same rack, different midplane   │ 0.4       │
    │ Different rack                  │ 0.0       │
    │ No coordinates (fallback)       │ Jaccard   │
    └─────────────────────────────────┴───────────┘
```

---

## 8. Root Cause Identification

```
    For each cluster of correlated alerts:

    ┌──────────────────────────────────────────────────┐
    │              COMPOSITE HEURISTIC                  │
    │                                                  │
    │  root_score(i) = 0.5 × time_rank(i)             │
    │                + 0.3 × severity(i)               │
    │                + 0.2 × centrality(i)             │
    │                                                  │
    │  time_rank:   earliest alert → highest score     │
    │  severity:    critical=1.0, warning=0.6, info=0.2│
    │  centrality:  most common service → highest      │
    │                                                  │
    │  The alert with max(root_score) is the root cause│
    └──────────────────────────────────────────────────┘
```

---

## 9. API Endpoint Map

```
    ┌─────────────────────────────────────────────────────────┐
    │                    FASTAPI ROUTES                        │
    │                                                         │
    │  POST /api/alerts/correlate         ← Main pipeline     │
    │  PUT  /api/config/weights           ← Update weights    │
    │  POST /api/weights/optimize         ← Grid search       │
    │  POST /api/weights/optimize-fine    ← Fine-grained      │
    │  GET  /api/incidents                ← List incidents     │
    │  GET  /api/incidents/{id}           ← Incident detail   │
    │  GET  /api/incidents/cross-cluster  ← Cross-cluster     │
    │  POST /api/analyze/screenshot       ← Vision analysis   │
    │  GET  /api/health                   ← Health check      │
    │  GET  /api/status                   ← Component status  │
    └─────────────────────────────────────────────────────────┘
```

---

## 10. Evaluation Pipeline

```
    ┌──────────────────┐
    │ Cluster Labels   │    From HDBSCAN output
    │ (predicted)      │
    └────────┬─────────┘
             │
    ┌────────▼─────────┐    ┌──────────────────┐
    │   NMI + ARI      │◀───│ Pseudo Ground    │
    │  (supervised)     │    │ Truth Labels     │
    └────────┬─────────┘    │ (hash-based:     │
             │               │  30min + service │
    ┌────────▼─────────┐    │  + host)         │
    │  Silhouette      │    └──────────────────┘
    │  (unsupervised)  │
    │  Uses distance   │
    │  matrix only     │
    └────────┬─────────┘
             │
    ┌────────▼─────────┐
    │  Metrics Result  │    NMI: [0, 1] — 1 = perfect
    │  {nmi, ari,      │    ARI: [-1, 1] — >0.5 good
    │   silhouette}    │    Silhouette: [-1, 1] — >0.3 OK
    └──────────────────┘
```

---

## 11. Deployment Architecture

```
    ┌─────────────────────────────────────────────────────────┐
    │                  DEPLOYMENT OPTIONS                      │
    │                                                         │
    │  Option A: Development (Recommended for Demo)           │
    │  ┌─────────────┐    ┌──────────────┐                   │
    │  │ python      │    │ npm run dev  │                   │
    │  │ main.py     │    │ (Vite HMR)   │                   │
    │  │ :8000       │    │ :5173        │                   │
    │  └─────────────┘    └──────────────┘                   │
    │                                                         │
    │  Option B: Production (Single Process)                  │
    │  ┌─────────────────────────────────────┐               │
    │  │ python main.py                      │               │
    │  │ FastAPI serves built React static   │               │
    │  │ files from frontend/dist/           │               │
    │  │ :8000                               │               │
    │  └─────────────────────────────────────┘               │
    │                                                         │
    │  Option C: Docker Compose                               │
    │  ┌─────────────────────────────────────┐               │
    │  │ docker compose up                   │               │
    │  │ ┌──────────┐  ┌──────────┐         │               │
    │  │ │ api      │  │ frontend │         │               │
    │  │ │ :8000    │  │ :5173    │         │               │
    │  │ └──────────┘  └──────────┘         │               │
    │  └─────────────────────────────────────┘               │
    └─────────────────────────────────────────────────────────┘
```

---

> **Architecture documented:** July 2026
> **Source:** LUMORA Engineering Design Package
