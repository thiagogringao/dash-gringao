import { useQuery } from '@tanstack/react-query'

interface HistoricoMensal {
  ano: number
  mes: number
  mesNome: string
  mesAno: string
  totalVendas: number
  quantidadeTotal: number
  faturamentoTotal: number
  precoMedio: number
  primeiraVenda: Date | null
  ultimaVenda: Date | null
}

interface TopCliente {
  codigoCliente: string
  nomeCliente: string
  totalCompras: number
  quantidadeComprada: number
  valorTotalComprado: number
  ultimaCompra: string | null
}

interface EstatisticasGerais {
  totalVendas: number
  quantidadeTotal: number
  faturamentoTotal: number
  precoMedio: number
  primeiraVenda: string | null
  ultimaVenda: string | null
  diasComVenda: number
}

interface ProdutoHistoricoResponse {
  codigoProduto: string
  periodo: string
  historicoMensal: HistoricoMensal[]
  estatisticasGerais: EstatisticasGerais
  topClientes: TopCliente[]
  geradoEm: string
  cached?: boolean
  timestamp?: string
}

export function useProdutoHistorico(codigoProduto: string | null) {
  return useQuery<ProdutoHistoricoResponse>({
    queryKey: ['produto-historico', codigoProduto],
    queryFn: async () => {
      if (!codigoProduto) {
        throw new Error('Código do produto é obrigatório')
      }

      const response = await fetch(`/api/produtos/${encodeURIComponent(codigoProduto)}/historico`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Erro HTTP: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    enabled: !!codigoProduto,
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: false,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  })
}