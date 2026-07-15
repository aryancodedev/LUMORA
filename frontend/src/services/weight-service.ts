import { apiClient } from '@/lib/api-client';
import type { FusionWeights, WeightUpdateResponse, OptimizationResult, FineOptimizationResult, AlertPayload } from '@/types';

export const weightService = {
  /**
   * Update active weights.
   */
  updateWeights: async (weights: FusionWeights): Promise<WeightUpdateResponse> => {
    const response = await apiClient.put<WeightUpdateResponse>('/config/weights', weights);
    return response.data;
  },

  /**
   * Run coarse weight optimization.
   */
  optimize: async (alerts: AlertPayload[]): Promise<OptimizationResult> => {
    const response = await apiClient.post<OptimizationResult>('/weights/optimize', alerts);
    return response.data;
  },

  /**
   * Run fine-grained weight optimization with 3D heatmap data.
   */
  optimizeFine: async (alerts: AlertPayload[]): Promise<FineOptimizationResult> => {
    const response = await apiClient.post<FineOptimizationResult>('/weights/optimize-fine', alerts);
    return response.data;
  },
};
