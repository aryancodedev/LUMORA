# 🚨 ALERT Engine — Engineering Phase Report & Deployment Roadmap

> **Project:** Alert Correlation & Deduplication Engine  
> **Hackathon:** Synergy 2026 HPE Hackathon — Problem #10  
> **Report Date:** 13 July 2026  
> **Status:** Active Development — Day 0 Complete

---

## 📋 Executive Summary

The ALERT Engine is an AI-powered alert correlation system built for the Synergy 2026 HPE Hackathon. It takes 1000+ raw BlueGene/L supercomputer alerts and compresses them into ~12 actionable incidents using a multi-signal fusion pipeline (temporal + semantic + topological scoring, HDBSCAN clustering, LLM summarization).

**Current state:** The core AI pipeline, backend API, and frontend dashboard are implemented. The system is functional but requires optimization tuning, integration hardening, and demo polish before it is deployable and demo-ready.

---

## 🗺️ Project Phases Overview

```mermaid
gantt
    title ALERT Engine Development Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Foundation
    Environment Setup & Skeleton    :done, p1a, 2026-07-13, 1d
    Data Models (Alert/Incident)     :done, p1b, 2026-07-13, 1d
    BGL Parser                       :done, p1c, 2026-07-13, 1d
    section Phase 2: AI Core
    Deduplication Module            :done, p2a, 2026-07-13, 1d
    Embedder Module                 :done, p2b, 2026-07-13, 1d
    Three-Signal Scorers            :done, p2c, 2026-07-13, 1d
    Fusion Matrix Builder           :done, p2d, 2026-07-13, 1d
    HDBSCAN Clusterer               :done, p2e, 2026-07-13, 1d
    Root Cause Heuristic            :done, p2f, 2026-07-13, 1d
    CorrelationEngine Orchestrator  :done, p2g, 2026-07-13, 1d
    section Phase 3: Intelligence
    LLM Summarizer (Gemini/Groq)    :done, p3a, 2026-07-13, 1d
    Evaluator (NMI/ARI/Silhouette)  :done, p3b, 2026-07-13, 1d
    Weight Optimizer (Grid Search)  :done, p3c, 2026-07-13, 1d
    Explainability Module           :done, p3d, 2026-07-13, 1d
    Vision Analyzer                 :done, p3e, 2026-07-13, 1d
    section Phase 4: Backend API
    FastAPI Routes (10 endpoints)   :done, p4a, 2026-07-13, 1d
    Weight Update Endpoint          :done, p4b, 2026-07-13, 1d
    Optimize Endpoints              :done, p4c, 2026-07-13, 1d
    Screenshot Analysis Endpoint    :done, p4d, 2026-07-13, 1d
    section Phase 5: Frontend
    Streamlit Dashboard             :done, p5a, 2026-07-13, 1d
    Timeline Chart (Plotly)         :done, p5b, 2026-07-13, 1d
    Weight Sliders                  :done, p5c, 2026-07-13, 1d
    Incident Drill-Down             :done, p5d, 2026-07-13, 1d
    section Phase 6: Hardening
    Integration Testing             :active, p6a, 2026-07-14, 2d
    Weight Tuning on BGL Data       :active, p6b, 2026-07-14, 2d
    LLM Fallback Testing            :p6c, 2026-07-15, 1d
    Edge Case Handling              :p6d, 2026-07-15, 1d
    section Phase 7: Demo & Deploy
    Demo Script Writing             :p7a, 2026-07-16, 1d
    Demo Rehearsal (3x)             :p7b, 2026-07-17, 1d
    Backup Video Recording          :p7c, 2026-07-17, 1d
    Final Polish                    :p7d, 2026-07-17, 1d
```

---

## ✅ What Has Been Done (Completed Work)

### Phase 1 — Foundation ✅ COMPLETE

