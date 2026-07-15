// =============================================================================
// Mock System Status — Component health
// =============================================================================

import type { SystemStatus } from '@/types';

export const MOCK_SYSTEM_STATUS: SystemStatus = {
  overall: 'healthy',
  components: {
    api: { status: 'healthy' },
    embedding_model: {
      status: 'healthy',
      model: 'all-MiniLM-L6-v2',
      loaded: true,
    },
    gemini_llm: { status: 'healthy' },
    groq_backup: { status: 'healthy' },
    hdbscan: { status: 'available' },
  },
  last_correlation: {
    incident_count: 12,
    alerts_processed: 427,
  },
  weights: {
    temporal: 0.3,
    semantic: 0.5,
    topological: 0.2,
  },
};
