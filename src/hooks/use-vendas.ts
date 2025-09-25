'use client'

import { useQuery } from '@tanstack/react-query'
import type { VendasMetricas } from '@/types/vendas'

async function fetchVendasMetricas(data?: string): Promise<VendasMetricas> {
  const params = new URLSearchParams()
  if (data) {
    params.append('data', data)
  }

  // Buscar dados com comparativos
  const response = await fetch(`/api/vendas/comparativos?${params}`)

  if (!response.ok) {
    throw new Error('Erro ao buscar métricas de vendas')
  }

  const result = await response.json()

  // Verificar se temos dados válidos
  if (!result.success || !result.vendas) {
    throw new Error('Dados de vendas não encontrados')
  }

  // Converter dados do MongoDB para o formato esperado
  const convertedData = {
    totalVendas: result.vendas.totalVendas || 0,
    ticketMedio: result.vendas.ticketMedio || 0,
    quantidadeVendas: result.vendas.quantidadeVendas || 0,
    margemLucro: result.vendas.margemLucro || 0,
    totalDescontos: result.vendas.totalDescontos || 0,

    // Comparativos agora são calculados na API
    crescimentoDiario: result.comparativos?.crescimentoDiario?.percentual || 0,
    crescimentoMensal: result.comparativos?.crescimentoMensal?.percentual || 0,

    comparativoAnoAnterior: {
      mesmodia: result.comparativos?.crescimentoAnual?.valorAnoPassado || 0,
      crescimento: result.comparativos?.crescimentoAnual?.percentual || 0
    },

    // Dados extras para debug se necessário
    _debug: result.debug
  }

  return convertedData
}

async function fetchVendasPeriodo(tipo: 'mes' | 'ano', mes?: number, ano?: number): Promise<VendasMetricas> {
  const params = new URLSearchParams()
  params.append('tipo', tipo)

  if (ano) {
    params.append('ano', ano.toString())
  }

  if (tipo === 'mes' && mes) {
    params.append('mes', mes.toString())
  }

  const response = await fetch(`/api/vendas/periodo?${params}`)

  if (!response.ok) {
    throw new Error('Erro ao buscar métricas de período')
  }

  const data = await response.json()

  // Converter dados da API de período para o formato esperado pelo componente
  return {
    totalVendas: data.totalVendas || 0,
    ticketMedio: data.ticketMedio || 0,
    quantidadeVendas: data.quantidadeVendas || 0,
    margemLucro: data.margemLucro || 0,
    totalDescontos: data.totalDescontos || 0,

    // Mapear comparativos da nova estrutura
    crescimentoDiario: 0, // Não aplicável para período
    crescimentoMensal: data.comparativos?.crescimentoMensal || 0,

    comparativoAnoAnterior: {
      mesmodia: data.comparativos?.comparativoAnoAnterior?.mesmodia || 0,
      crescimento: data.comparativos?.crescimentoAnual || 0
    }
  }
}

export function useVendasMetricas(data?: string) {
  return useQuery({
    queryKey: ['vendas-metricas', data],
    queryFn: () => fetchVendasMetricas(data),
    staleTime: 1 * 60 * 1000, // 1 minuto
    refetchInterval: 30 * 1000, // Atualizar a cada 30 segundos
  })
}

async function fetchComparacaoPeriodos(
  tipo1: 'dia' | 'mes' | 'ano', 
  tipo2: 'dia' | 'mes' | 'ano',
  data1?: string, 
  mes1?: number, 
  ano1?: number,
  data2?: string, 
  mes2?: number, 
  ano2?: number
): Promise<any> {
  const params = new URLSearchParams()
  
  // Período 1
  params.append('tipo1', tipo1)
  if (tipo1 === 'dia' && data1) params.append('data1', data1)
  if ((tipo1 === 'mes' || tipo1 === 'ano') && ano1) params.append('ano1', ano1.toString())
  if (tipo1 === 'mes' && mes1) params.append('mes1', mes1.toString())
  
  // Período 2
  params.append('tipo2', tipo2)
  if (tipo2 === 'dia' && data2) params.append('data2', data2)
  if ((tipo2 === 'mes' || tipo2 === 'ano') && ano2) params.append('ano2', ano2.toString())
  if (tipo2 === 'mes' && mes2) params.append('mes2', mes2.toString())
  
  const response = await fetch(`/api/vendas/comparar-periodo?${params}`)
  
  if (!response.ok) {
    throw new Error('Erro ao buscar comparação de períodos')
  }
  
  return response.json()
}

export function useVendasPeriodo(tipo: 'mes' | 'ano', mes?: number, ano?: number) {
  return useQuery({
    queryKey: ['vendas-periodo', tipo, mes, ano],
    queryFn: () => fetchVendasPeriodo(tipo, mes, ano),
    enabled: (tipo === 'mes' && mes !== undefined && ano !== undefined) || (tipo === 'ano' && ano !== undefined),
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}

export function useComparacaoPeriodos(
  tipo1: 'dia' | 'mes' | 'ano',
  tipo2: 'dia' | 'mes' | 'ano',
  data1?: string,
  mes1?: number,
  ano1?: number,
  data2?: string,
  mes2?: number,
  ano2?: number
) {
  // Validação se o período 1 está completo
  const periodo1Valido = 
    (tipo1 === 'dia' && !!data1) || 
    (tipo1 === 'mes' && !!mes1 && !!ano1) || 
    (tipo1 === 'ano' && !!ano1)
  
  // Validação se o período 2 está completo  
  const periodo2Valido = 
    (tipo2 === 'dia' && !!data2) || 
    (tipo2 === 'mes' && !!mes2 && !!ano2) || 
    (tipo2 === 'ano' && !!ano2)

  return useQuery({
    queryKey: ['comparacao-periodos', tipo1, data1, mes1, ano1, tipo2, data2, mes2, ano2],
    queryFn: () => fetchComparacaoPeriodos(tipo1, tipo2, data1, mes1, ano1, data2, mes2, ano2),
    enabled: periodo1Valido && periodo2Valido,
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}