| Deliverable | Status | Details |
|-------------|--------|---------|
| Project skeleton | ✅ Done | `alert_engine/` with `main.py`, `config.yaml`, `requirements.txt` |
| Virtual environment | ✅ Done | `.venv/` with Python 3.10+ |
| `models/alert.py` | ✅ Done | Full Pydantic Alert schema with BGL topology auto-parser, severity normalization |
| `models/incident.py` | ✅ Done | Incident, IncidentReport, CorrelationEvidence, TimelineEntry, CorrelationResult |
| `data/bgl_parser.py` | ✅ Done | Regex BGL parser, timestamp parsing, ground-truth inference |
| `data/downloader.py` | ✅ Done | Auto-download BGL dataset from Loghub GitHub |
| BGL dataset | ✅ Done | `BGL_2k.log` (2000-line slice) available |
| `config.yaml` | ✅ Done | All parameters configurable |
| `requirements.txt` | ✅ Done | 14 dependencies pinned |

### Phase 2 — AI Core Pipeline ✅ COMPLETE

| Module | Status | Lines | Key Implementation |
|--------|--------|-------|-------------------|
| `core/dedup.py` | ✅ Done | 41 | SHA-256 hash on normalized fingerprint (msg+service+host+source+ts) |
| `core/embedder.py` | ✅ Done | 36 | Sentence-transformer batch encoding + token-hash fallback |
| `core/scorers.py` | ✅ Done | 52 | Gaussian temporal + cosine semantic + hierarchical BGL topological |
| `core/fusion.py` | ✅ Done | 66 | Weighted linear combination → n×n distance matrix |
| `core/clusterer.py` | ✅ Done | 62 | HDBSCAN + connected-component fallback |
| `core/root_cause.py` | ✅ Done | 49 | Composite heuristic (time + severity + centrality) |
| `core/engine.py` | ✅ Done | 198 | Full `AlertCorrelationEngine` class + `correlate_alerts()` function |

### Phase 3 — Intelligence Layer ✅ COMPLETE

| Module | Status | Lines | Key Implementation |
|--------|--------|-------|-------------------|
| `core/summarizer.py` | ✅ Done | 292 | 3-tier LLM fallback (Gemini → Groq → Template), structured report generation |
| `core/evaluator.py` | ✅ Done | 147 | NMI, ARI, Silhouette — with pure-Python fallbacks |
| `core/optimizer.py` | ✅ Done | 125 | Coarse grid search + fine-grained optimization with heatmap data |
| `core/explainability.py` | ✅ Done | 84 | Cross-cluster links, human-readable cluster explanations |
| `core/vision_analyzer.py` | ✅ Done | 121 | Gemini Vision screenshot analysis + incident correlation |

### Phase 4 — Backend API ✅ COMPLETE

| Endpoint | Status | Description |
|----------|--------|-------------|
| `POST /api/alerts/correlate` | ✅ Done | Main correlation endpoint with auto-evaluation |
| `PUT /api/config/weights` | ✅ Done | Weight update with validation (must sum to 1.0) |
| `POST /api/weights/optimize` | ✅ Done | Coarse grid search optimization |
| `POST /api/weights/optimize-fine` | ✅ Done | Fine-grained optimization with heatmap |
| `GET /api/incidents` | ✅ Done | List last correlation results |
| `GET /api/incidents/{id}` | ✅ Done | Full incident detail with explanation |
| `GET /api/incidents/cross-cluster-links` | ✅ Done | Cross-cluster root cause detection |
| `POST /api/analyze/screenshot` | ✅ Done | Screenshot analysis via Gemini Vision |
| `GET /api/health` | ✅ Done | Health check |
| `GET /api/status` | ✅ Done | Full system component status |

### Phase 5 — Frontend Dashboard ✅ COMPLETE

| Feature | Status | Details |
|---------|--------|---------|
| Log file upload | ✅ Done | BGL .log/.txt upload via sidebar |
| System status panel | ✅ Done | Component health indicators |
| Weight sliders | ✅ Done | Temporal/semantic/topological with auto-normalization |
| Correlate button | ✅ Done | Triggers full pipeline via API |
| KPI metrics bar | ✅ Done | 7 metrics: raw alerts, deduped, incidents, NMI, ARI, silhouette, hours saved |
| Alert timeline chart | ✅ Done | Plotly stacked bar, colored by severity |
| Side-by-side view | ✅ Done | Raw alert stream vs. correlated incident cards |
| Incident drill-down | ✅ Done | Full report (summary, impact, root cause, timeline, blast radius, evidence) |
| Weight optimizer | ✅ Done | One-click optimization with results display |
| Fine-grained optimizer | ✅ Done | 3D NMI heatmap visualization |
| Severity distribution chart | ✅ Done | Per-incident severity breakdown |
| Cross-cluster links | ✅ Done | Shared root cause detection |
| Screenshot analysis | ✅ Done | Upload screenshot → AI analysis → incident correlation |

