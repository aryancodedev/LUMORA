import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { correlationService } from '@/services/correlation-service';
import type { AlertPayload } from '@/types';

export function useCorrelation() {
  const queryClient = useQueryClient();

  const correlateMutation = useMutation({
    mutationFn: (alerts: AlertPayload[]) => correlationService.correlate(alerts),
    onSuccess: () => {
      // Invalidate current incident queries to reload
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['cross-cluster-links'] });
    },
  });

  const incidentsQuery = useQuery({
    queryKey: ['incidents'],
    queryKeyHashFn: () => 'incidents',
    queryFn: () => correlationService.listIncidents(),
    staleTime: 5000,
  });

  const crossClusterLinksQuery = useQuery({
    queryKey: ['cross-cluster-links'],
    queryFn: () => correlationService.getCrossClusterLinks(),
    staleTime: 10000,
  });

  return {
    correlate: correlateMutation.mutateAsync,
    isCorrelating: correlateMutation.isPending,
    correlationError: correlateMutation.error,
    incidents: incidentsQuery.data?.incidents || [],
    metrics: incidentsQuery.data?.metrics || null,
    isLoadingIncidents: incidentsQuery.isLoading,
    crossClusterLinks: crossClusterLinksQuery.data?.links || [],
    isLoadingLinks: crossClusterLinksQuery.isLoading,
  };
}
