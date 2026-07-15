// =============================================================================
// Incident Types — Mirrors alert_engine/models/incident.py
// =============================================================================

import type { Alert, Severity } from './alert';

export interface CorrelationEvidence {
  avg_temporal_score: number;
  avg_semantic_score: number;
  avg_topological_score: number;
  fusion_score: number;
  explanation: string;
}

export interface TimelineEntry {
  timestamp: string;
  severity: Severity;
  service: string;
  host: string;
  message: string;
  is_root_cause: boolean;
}

export interface IncidentReport {
  executive_summary: string;
  impact_assessment: string;
  root_cause_analysis: string;
  recommended_actions: string[];
  timeline: TimelineEntry[];
  correlation_evidence: CorrelationEvidence;
  blast_radius: Record<string, string[]>;
  duration_seconds: number;
  generated_by: 'gemini' | 'groq' | 'template';
}

export interface Incident {
  id: string;
  alerts: Alert[];
  alert_count: number;
  root_cause: Alert;
  summary: string;
  confidence: number;
  services_affected: string[];
  severity_distribution: Record<string, number>;
  engineer_hours_saved: number;
  ground_truth_group?: string | null;
  report: IncidentReport;
  time_range_start?: string | null;
  time_range_end?: string | null;
  noise_reduction_pct: number;
  cost_saved_usd: number;
}

/**
 * Extended incident with explanation — returned by GET /api/incidents/{id}
 */
export interface IncidentDetail extends Incident {
  explanation?: string;
}
