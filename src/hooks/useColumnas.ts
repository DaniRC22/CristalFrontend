import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import type { Columna } from '../types';

export function useColumnas() {
  return useQuery<Columna[]>({
    queryKey: ['columnas'],
    queryFn: () => api.get('/api/colgados').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
}
