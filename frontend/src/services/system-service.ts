import { apiClient } from '@/lib/api-client';
import type { SystemStatus, HealthResponse } from '@/types';

export const systemService = {
  /**
   * General API health status.
   */
  getHealth: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },

  /**
   * Breakdown component status (Embedder, Gemini, Groq, HDBSCAN).
   */
  getStatus: async (): Promise<SystemStatus> => {
    const response = await apiClient.get<SystemStatus>('/status');
    return response.data;
  },
};