---

## ❌ What Has NOT Been Done (Remaining Work)

### Phase 6 — Hardening & Tuning 🔴 NOT STARTED

> [!CAUTION]
> **This is the most critical remaining phase.** Without it, the system works but is not demo-reliable.

| Task | Owner | Priority | Est. Effort | Status |
|------|-------|----------|-------------|--------|
| End-to-end integration test on full BGL_2k.log | Backend | 🔴 P0 | 2h | ❌ Not done |
| Tune HDBSCAN params on BGL data (min_cluster_size, min_samples) | AI Lead | 🔴 P0 | 3h | ❌ Not done |
| Tune fusion weights across multiple scenarios | AI Lead | 🔴 P0 | 2h | ❌ Not done |
| Test Gemini API integration (real calls) | Backend | 🔴 P0 | 1h | ❌ Not done |
| Test Groq backup (real calls) | Backend | 🟡 P1 | 1h | ❌ Not done |
| Test system with LLM keys intentionally removed | Backend | 🔴 P0 | 30m | ❌ Not done |
| Test with large log files (BGL full dataset) | Backend | 🟡 P1 | 2h | ❌ Not done |
| Handle edge cases: empty alerts, single alert, all-noise results | Backend | 🟡 P1 | 2h | ❌ Not done |
| Add request timeout wrappers for LLM calls | Backend | 🟡 P1 | 1h | ❌ Not done |
| Load test: 1000+ alerts through /correlate | Backend | 🟡 P1 | 1h | ❌ Not done |
| Performance profiling (identify bottlenecks) | AI Lead | 🟡 P1 | 2h | ❌ Not done |
| Global exception handler (no stack traces to frontend) | Backend | 🟡 P1 | 30m | ❌ Not done |

### Phase 7 — Demo Preparation 🔴 NOT STARTED

| Task | Owner | Priority | Est. Effort | Status |
|------|-------|----------|-------------|--------|
| Write demo script (4-minute presentation) | All | 🔴 P0 | 2h | ❌ Not done |
| Pre-load 3 demo scenarios (db_outage, dns_failure, ddos) | AI Lead | 🔴 P0 | 2h | ❌ Not done |
| Pre-cache LLM summaries for demo scenarios | Backend | 🟡 P1 | 1h | ❌ Not done |
| Rehearse demo 3x end-to-end | All | 🔴 P0 | 3h | ❌ Not done |
| Record backup video | All | 🟡 P1 | 1h | ❌ Not done |
| Prepare judge Q&A answers | All | 🟡 P1 | 1h | ❌ Not done |

### Phase 8 — Production Readiness (Stretch Goals) 🟡 DEFERRED

| Task | Owner | Priority | Est. Effort | Status |
|------|-------|----------|-------------|--------|
| Docker Compose (one-command setup) | Backend | 🟡 P2 | 2h | ❌ Not done |
| Exportable incident report (JSON/PDF download) | Frontend | 🟡 P2 | 2h | ❌ Not done |
| Interactive weight tuning (live re-correlation) | Frontend | 🟡 P2 | 3h | ❌ Not done |
| "Similar past incidents" matching | AI Lead | 🟡 P3 | 4h | ❌ Not done |
| Alert replay tool (controllable speed) | Backend | 🟡 P3 | 1h | ❌ Not done |
| Cost-of-noise calculator in dashboard | Frontend | 🟡 P2 | 30m | ❌ Not done |
| CI/CD pipeline | Backend | 🟡 P3 | 2h | ❌ Not done |
| Database persistence (SQLite/PostgreSQL) | Backend | 🟡 P3 | 4h | ❌ Not done |
| WebSocket real-time streaming | Backend | 🟡 P3 | 4h | ❌ Not done |
| Kubernetes deployment manifest | Backend | 🟡 P3 | 3h | ❌ Not done |

