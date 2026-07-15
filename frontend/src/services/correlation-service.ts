import { apiClient } from '@/lib/api-client';
import type { AlertPayload, CorrelationResult, Incident, CrossClusterLinksResponse } from '@/types';

export const correlationService = {
  /**
   * Main correlation endpoint. Ingests raw alerts, outputs incidents.
   */
  correlate: async (alerts: AlertPayload[]): Promise<CorrelationResult> => {
    const response = await apiClient.post<CorrelationResult>('/alerts/correlate', alerts);
    return response.data;
  },

  /**
   * List incidents from the last run.
   */
  listIncidents: async (): Promise<{ incidents: Incident[]; metrics: any }> => {
    const response = await apiClient.get<{ incidents: Incident[]; metrics: any }>('/incidents');
    return response.data;
  },

  /**
   * Retrieve a specific incident with details.
   */
  getIncident: async (id: string): Promise<Incident & { explanation?: string }> => {
    const response = await apiClient.get<Incident & { explanation?: string }>(`/incidents/${id}`);
    return response.data;
  },

  /**
   * Detect cross-cluster links (upstream common root causes).
   */
  getCrossClusterLinks: async (): Promise<CrossClusterLinksResponse> => {
    const response = await apiClient.get<CrossClusterLinksResponse>('/incidents/cross-cluster-links');
    return response.data;
  },
};
