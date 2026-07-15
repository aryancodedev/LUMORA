// =============================================================================
// Alert Types — Mirrors alert_engine/models/alert.py
// =============================================================================

export interface AlertTopology {
  rack?: string | null;
  midplane?: string | null;
  node_card?: string | null;
  location?: string | null;
}

export type Severity = 'critical' | 'warning' | 'info';

export interface Alert {
  id: string;
  timestamp: string;
  source: string;
  severity: Severity;
  service: string;
  host: string;
  message: string;
  tags: string[];
  ground_truth_group?: string | null;
  topology: AlertTopology;
}

/**
 * Payload for sending alerts to the correlation API.
 * Matches the expected input of POST /api/alerts/correlate
 */
export type AlertPayload = Omit<Alert, 'id' | 'topology'> & {
  id?: string;
};
