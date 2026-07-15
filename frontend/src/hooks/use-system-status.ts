import { useQuery } from '@tanstack/react-query';
import { systemService } from '@/services/system-service';
import { STATUS_POLL_INTERVAL } from '@/config/constants';

export function useSystemStatus() {
  const query = useQuery({
    queryKey: ['system-status'],
    queryFn: () => systemService.getStatus(),
    refetchInterval: STATUS_POLL_INTERVAL,
  });

  return {
    status: query.data || null,
    isLoading: query.isLoading,
    error: query.error,
  };
}
