// =============================================================================
// API Types — Generic request/response wrappers
// =============================================================================

export interface ApiError {
  detail: string;
  status_code?: number;
}

export interface SystemComponent {
  status: 'healthy' | 'degraded' | 'not_configured' | 'available' | 'unknown';
  model?: string;
  loaded?: boolean;
}

export interface SystemStatus {
  overall: string;
  components: Record<string, SystemComponent>;
  last_correlation: {
    incident_count: number;
    alerts_processed: number;
  } | null;
  weights: Record<string, number>;
}

export interface HealthResponse {
  status: string;
}

export interface CorrelationHistoryEntry {
  id: string;
  user_id: string;
  alert_count: number;
  incident_count: number;
  noise_count: number;
  weights_temporal: number;
  weights_semantic: number;
  weights_topological: number;
  nmi?: number;
  ari?: number;
  silhouette?: number;
  created_at: string;
}