---

## 👷 Backend Engineer — Role & Remaining Work

### What the Backend Engineer Has Built

| Deliverable | Lines | Complexity |
|-------------|-------|-----------|
| `main.py` — FastAPI entry point with startup hook | 59 | Low |
| `api/routes.py` — 10 REST endpoints with validation | 259 | Medium |
| CORS middleware configuration | — | Low |
| Config loading with env var overrides | — | Low |
| System status endpoint with component health | — | Medium |

### What the Backend Engineer Must Do Next (Ordered by Priority)

#### 🔴 Critical Path (Must complete before demo)

1. **Validate full pipeline end-to-end on BGL_2k.log**
   - Run `POST /api/alerts/correlate` with the full 2000-line dataset
   - Verify response contains meaningful incidents (not all noise)
   - Measure processing time — must be <30 seconds
   - Fix any crashes or data format issues

2. **Test LLM integrations with real API keys**
   - Set up Gemini API key in config.yaml or environment variable
   - Run correlation and verify structured reports are generated
   - Test Groq backup path by temporarily removing Gemini key
   - Test template fallback by removing both keys

3. **Add request timeouts for all LLM calls**
   - Wrap Gemini and Groq calls with `concurrent.futures.ThreadPoolExecutor` + timeout
   - Default timeout: 10 seconds per LLM call
   - Ensure system gracefully falls back to template on timeout

4. **Add global exception handler**
   ```python
   @app.exception_handler(Exception)
   async def global_handler(request, exc):
       return JSONResponse(status_code=500, content={"error": str(exc)[:200]})
   ```

5. **Fix evaluation pipeline**
   - Currently `_evaluate_result()` re-runs the full pipeline (double compute)
   - Optimize to reuse the fusion matrix and labels from the initial run
   - Verify NMI/ARI scores are meaningful (not NaN)

#### 🟡 Important (Should complete before demo)

6. **Pre-build demo scenarios**
   - Parse BGL_2k.log → save as JSON payloads
   - Create 2-3 subsets that produce clean, demonstrable clusters
   - Store in `data/scenarios/` for quick demo loading

7. **Add input validation for large payloads**
   - Cap maximum alerts per request at 5000
   - Return 413 if payload too large
   - Add pagination for incident listing

8. **Dashboard API error handling**
   - Ensure all API errors return consistent JSON format
   - Add meaningful error messages (not just 500 Internal Server Error)

#### 🟢 Nice to Have (If time permits)

9. **Docker Compose**
   ```yaml
   services:
     api:
       build: .
       ports: ["8000:8000"]
     dashboard:
       build: .
       command: streamlit run dashboard/app.py
       ports: ["8501:8501"]
   ```

10. **JSON export endpoint**
    - `GET /api/incidents/export` → download correlation results as JSON

---

## 🎨 Frontend Engineer — Role & Remaining Work

### What the Frontend Engineer Has Built

| Feature | Lines | Complexity |
|---------|-------|-----------|
| Full Streamlit dashboard | 412 | High |
| Plotly interactive timeline chart | — | Medium |
| Side-by-side raw vs. correlated view | — | Medium |
| Incident drill-down with full reports | — | High |
| Weight sliders with normalization | — | Low |
| 3D optimization heatmap | — | Medium |
| Screenshot analysis interface | — | Medium |

### What the Frontend Engineer Must Do Next

#### 🔴 Critical Path

1. **Test dashboard end-to-end with real API**
   - Start backend, start dashboard, upload BGL log
   - Click "Correlate" — verify results appear
   - Verify all metrics display correctly (no NaN, no crashes)
   - Test weight sliders → re-correlate flow

2. **Fix visual polish**
   - Ensure severity colors are consistent
   - Add loading spinners for all async operations
   - Handle empty states gracefully (no data, API offline)
   - Responsive layout testing

3. **Dashboard error states**
   - API offline: Show clear error message (not cryptic stack trace)
   - Empty results: "No incidents found" message
   - Timeout: "Processing is taking longer than expected"

#### 🟡 Important

