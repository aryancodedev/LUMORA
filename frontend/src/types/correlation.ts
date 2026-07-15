// =============================================================================
// Correlation Types — API response contracts
// =============================================================================

import type { Alert } from './alert';
import type { Incident } from './incident';

export interface CorrelationMetrics {
  alerts_considered: number;
  duplicates_removed: number;
  incident_count: number;
  noise_alert_count: number;
  nmi?: number;
  ari?: number;
  silhouette?: number;
}

/**
 * Top-level response from POST /api/alerts/correlate
 * Mirrors CorrelationResult in models/incident.py
 */
export interface CorrelationResult {
  incidents: Incident[];
  metrics: CorrelationMetrics;
  noise_alerts: Alert[];
}

export interface FusionWeights {
  temporal: number;
  semantic: number;
  topological: number;
}

export interface WeightUpdateResponse {
  status: string;
  weights: FusionWeights;
}

export interface OptimizationResult {
  best_weights: FusionWeights;
  best_metrics: Record<string, number>;
}

export interface FineOptimizationResult extends OptimizationResult {
  heatmap_data: HeatmapPoint[];
  candidates_evaluated: number;
}

export interface HeatmapPoint {
  temporal: number;
  semantic: number;
  topological: number;
  nmi: number;
}

export interface CrossClusterLink {
  incident_a: string;
  incident_b: string;
  shared_rack?: string;
  shared_midplane?: string;
  explanation: string;
}

export interface CrossClusterLinksResponse {
  links: CrossClusterLink[];
  count: number;
}

export interface ScreenshotAnalysis {
  error_type: string;
  service: string;
  severity: string;
  analysis: string;
  extracted_text?: string;
  recommended_actions: string[];
}

export interface ScreenshotAnalysisResponse {
  analysis: ScreenshotAnalysis;
  correlated_incidents: Array<{
    incident_id: string;
    similarity: number;
    summary: string;
  }>;
}
