import { useQuery } from '@tanstack/react-query'
import type { ProdutoFilters, PaginatedResponse, Produto } from '@/types/produto'

async function fetchProdutos(
  page: number = 1,
  limit: number = 20,
  filters?: ProdutoFilters
): Promise<PaginatedResponse<Produto>> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  })

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString())
      }
    })
  }

  const response = await fetch(`/api/produtos?${params}`)
  
  if (!response.ok) {
    throw new Error('Erro ao buscar produtos')
  }

  return response.json()
}

export function useProdutos(
  page: number = 1,
  limit: number = 20,
  filters?: ProdutoFilters
) {
  return useQuery({
    queryKey: ['produtos', page, limit, filters],
    queryFn: () => fetchProdutos(page, limit, filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  })
}

async function fetchProduto(codigo: string): Promise<Produto> {
  const response = await fetch(`/api/produtos/${codigo}`)
  
  if (!response.ok) {
    throw new Error('Erro ao buscar produto')
  }

  return response.json()
}

export function useProduto(codigo: string) {
  return useQuery({
    queryKey: ['produto', codigo],
    queryFn: () => fetchProduto(codigo),
    enabled: !!codigo,
  })
}

async function fetchCategorias(): Promise<string[]> {
  const response = await fetch('/api/produtos/categorias')

  if (!response.ok) {
    throw new Error('Erro ao buscar categorias')
  }

  const data = await response.json()
  return data.categorias || []
}

export function useCategorias() {
  return useQuery({
    queryKey: ['categorias'],
    queryFn: fetchCategorias,
    staleTime: 10 * 60 * 1000, // 10 minutos - categorias mudam pouco
  })
}

async function fetchFornecedores(): Promise<string[]> {
  const response = await fetch('/api/produtos/fornecedores')

  if (!response.ok) {
    throw new Error('Erro ao buscar fornecedores')
  }

  const data = await response.json()
  return data.data || []
}

export function useFornecedores() {
  return useQuery({
    queryKey: ['fornecedores'],
    queryFn: fetchFornecedores,
    staleTime: 10 * 60 * 1000, // 10 minutos - fornecedores mudam pouco
  })
}