4. **Add cost-of-noise calculator display**
   - Already computed on backend (`engineer_hours_saved`)
   - Add a prominent metric: "Total Engineer Hours Saved: X.Xh"
   - Add estimated cost: `hours_saved × $150/hr = $X,XXX`

5. **Improve incident card design**
   - Add color coding by severity (red border for critical-heavy incidents)
   - Add "Copy Summary" button for each incident
   - Make timeline entries clickable/expandable

#### 🟢 Nice to Have

6. **Export button** — Download results as JSON
7. **Dark/light theme toggle**
8. **Alert search/filter** in raw stream view
9. **Comparative view** — Show results with different weight configurations

---

## 📊 Success Parameters

### What's Been Achieved ✅

| Parameter | Target | Current Status | Achieved? |
|-----------|--------|---------------|-----------|
| Parse BGL logs | Zero data loss | Regex parser handles all 9 fields | ✅ Yes |
| Deduplication | Remove exact duplicates | SHA-256 fingerprint with normalization | ✅ Yes |
| Semantic embeddings | 384-dim vectors | all-MiniLM-L6-v2 with fallback | ✅ Yes |
| Three-signal scoring | Temporal + semantic + topological | Gaussian + cosine + hierarchical BGL | ✅ Yes |
| Density-based clustering | HDBSCAN without specifying K | sklearn HDBSCAN + fallback | ✅ Yes |
| Root cause identification | Automated per cluster | Composite heuristic implemented | ✅ Yes |
| LLM summarization | Structured reports | Gemini + Groq + template fallback | ✅ Yes |
| REST API | Correlation endpoint | 10 endpoints with FastAPI | ✅ Yes |
| Dashboard | Side-by-side view | Streamlit with Plotly charts | ✅ Yes |
| Evaluation metrics | NMI, ARI, Silhouette | scikit-learn + pure-Python fallbacks | ✅ Yes |
| Weight optimization | Grid search | Coarse + fine-grained with heatmap | ✅ Yes |
| Explainability | Why alerts are grouped | Per-signal evidence + cross-cluster links | ✅ Yes |
| Vision analysis | Screenshot → alerts | Gemini Vision integration | ✅ Yes |

### What's NOT Yet Achieved ❌

| Parameter | Target | Current Status | Gap |
|-----------|--------|---------------|-----|
| Processing time (1000 alerts) | < 15 seconds | **Not benchmarked** | Need real load test |
| NMI accuracy | > 0.7 | **Not measured on full data** | Need tuning on BGL_2k.log |
| Silhouette score | > 0.3 | **Not measured on full data** | Depends on HDBSCAN tuning |
| Noise reduction | > 85% | **Not measured** | Need to run full pipeline |
| Root cause accuracy | > 75% | **Not validated** | No systematic evaluation |
| LLM summary quality | Reads like human wrote it | **Not tested with real API keys** | Need Gemini/Groq keys |
| Dashboard load time | < 2 seconds | **Not benchmarked** | Likely OK for small datasets |
| Demo rehearsal | 3 complete run-throughs | **0 rehearsals done** | Critical gap |
| Backup video | Full demo recorded | **Not recorded** | Must do before demo day |
| Judge Q&A prep | 10 rehearsed answers | **Not prepared** | Must prepare |

---

## 🏗️ What a Deployable System Needs

To go from current state to a **production-deployable system**, these are the remaining engineering layers:

### Tier 1 — Demo-Deployable (Required for Hackathon) 🔴

```
┌─ Config ──────────────────────────────────────────────┐
│  • API keys configured (Gemini + Groq)                │
│  • HDBSCAN params tuned for BGL data                  │
│  • Fusion weights optimized                           │
│  • Pre-built demo scenarios saved as JSON             │
└───────────────────────────────────────────────────────┘
┌─ Reliability ─────────────────────────────────────────┐
│  • Global exception handler (no crashes)              │
│  • LLM timeout wrappers (10s max)                     │
│  • Template fallback tested                           │
│  • Empty/edge case handling                           │
└───────────────────────────────────────────────────────┘
┌─ Demo ────────────────────────────────────────────────┐
│  • 4-minute script written                            │
│  • 3 rehearsals completed                             │
│  • Backup video recorded                              │
│  • Pre-cached LLM summaries                           │
│  • Judge Q&A answers prepared                         │
└───────────────────────────────────────────────────────┘
```

