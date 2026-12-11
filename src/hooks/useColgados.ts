import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import type { Colgado } from '../types';

export function useColgados() {
  return useQuery<Colgado[]>({
    queryKey: ['colgados'],
    queryFn: () => api.get('/api/colgados').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
}
