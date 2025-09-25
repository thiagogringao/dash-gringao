import { useQuery } from '@tanstack/react-query'

// Hook otimizado para métricas do dashboard
export const useDashboardMetricasOtimizado = () => {
  return useQuery({
    queryKey: ['dashboard-metricas-otimizado-mongodb'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/mongodb');
      if (!response.ok) {
        throw new Error('Erro ao buscar métricas otimizadas');
      }
      const data = await response.json();
      return data.metricas || data;
    },
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: 5 * 1000, // 5 segundos
  });
};

// Hook otimizado para produtos com paginação
export function useProdutosOtimizado(page: number = 1, limit: number = 50, search: string = '') {
  return useQuery({
    queryKey: ['produtos-otimizado', page, limit, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search })
      })

      const response = await fetch(`/api/produtos-otimizados?${params}`)
      if (!response.ok) {
        throw new Error('Erro ao buscar produtos')
      }
      return response.json()
    },
    staleTime: 2 * 60 * 1000, // 2 minutos
    refetchOnWindowFocus: false,
    retry: 2
  })
}

// Hook otimizado para vendas de hoje
export const useVendasHojeOtimizado = () => {
  return useQuery({
    queryKey: ['vendas-hoje-otimizado-mongodb'],
    queryFn: async () => {
      const response = await fetch('/api/vendas/mongodb');
      if (!response.ok) {
        throw new Error('Erro ao buscar vendas de hoje');
      }
      const data = await response.json();
      return data.vendas || data;
    },
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: 5 * 1000, // 5 segundos
  });
};