### Tier 2 — Team-Deployable (Nice to have) 🟡

```
┌─ DevOps ──────────────────────────────────────────────┐
│  • Dockerfile + docker-compose.yml                    │
│  • Environment variable-based config                  │
│  • Health check probes                                │
│  • Graceful shutdown handling                         │
└───────────────────────────────────────────────────────┘
┌─ Observability ───────────────────────────────────────┐
│  • Structured logging (not print statements)          │
│  • Request/response logging middleware                 │
│  • Processing time tracking per pipeline step         │
│  • Error rate monitoring                              │
└───────────────────────────────────────────────────────┘
```

### Tier 3 — Production-Deployable (Post-hackathon) 🟢

```
┌─ Scaling ─────────────────────────────────────────────┐
│  • FAISS vector index (for >10K alerts)               │
│  • Redis caching (embedding cache, result cache)      │
│  • PostgreSQL persistence                             │
│  • Async LLM calls (non-blocking)                     │
│  • Worker queue for batch processing                  │
└───────────────────────────────────────────────────────┘
┌─ Security ────────────────────────────────────────────┐
│  • API key rotation                                   │
│  • Rate limiting per client                           │
│  • Input sanitization                                 │
│  • CORS restriction to known origins                  │
│  • Authentication/authorization                       │
└───────────────────────────────────────────────────────┘
┌─ Cloud Deployment ────────────────────────────────────┐
│  • Kubernetes manifests                               │
│  • Horizontal pod autoscaling                         │
│  • CI/CD pipeline (GitHub Actions)                    │
│  • Staging + production environments                  │
│  • SSL/TLS termination                                │
└───────────────────────────────────────────────────────┘
```

---

## 📈 Priority-Ordered Task List for Next 48 Hours

> [!IMPORTANT]
> **These are the tasks that determine whether we win or lose.** Ordered by impact on demo quality.

### Hour 0-4: Critical Integration

| # | Task | Owner | Time |
|---|------|-------|------|
| 1 | Set up Gemini API key and test real LLM calls | Backend | 30m |
| 2 | Run full BGL_2k.log through `/api/alerts/correlate` | Backend | 1h |
| 3 | Fix any crashes or data issues discovered | Backend + AI Lead | 2h |
| 4 | Measure NMI/ARI/Silhouette on real data | AI Lead | 30m |

### Hour 4-8: Tuning & Optimization

| # | Task | Owner | Time |
|---|------|-------|------|
| 5 | Run weight optimizer on BGL_2k.log, find best weights | AI Lead | 1h |
| 6 | Tune HDBSCAN `min_cluster_size` and `min_samples` | AI Lead | 2h |
| 7 | Update config.yaml with optimized parameters | AI Lead | 15m |
| 8 | Re-run correlation with optimized params, verify improvement | AI Lead | 45m |

### Hour 8-12: Hardening

| # | Task | Owner | Time |
|---|------|-------|------|
| 9 | Add global exception handler to FastAPI | Backend | 30m |
| 10 | Add LLM timeout wrappers | Backend | 1h |
| 11 | Test system with LLM keys removed (template fallback) | Backend | 30m |
| 12 | Test dashboard end-to-end with real API | Frontend | 2h |

### Hour 12-16: Demo Preparation

| # | Task | Owner | Time |
|---|------|-------|------|
| 13 | Create 3 demo scenarios (subsets of BGL data) | AI Lead | 2h |
| 14 | Pre-cache LLM summaries for demo scenarios | Backend | 1h |
| 15 | Write 4-minute demo script | All | 1h |

### Hour 16-24: Rehearsal & Polish

| # | Task | Owner | Time |
|---|------|-------|------|
| 16 | Dashboard visual polish | Frontend | 2h |
| 17 | Rehearse demo 3x end-to-end | All | 3h |
| 18 | Record backup video | All | 1h |
| 19 | Prepare judge Q&A answers | All | 1h |
| 20 | Final regression test | Backend | 1h |

---

## 🔧 Technical Debt & Known Issues

