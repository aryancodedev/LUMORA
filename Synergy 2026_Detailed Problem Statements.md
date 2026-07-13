## SYNERGY 2026

## Innovation & Career Summit

Dept. of CSE, Manipal University Jaipur

## HPE PROBLEM STATEMENTS — HACKATHON 2026

Industry Partner: HPE (Hewlett Packard Enterprise)

Released: 13th July 2026, 10:00 AM | Selection Deadline: 14th July 2026, 10:00 AM

Teams must select and submit their chosen problem statement before 14th July 2026, 10:00 AM. Failure to do so

will be treated as withdrawal from Synergy 2026.

## INSTRUCTIONS FOR TEAMS

- 1. Read all 15 problem statements carefully before selecting one.

- 2. Each team must choose exactly ONE problem statement.

- 3. Fill in the Problem Statement Selection Form before 14th July 2026, 10:00 AM.

- 4. Teams may use any programming language, framework, or tool to build their solution.

- 5. The final solution must be demonstrated live to HPE evaluators during the Grand Finale on 31st July 2026.

- 6. HPE engineers will evaluate all submissions and provide personalised feedback.


## 01. Carbon-Aware Workload Scheduler

Domain: Sustainability / Power Management

Data Source:

Electricity Maps API (public, free)

## Problem Description:

Energy grids vary significantly in their carbon intensity throughout the day depending on the mix of renewable and non-renewable sources. Build a workload scheduling system that defers non-urgent compute tasks to time windows when the regional electricity grid is running on cleaner energy. The system should consume real-time carbon intensity data from a public API and apply a scheduling policy that balances job urgency against environmental cost.

Define priority tiers for workloads, implement a deferral queue, and produce a reporting layer that shows carbon savings over time. This project demonstrates how infrastructure decisions can be made with sustainability metrics as a first-class input alongside performance and cost.

## 02. Patch Prioritization Dashboard

Domain: Security / Vulnerability Management

Data Source:

NVD REST API, EPSS API (both public, no authentication required)

## Problem Description:

Security teams are routinely overwhelmed by the volume of CVEs published each month. Standard CVSS severity scores treat all high-severity vulnerabilities as equally urgent, which does not reflect real-world exploitation likelihood. Build a dashboard that pulls CVE data from the National Vulnerability Database and enriches it with EPSS scores, which quantify the probability that a vulnerability will be exploited within the next 30 days.

The system should allow a team to input their technology stack and receive a ranked list of patches ordered by actual risk rather than raw severity — a prioritized, actionable view that helps organizations focus remediation effort where it matters most.

## 03. Network Misconfiguration Detector

Domain: Network Operations / Security

Data Source:

Synthetic configuration files generated via Python scripts; sample configs on GitHub

## Problem Description:

Misconfigured network devices are among the most common causes of security breaches and outages. Manual review of router and switch configuration files is tedious and error-prone at scale. Build a tool that accepts network device configuration files as input and automatically flags deviations from best practices — such as open Telnet interfaces, missing access control lists, use of default credentials, or insecure protocol versions.

The detection engine should combine rule-based checks with a lightweight classification layer trained on compliant and non-compliant configurations. The tool should produce a structured report highlighting each finding, its risk level, and the recommended remediation.

## 04. Log Noise Classifier Using Few-Shot Learning

Domain: Observability / AIOps


Data Source: Loghub dataset (publicly available on GitHub — HDFS, Linux, Apache, Spark logs)

## Problem Description:

Infrastructure systems generate enormous volumes of log data, the vast majority of which is routine noise — health check responses, scheduled heartbeats, and repetitive status messages. Build a classifier that separates actionable log lines from noise using few-shot learning via a large language model API, meaning the model is guided with a small number of labeled examples rather than a large training set.

Design a labeling interface, build a pipeline to send log batches to the model, and evaluate classification accuracy against a manually labeled ground truth. The project introduces practical use of LLM APIs, prompt engineering, and evaluation methodology.

## 05. SLA Breach Predictor

Domain: Observability / AIOps

Data Source:

data

Prometheus demo datasets (GitHub); Server Machine Dataset on Kaggle; synthetic NumPy

## Problem Description:

Service level agreements define the performance thresholds a system must maintain, and breaching them has direct commercial and reputational consequences. Train a machine learning model on historical time- series metrics — latency, error rate, request throughput — to predict SLA breaches 15 to 30 minutes before they occur.

Work through feature engineering on time-series data, model selection and training, threshold tuning, and design an alerting interface that surfaces predictions with confidence scores. This project covers a complete ML lifecycle from data preparation to a deployable inference endpoint.

## 06. Incident Postmortem Generator

Domain:

Data Source: danluu/post-mortems repository on GitHub (200+ real postmortems from major tech organizations)

AIOps / Site Reliability

## Problem Description:

Following an incident, engineering teams are expected to produce a structured postmortem document covering the timeline, root cause, impact scope, and remediation steps. This process is time-consuming and often delayed. Build a system that ingests raw incident artifacts — alert logs, on-call notes, deployment records — and uses an LLM to produce a draft postmortem in a standardized format.

Design a schema for the output document, build a prompt pipeline that structures the input coherently, and evaluate output quality against real postmortems used as reference. The result should compress postmortem drafting time from hours to minutes.

## 07. Capacity Planning Report Generator

Domain: Infrastructure Management / AIOps

Data Source:

Problem Description:

Server Machine Dataset on Kaggle; synthetic generation using Python and NumPy


Infrastructure teams need to anticipate when servers will exhaust CPU, memory, or disk capacity so that provisioning can happen ahead of time rather than in response to failures. Use time-series forecasting — using models such as Facebook Prophet or linear regression — applied to historical resource utilization data to predict when machines will reach capacity thresholds.

