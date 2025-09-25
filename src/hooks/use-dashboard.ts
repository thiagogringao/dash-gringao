import { useQuery } from '@tanstack/react-query'

export interface DashboardData {
  totalProdutos: number
  produtosEstoqueBaixo: number
  valorTotalEstoque: number
  estatisticasPorCategoria: Array<{
    categoria_nome: string | null
    _count: { categoria_nome: number }
    _avg: { VALOR_VAREJO: number | null; SALDO_ATUAL: number | null }
  }>
  estatisticasPorMarca: Array<{
    MARCA: string | null
    _count: { MARCA: number }
    _avg: { VALOR_VAREJO: number | null }
  }>
  produtos10MaisCaros: Array<{
    CODIGO_INTERNO: string
    DESCRICAO: string | null
    VALOR_VAREJO: number | null
  }>
  produtos10MaisBaratos: Array<{
    CODIGO_INTERNO: string
    DESCRICAO: string | null
    VALOR_VAREJO: number | null
  }>
}

async function fetchDashboard(): Promise<DashboardData> {
  const response = await fetch('/api/dashboard')
  
  if (!response.ok) {
    throw new Error('Erro ao buscar dados do dashboard')
  }

  return response.json()
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    staleTime: 10 * 60 * 1000, // 10 minutos
  })
}

export interface DashboardMetricas {
  totalClientes: number
  faturamentoTotal: number
  faturamentoMensal: number
  ticketMedio: number
  produtosEstoqueBaixo: number
  vendaHoje: number
  clientesNovos: number
  crescimentoMensal: number
  mesAtual: string
  ultimaCompra: string | null
  top5Produtos: Array<{
    codigo: string
    produto: string
    quantidadeVendida: number
    totalVendas: number
    codigoBarras: string | null
    imagem: string | null
  }>
  evolucaoVendas: Array<{
    mes: number
    ano: number
    total: number
    mesNome: string
  }>
}

async function fetchDashboardMetricas(): Promise<DashboardMetricas> {
  const response = await fetch('/api/dashboard')

  if (!response.ok) {
    throw new Error('Erro ao buscar métricas do dashboard')
  }

  const result = await response.json()
  return result.data || result // Compatibilidade com diferentes formatos de resposta
}

export const useDashboardMetricas = () => {
  return useQuery({
    queryKey: ['dashboard-metricas-mongodb'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/mongodb');
      if (!response.ok) {
        throw new Error('Erro ao buscar métricas do dashboard');
      }
      const data = await response.json();
      return data.metricas || data;
    },
    staleTime: 1 * 60 * 1000, // 1 minuto
    refetchInterval: 10 * 1000, // 10 segundos
  });
};