| Issue | Severity | Impact | Fix Effort |
|-------|----------|--------|-----------|
| `_evaluate_result()` in `routes.py` re-runs entire pipeline (double compute) | 🟡 Medium | Doubles API latency | 2h — restructure to reuse fusion matrix |
| Ground-truth groups are pseudo-labels (hash-based), not real incident labels | 🟡 Medium | NMI/ARI scores may be misleading | N/A — inherent to dataset |
| Embedder fallback produces 16-dim vectors (not 384) | 🟢 Low | Reduced accuracy without sentence-transformers | N/A — acceptable fallback |
| No pagination on `/api/incidents` | 🟢 Low | Could be slow with many incidents | 1h |
| Dashboard uses `httpx` synchronously inside Streamlit | 🟢 Low | UI blocks during API calls | 2h |
| No request logging / audit trail | 🟢 Low | Hard to debug production issues | 1h |

---

## 🎯 Model & Architecture Summary

### Where the Model Runs

| Component | Runs On | Resource Requirements |
|-----------|---------|----------------------|
| **Sentence-Transformer** (all-MiniLM-L6-v2) | **Local CPU** | ~80MB model download, ~500MB RAM |
| **HDBSCAN Clustering** | **Local CPU** | O(n²) memory for distance matrix |
| **Gemini Flash** (LLM summaries) | **Google Cloud API** | API key, ~1500 free req/day |
| **Groq** (LLM backup) | **Groq Cloud API** | API key, 30 RPM free |
| **Gemini Vision** (screenshots) | **Google Cloud API** | API key, multimodal |
| **FastAPI Backend** | **Local CPU** | Minimal resources |
| **Streamlit Dashboard** | **Local CPU** | Minimal resources |

> The system is designed to run **entirely on a laptop** with no GPU required. All heavy AI (embeddings, clustering) runs locally. Only LLM summarization requires cloud API calls, and even that has a fully functional offline template fallback.

---

## 📊 Code Statistics

| Metric | Count |
|--------|-------|
| **Total Python source files** | 18 |
| **Total lines of code** | ~2,150 |
| **Core AI modules** | 12 |
| **API endpoints** | 10 |
| **Pydantic models** | 7 |
| **Test files** | 2 |
| **Documentation files** | 7 |
| **Configuration files** | 2 |

### Lines of Code by Layer

| Layer | Files | Lines | % of Total |
|-------|-------|-------|-----------|
| **AI Core** (`core/`) | 12 | ~1,100 | 51% |
| **Models** (`models/`) | 2 | ~175 | 8% |
| **API** (`api/`) | 1 | ~260 | 12% |
| **Dashboard** (`dashboard/`) | 1 | ~412 | 19% |
| **Data** (`data/`) | 2 | ~195 | 9% |
| **Tests** (`tests/`) | 2 | ~100 | 5% |

---

## 🏆 The Demo Script (Target)

### Act 1: The Raw Storm (45 seconds)
> "This is a real log stream from LLNL's BlueGene/L supercomputer — 131,072 processors. When a card fails, it fires hundreds of logs across components. Operators get buried."
> *[Upload BGL log → show scrolling raw alerts]*

### Act 2: Correlation (60 seconds)
> "Our engine parses every log, extracts coordinates from BlueGene's physical topology, and clusters alerts using three signals — time, text similarity, and physical location."
> *[Click Correlate → show side-by-side transformation]*

### Act 3: Proving Accuracy (60 seconds)
> "We don't guess if clustering is correct. We compute NMI against ground-truth labels. Currently at X%. Watch what happens when I adjust weights..."
> *[Move weight slider → NMI changes → click Optimize → sliders auto-adjust]*

### Act 4: Root Cause & Report (45 seconds)
> *[Expand an incident card → show root cause, timeline, blast radius]*
> "The engine identified this KERNEL parity error in Rack 2 as the root cause, and Gemini summarized the entire cascade."

### Act 5: Resilience (30 seconds)
> "Even if our LLM is down, the system works — it falls back to template summaries. The AI is local, not a GPT wrapper."

---

> **Report generated:** 13 July 2026  
> **Next update due:** After Phase 6 completion (target: 15 July 2026)
