'use client'

import { useQuery } from '@tanstack/react-query'

interface ClienteHistoricoParams {
  codigoCliente: string
  limite?: number
  periodo?: number // meses
}

interface CompraRecente {
  data: Date
  boleta: string
  produto: string
  codigoProduto: string
  quantidade: number
  valorUnitario: number
  valorSubtotal: number
  valorDesconto: number
  valorTotal: number
  operador: string
}

interface ProdutoMaisComprado {
  codigoProduto: string
  produto: string
  quantidadeTotal: number
  vezesComprado: number
  valorTotal: number
  precoMedio: number
}

interface CompraMensal {
  ano: number
  mes: number
  periodo: string
  totalCompras: number
  totalItens: number
  quantidadeTotal: number
  valorTotal: number
}

interface EstatisticasCliente {
  totalCompras: number
  totalItens: number
  quantidadeTotal: number
  valorTotalCompras: number
  ticketMedio: number
  primeiraCompra: Date | null
  ultimaCompra: Date | null
  diasComCompra: number
}

interface ClienteHistoricoResponse {
  codigoCliente: string
  periodo: number
  estatisticas: EstatisticasCliente
  comprasRecentes: CompraRecente[]
  produtosMaisComprados: ProdutoMaisComprado[]
  compraPorMes: CompraMensal[]
  cached?: boolean
  timestamp: string
}

async function fetchClienteHistorico({
  codigoCliente,
  limite = 50,
  periodo = 12
}: ClienteHistoricoParams): Promise<ClienteHistoricoResponse> {
  const url = new URL(`/api/clientes/${codigoCliente}/historico`, window.location.origin)

  if (limite !== 50) url.searchParams.set('limite', limite.toString())
  if (periodo !== 12) url.searchParams.set('periodo', periodo.toString())

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error(`Erro ao buscar histórico do cliente: ${response.status}`)
  }

  return response.json()
}

export function useClienteHistorico({
  codigoCliente,
  limite = 50,
  periodo = 12
}: ClienteHistoricoParams) {
  return useQuery({
    queryKey: ['cliente-historico', codigoCliente, limite, periodo],
    queryFn: () => fetchClienteHistorico({ codigoCliente, limite, periodo }),
    enabled: !!codigoCliente,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 30 * 60 * 1000,   // 30 minutos
    retry: 2,
    refetchOnWindowFocus: false
  })
}

export type {
  ClienteHistoricoResponse,
  CompraRecente,
  ProdutoMaisComprado,
  CompraMensal,
  EstatisticasCliente
}