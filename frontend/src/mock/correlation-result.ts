// =============================================================================
// Mock Correlation Result — Complete API response
// =============================================================================

import type { CorrelationResult, CorrelationMetrics } from '@/types';
import { MOCK_INCIDENTS } from './incidents';
import { MOCK_ALERTS } from './alerts';

export const MOCK_METRICS: CorrelationMetrics = {
  alerts_considered: 427,
  duplicates_removed: 23,
  incident_count: 12,
  noise_alert_count: 15,
  nmi: 0.784,
  ari: 0.692,
  silhouette: 0.423,
};

export const MOCK_CORRELATION_RESULT: CorrelationResult = {
  incidents: MOCK_INCIDENTS,
  metrics: MOCK_METRICS,
  noise_alerts: MOCK_ALERTS.slice(6, 7), // 1 noise alert
};
