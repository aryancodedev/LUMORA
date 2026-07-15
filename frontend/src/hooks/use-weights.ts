import { useMutation, useQueryClient } from '@tanstack/react-query';
import { weightService } from '@/services/weight-service';
import type { FusionWeights, AlertPayload } from '@/types';

export function useWeights() {
  const queryClient = useQueryClient();

  const updateWeightsMutation = useMutation({
    mutationFn: (weights: FusionWeights) => weightService.updateWeights(weights),
    onSuccess: (data) => {
      queryClient.setQueryData(['system-status'], (old: any) => {
        if (!old) return old;
        return { ...old, weights: data.weights };
      });
    },
  });

  const optimizeMutation = useMutation({
    mutationFn: (alerts: AlertPayload[]) => weightService.optimize(alerts),
  });

  const optimizeFineMutation = useMutation({
    mutationFn: (alerts: AlertPayload[]) => weightService.optimizeFine(alerts),
  });

  return {
    updateWeights: updateWeightsMutation.mutateAsync,
    isUpdatingWeights: updateWeightsMutation.isPending,
    optimizeWeights: optimizeMutation.mutateAsync,
    isOptimizing: optimizeMutation.isPending,
    optimizeWeightsFine: optimizeFineMutation.mutateAsync,
    isOptimizingFine: optimizeFineMutation.isPending,
  };
}
