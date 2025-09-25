'use client'

import { useQuery } from '@tanstack/react-query'
import type { ClienteListaResponse, FiltrosCliente } from '@/types/cliente'

interface UseClientesParams extends FiltrosCliente {
  page?: number
  limit?: number
  orderBy?: 'nome' | 'total_comprado' | 'categoria'
  // Filtros por coluna específica
  cpfCnpj?: string
  telefone?: string
  email?: string
  bairro?: string
  statusAtivo?: boolean
}

export function useClientes(params: UseClientesParams = {}) {
  const {
    page = 1,
    limit = 20,
    orderBy,
    nome,
    cidade,
    uf,
    ativo,
    categoria,
    valorMinimo,
    valorMaximo,
    dataInicioUltimaCompra,
    dataFimUltimaCompra,
    temContato,
    temEmail,
    // Filtros por coluna específica
    cpfCnpj,
    telefone,
    email,
    bairro,
    statusAtivo
  } = params

  return useQuery<ClienteListaResponse>({
    queryKey: [
      'clientes',
      page,
      limit,
      orderBy,
      nome,
      cidade,
      uf,
      ativo,
      categoria,
      valorMinimo,
      valorMaximo,
      dataInicioUltimaCompra,
      dataFimUltimaCompra,
      temContato,
      temEmail,
      cpfCnpj,
      telefone,
      email,
      bairro,
      statusAtivo
    ],
    queryFn: async () => {
      const searchParams = new URLSearchParams()

      // Parâmetros de paginação
      searchParams.set('page', page.toString())
      searchParams.set('limit', limit.toString())

      // Ordenação
      if (orderBy) searchParams.set('orderBy', orderBy)

      // Filtros opcionais
      if (nome) searchParams.set('nome', nome)
      if (cidade) searchParams.set('cidade', cidade)
      if (uf) searchParams.set('uf', uf)
      if (ativo !== undefined && ativo !== null) searchParams.set('ativo', ativo.toString())
      if (categoria) searchParams.set('categoria', categoria)
      if (valorMinimo !== undefined) searchParams.set('valorMinimo', valorMinimo.toString())
      if (valorMaximo !== undefined) searchParams.set('valorMaximo', valorMaximo.toString())
      if (dataInicioUltimaCompra) searchParams.set('dataInicioUltimaCompra', dataInicioUltimaCompra)
      if (dataFimUltimaCompra) searchParams.set('dataFimUltimaCompra', dataFimUltimaCompra)
      if (temContato !== undefined && temContato !== null) searchParams.set('temContato', temContato.toString())
      if (temEmail !== undefined && temEmail !== null) searchParams.set('temEmail', temEmail.toString())

      // Filtros por coluna específica
      if (cpfCnpj) searchParams.set('cpfCnpj', cpfCnpj)
      if (telefone) searchParams.set('telefone', telefone)
      if (email) searchParams.set('email', email)
      if (bairro) searchParams.set('bairro', bairro)
      if (statusAtivo !== undefined && statusAtivo !== null) searchParams.set('statusAtivo', statusAtivo.toString())

      const response = await fetch(`/api/clientes?${searchParams.toString()}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar clientes')
      }

      return response.json()
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
    refetchOnWindowFocus: false,
    retry: 2
  })
}

export function useClienteDetalhado(codigoCliente: string | null) {
  return useQuery({
    queryKey: ['cliente-detalhado', codigoCliente],
    queryFn: async () => {
      if (!codigoCliente) throw new Error('Código do cliente é obrigatório')

      const response = await fetch(`/api/clientes/${codigoCliente}/detalhado`)

      if (!response.ok) {
        throw new Error('Erro ao buscar detalhes do cliente')
      }

      return response.json()
    },
    enabled: !!codigoCliente,
    staleTime: 1000 * 60 * 2, // 2 minutos
    refetchOnWindowFocus: false
  })
}

export function useClienteStats() {
  return useQuery({
    queryKey: ['cliente-stats'],
    queryFn: async () => {
      const response = await fetch('/api/clientes/stats')

      if (!response.ok) {
        throw new Error('Erro ao buscar estatísticas dos clientes')
      }

      return response.json()
    },
    staleTime: 1000 * 60 * 10, // 10 minutos
    refetchOnWindowFocus: false
  })
}