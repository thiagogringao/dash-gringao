import { useQuery } from '@tanstack/react-query'

export interface AnaliseVendasData {
  periodo: {
    dataInicial: string
    dataFinal: string
    totalDias: number
  }
  metricas: {
    totalVendidoReais: number
    totalBoletas: number
    totalQuantidadeProdutos: number
    totalDesconto: number
    produtosDiferentes: number
    ticketMedio: number
  }
  produtoMaisVendido: {
    codigoProduto: string
    descricao: string
    quantidadeVendida: number
    valorTotalVendido: number
    boletasComProduto: number
  } | null
  vendasPorData: Array<{
    data: string
    boletas: number
    quantidadeProdutos: number
    totalVendido: number
    totalDesconto: number
    produtosDiferentes: number
  }>
  top10Produtos: Array<{
    codigoProduto: string
    descricao: string
    quantidadeVendida: number
    valorTotalVendido: number
    boletasComProduto: number
    precoMedio: number
  }>
}

export function useAnaliseVendas(dataInicial: string, dataFinal: string) {
  return useQuery({
    queryKey: ['analise-vendas', dataInicial, dataFinal],
    queryFn: async (): Promise<AnaliseVendasData> => {
      const params = new URLSearchParams({
        dataInicial,
        dataFinal
      })

      const response = await fetch(`/api/vendas/analise-data?${params}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar análise de vendas')
      }

      return response.json()
    },
    enabled: !!dataInicial && !!dataFinal,
    staleTime: 1000 * 60 * 5, // 5 minutos
    refetchOnWindowFocus: false
  })
}