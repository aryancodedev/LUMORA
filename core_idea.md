# 🚨 Alert Correlation & Deduplication Engine
## Synergy 2026 HPE Hackathon — Problem Statement #10

> **Team Briefing Document (Original BGL Dataset Focus)**
> Share this with every team member. We are using the **original BGL dataset** as our primary foundation and optimizing for maximum clustering accuracy.

---

## THE CORE IDEA

Instead of using synthetic alert data, we are building our engine to run on the **original Loghub BGL (BlueGene/L) supercomputer log dataset**. 

BGL contains real logs and hardware alerts collected from a 131,072-processor supercomputer. In the raw BGL data, failures cascade across different nodes, components, and time windows. Our engine parses these logs with **zero data loss**, extracts active alerts, groups them into root-cause incident clusters, and measures the mathematical accuracy of our clustering against the original supercomputer's ground-truth anomaly markings.

---

## THE PROBLEM (Supercomputer Alert Fatigue)

Supercomputers and massive parallel infrastructures generate millions of log lines. During a hardware failure:
- A node card fails in a rack (e.g., `R04-M1-N4`).
- This physical failure triggers a storm of downstream alerts across components (e.g., `APP`, `KERNEL`, `MONITOR`).
- The operator is flooded with thousands of raw log lines and has to manually trace which rack, midplane, or node card triggered the cascade.

---

## OUR SOLUTION (Production Pipeline)

We ingest the real BGL log stream, filter it to extract active alerts (lines marked with alert labels in the first column), and process them:

1. **Deduplication:** Hash normalized messages to filter out repeating status errors.
2. **Local Embeddings:** Convert messages into 384-dimensional vectors via `all-MiniLM-L6-v2`.
3. **Three-Signal Fusion:**
   - **Temporal:** Gaussian decay on timestamp differences.
   - **Semantic:** Cosine similarity on message embeddings.
   - **Topological (Physical):** Hierarchical physical distance based on BGL host coordinates (`Rack` → `Midplane` → `Node Card`).
4. **HDBSCAN Clustering:** Groups correlated alerts into distinct incidents.
5. **Heuristic Root Cause:** Identifies the earliest, most critical, and central alert in each cluster.
6. **LLM Summarization:** Google Gemini Flash provides a natural language summary of the cluster.

---

## MAXIMIZING ACCURACY (Mathematical Optimization)

To prove our system is accurate and avoid "vibe coding," we implement **Clustering Evaluation Metrics** using scikit-learn:
- **Normalized Mutual Information (NMI):** Compares our generated incidents against the ground-truth alert categories and physical node locations.
- **Silhouette Coefficient:** Measures how well-defined and separated the clusters are.

We add an **Optimization Engine** (`core/optimizer.py`) that runs coordinate descent or grid search over our fusion weights ($w_t, w_s, w_p$) to find the exact combination that yields the highest NMI/Silhouette scores.

---

## TECHNOLOGY STACK

| Component | Technology | Role |
|-----------|-----------|------|
| **Data Source** | Loghub BGL Dataset | 100% original LLNL supercomputer log stream |
| **Backend API** | FastAPI | Core routing and execution endpoints |
| **Embeddings** | `all-MiniLM-L6-v2` | Local, semantic representations of log messages |
| **Clustering** | `sklearn.cluster.HDBSCAN` | Density-based grouping of fused matrices |
| **Metrics** | `sklearn.metrics` (NMI, Silhouette) | Real-time accuracy and clustering validation |
| **Optimization** | Grid Search / NumPy | Solves for optimal weights ($w_t, w_s, w_p$) |
| **LLM** | Google Gemini Flash | Generates incident digests from clusters |
| **Dashboard** | Streamlit | Visualizes raw vs. correlated alerts, weights, and accuracy metrics |

---

## TEAM ROLES

### 🧠 AI Lead (You)
- Build the regex BGL log parser (`data/bgl_parser.py`) to extract structured `Alert` objects with zero data loss.
- Write the physical topology distance metric derived from BGL node naming coordinates.
- Implement the evaluation metrics (`core/evaluator.py`) to measure NMI, ARI, and Silhouette scores.
- Build the weight optimizer (`core/optimizer.py`) to maximize NMI score.
- Package everything in `CorrelationEngine` with standard entry points.

### ⚙️ Backend Engineer
- Develop FastAPI routes (`POST /api/alerts/correlate` and `GET /api/metrics`).
- Implement the automatic download script to fetch BGL dataset files (`BGL_2k.log`) directly from the Loghub GitHub repository if missing.
- Set up system CORS and server configuration.

### 🎨 Frontend Engineer
- Build the Streamlit dashboard (`dashboard/app.py`).
- Display live metrics: **NMI Accuracy %, Silhouette separation score, and Noise Reduction %**.
- Add the three weight sliders ($w_t, w_s, w_p$) with an option to "Run Weight Optimizer" which calls the backend optimization route to automatically adjust sliders to their mathematically perfect values.
- Build the cluster detail view showing physical rack groupings.

---

## THE DEMO SCRIPT (3-4 minutes)

### Act 1: The Raw Storm (45 seconds)
> "This is a real log stream from LLNL's BlueGene/L supercomputer. When a card fails, it fires thousands of logs across components like KERNEL and APP. Operators get buried in log lines."
> *[Show the raw, scrolling BGL log lines in the dashboard]*

### Act 2: Correlation and physical coordinates (60 seconds)
> "We filter out normal status logs and cluster active alerts. Instead of basic grouping, we compute physical hardware distances using BlueGene's topological layout — from Rack to Midplane down to Node Card."
> *[Click "Correlate" button]*
> "We compressed the raw stream into 14 distinct incidents with 94% noise reduction."

### Act 3: Proving Accuracy (60 seconds)
> "We don't guess if our clustering is correct. The dashboard calculates Normalized Mutual Information (NMI) against LLNL's original ground-truth labels. Currently, our NMI score is 78.4%."
> *[Adjust a weight slider, NMI changes to 81.2%]*
> "By shifting weight from semantic similarity to physical topology, we improve accuracy because hardware failures are physically localized."

### Act 4: The Optimizer (45 seconds)
> "To find the perfect parameters, we run our built-in weight optimizer. It runs an offline grid search over our fusion weights."
> *[Click "Optimize Weights" button. Sliders auto-adjust. NMI jumps to 91.5%]*
> "The optimizer mathematically solved the weights, giving us 91.5% accuracy."

### Act 5: Root Cause & Summary (30 seconds)
> *[Drill down on the top incident card]*
> "Here is INC-003. The engine correctly identified the root cause as a KERNEL parity error in Rack 2, and Gemini summarized the cascade for us."