The system should auto-generate a readable PDF report summarizing findings per server, projected breach dates, and recommended actions. This project applies forecasting techniques, handles noisy utilization data, and builds a complete report generation pipeline.

## 08. On-Call Shift Handoff Summarizer

Domain:

Data Source:

AIOps / Site Reliability

Fully synthetic — generate realistic shift data using Python scripts

## Problem Description:

When on-call engineers transition between shifts, the incoming engineer needs to quickly understand what incidents occurred, what actions were taken, and what situations remain open. In practice this handoff is frequently incomplete. Build a system that aggregates structured shift data — alerts triggered, tickets updated, deployments executed — and uses an LLM to produce a concise, structured handoff brief.

The brief should include a summary of events, a list of open items requiring attention, and a recommended first action for the incoming engineer. Design the data ingestion pipeline, prompt the LLM for consistent output structure, and build a simple display interface.

## 09. Deployment Risk Scorer

Domain: AIOps / DevOps

Data Source:

GitHub Actions public workflow logs via GitHub REST API; synthetic incident history

## Problem Description:

Engineering teams deploy code frequently, and the actual risk level of a given deployment is rarely quantified — it is assessed informally based on intuition. Train a classifier on historical deployment metadata — time of day, size of change, service being modified, recent incident history, on-call availability — to produce a risk score of Low, Medium, or High before each deployment proceeds.

Use SHAP (SHapley Additive Explanations) to produce a human-readable explanation of which factors drove the score. Work through feature engineering, model training, explainability tooling, and design a pre- deployment gate interface.

## 10. Alert Correlation and Deduplication Engine

Domain: AIOps / Observability

Data Source:

Loghub alert datasets (GitHub); AIOps Challenge datasets (publicly released)

## Problem Description:

During a significant infrastructure incident, monitoring systems can generate hundreds or thousands of alerts within minutes, the majority of which are downstream symptoms of a single root cause. Build an alert correlation engine that groups temporally and semantically related alerts using clustering algorithms, identifies the most likely root cause alert within each cluster, and suppresses derivative alerts from the primary view.


Work with time-windowed alert streams, implement clustering with appropriate distance metrics, and build a visualization that presents the correlated view alongside the raw stream for comparison.

## 11. Runbook Chatbot Using Retrieval-Augmented Generation

Domain: AIOps / Knowledge Management

Data Source:

Public runbooks on GitHub; AWS, GCP, and Azure public documentation

## Problem Description:

Operations runbooks contain the institutional knowledge engineers need during incidents — step-by-step remediation procedures, escalation contacts, and decision trees. However, runbooks are stored in document systems that are slow to search under pressure. Build a retrieval-augmented generation (RAG) chatbot that on-call engineers can query in plain language.

A query such as 'what do I do if the database connection pool is exhausted?' should return a specific, cited answer drawn from relevant runbook sections. Implement document chunking, embedding, vector search, and LLM response generation using frameworks such as LangChain or LlamaIndex.

## 12. Network Device Health Scorer

Domain: Network Operations / Monitoring

Data Source: Simulated SNMP MIB data using snmpsim; GNS3 network emulator for realistic device simulation

## Problem Description:

Network administrators managing large device fleets need a consolidated view of device health that goes beyond simple up/down status. Build a system that polls devices using SNMP, aggregates multiple health metrics per device — interface error rates, CPU utilization, memory usage, uptime — and computes a composite health score using a weighted formula or trained regression model.

Present a web-based inventory view with color-coded health indicators and per-metric drill-down for any device. This project covers SNMP fundamentals, metric aggregation design, and basic web UI development.

## 13. Network Traffic Anomaly Detector

Domain: Network Security / AIOps

Data Source:

CICIDS 2017/2018 dataset (University of New Brunswick — publicly available, labeled)

## Problem Description:

Anomalous network traffic patterns are early indicators of security incidents, misconfigurations, or degraded services. Train a machine learning model on labeled network flow data to distinguish normal traffic from anomalous traffic across multiple attack categories including port scans, DDoS, and brute force attempts.

Work through feature selection on flow-level statistics, model training and evaluation, threshold calibration for acceptable false positive rates, and design a real-time alert output. The CICIDS dataset provides ground truth labels, making model evaluation rigorous and meaningful.

## 14. Configuration Drift Detector

Domain: Infrastructure Management / Compliance


Data Source: Public GitHub repositories with long configuration file histories (nginx, Kubernetes, Ansible, Terraform)

## Problem Description:

Infrastructure configurations tend to drift over time as individual changes accumulate without a holistic review. Build a tool that tracks configuration files across Git history, detects meaningful changes between versions, classifies changes by risk level using NLP-based analysis, and produces a drift report that highlights which settings have changed, when, and what the cumulative divergence from a defined baseline looks like.

Work with Git APIs, diff parsing, text classification, and report generation — skills applicable in DevOps, compliance, and security engineering.

## 15. Infrastructure Documentation Auto-Generator

Domain: AIOps / DevOps

Data Source:

Public Terraform, Ansible, and Kubernetes YAML files available on GitHub

## Problem Description:

Infrastructure-as-code files — Terraform modules, Ansible playbooks, Kubernetes manifests — define the architecture of modern systems precisely, but human-readable documentation for these systems is rarely maintained at the same standard. Build a pipeline that accepts infrastructure code files as input and uses an LLM to generate structured documentation: a summary of what the infrastructure does, a breakdown of each component, the dependencies between components, and notable configuration decisions.

The output should be a readable document that non-engineering stakeholders can review and that new team members can use to onboard.
