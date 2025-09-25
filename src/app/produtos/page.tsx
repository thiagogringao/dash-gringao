'use client'

import { useState, useCallback, useEffect, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProdutosTable } from '@/components/produtos/produtos-table'
import { ProdutosGrid } from '@/components/produtos/produtos-grid'
import { PredictiveAnalytics } from '@/components/produtos/predictive-analytics'
import type { Produto } from '@/types/produto'
import {
  Search,
  Brain,
  BarChart3,
  TrendingUp,
  Package,
  AlertCircle,
  Loader2,
  Zap
} from 'lucide-react'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string | number): string => {
  return String(codigo).padStart(13, '0')
}

interface ProdutoEstendido extends Produto {
  total_vendido_12m?: number
  qtd_vendas_12m?: number
  ultima_venda?: string
}

// Componente que usa useSearchParams
function ProdutosContent() {
  const searchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProduto, setSelectedProduto] = useState<string>('')
  const [showAnalytics, setShowAnalytics] = useState(false)
  const [activeTab, setActiveTab] = useState('lista')

  // Verificar parâmetros da URL para definir produto e aba
  useEffect(() => {
    const produtoParam = searchParams?.get('produto')
    const tabParam = searchParams?.get('tab')
    
    if (produtoParam) {
      setSelectedProduto(produtoParam)
      setShowAnalytics(true)
    }
    
    if (tabParam && ['lista', 'top-selling', 'analytics'].includes(tabParam)) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  // Buscar produtos com dados de vendas
  const {
    data: produtosData,
    isLoading: produtosLoading,
    error: produtosError
  } = useQuery({
    queryKey: ['produtos-analytics', searchTerm],
    queryFn: async () => {
      let url = '/api/produtos-mongodb?limit=5000'
      if (searchTerm.trim()) {
        url += `&search=${encodeURIComponent(searchTerm.trim())}`
      }
      const response = await fetch(url, {
        // Adicionar headers para otimizar cache
        headers: {
          'Cache-Control': 'max-age=300'
        }
      })
      if (!response.ok) {
        throw new Error('Falha ao carregar produtos')
      }
      const data = await response.json()
      // Os dados já vêm com a estrutura correta da view vw_dprodutos
      return data
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false
  })

  // Função de fetch com timeout customizado
  const fetchWithTimeout = async (url: string, timeout = 30000) => {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)
    
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      })
      clearTimeout(timeoutId)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      return response.json()
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Requisição cancelada por timeout')
      }
      throw error
    }
  }

  // Buscar produtos mais vendidos para recomendações
  const {
    data: topSellers,
    isLoading: loadingTopSellers,
    error: topSellersError
  } = useQuery({
    queryKey: ['top-sellers', 20],
    queryFn: () => fetchWithTimeout('/api/produtos/top-sellers?limit=20', 30000),
    staleTime: 5 * 60 * 1000,
    retry: 2,
    retryDelay: 1000
  })

  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value)
  }, [])

  const handleProdutoSelect = (produto: Produto) => {
    setSelectedProduto(produto.CODIGO_INTERNO || '')
    setShowAnalytics(true)
    setActiveTab('analytics')
  }

  const produtos = produtosData?.produtos || []
  const topProdutosList = topSellers?.topSellers || []

  // Função para formatar valores monetários
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Produtos & Análise Preditiva</h1>
          <p className="text-gray-600 mt-1">
            Gerencie produtos e visualize análises preditivas com IA
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            <Brain className="h-3 w-3 mr-1" />
            IA Ativada
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Zap className="h-3 w-3 mr-1" />
            ML Analytics
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold">
                  {produtosData?.total?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-gray-600">Total de Produtos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold">
                  {topProdutosList.length || '0'}
                </div>
                <p className="text-xs text-gray-600">Top Performers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold">
                  {selectedProduto ? '1' : '0'}
                </div>
                <p className="text-xs text-gray-600">Em Análise</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-gray-600">Algoritmos ML</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar produto por código, nome ou descrição..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              onClick={() => setActiveTab('analytics')}
              disabled={!selectedProduto}
              className="whitespace-nowrap"
            >
              <Brain className="h-4 w-4 mr-2" />
              Análise IA
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="lista">Lista de Produtos</TabsTrigger>
          <TabsTrigger value="top-selling">Mais Vendidos</TabsTrigger>
          <TabsTrigger value="analytics" disabled={!selectedProduto}>
            Análise Preditiva {selectedProduto && `(${selectedProduto})`}
          </TabsTrigger>
        </TabsList>

        {/* Lista de Produtos */}
        <TabsContent value="lista">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Lista de Produtos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {produtosLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin mr-2" />
                  <span>Carregando produtos...</span>
                </div>
              ) : produtosError ? (
                <div className="flex items-center justify-center p-8 text-red-600">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  <span>Erro ao carregar produtos: {(produtosError as Error).message}</span>
                </div>
              ) : (
                <ProdutosGrid
                  produtos={produtos}
                  viewMode="grid"
                  searchTerm={searchTerm}
                  sortBy="total_vendido_12m"
                  itemsPerPage={200}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Produtos Mais Vendidos */}
        <TabsContent value="top-selling">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Produtos Mais Vendidos (12 meses)</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTopSellers ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin mr-2" />
                  <span>Carregando produtos mais vendidos...</span>
                </div>
              ) : topSellersError ? (
                <div className="flex items-center justify-center p-8 text-red-600">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  <span>Erro ao carregar produtos mais vendidos: {(topSellersError as Error).message}</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {topProdutosList.map((produto: any, index: number) => (
                    <Card
                      key={produto.codigo_produto || index}
                      className="hover:shadow-lg cursor-pointer transition-all duration-300 hover:scale-105 relative overflow-hidden"
                      onClick={() => handleProdutoSelect(produto)}
                    >
                      {/* Ranking Badge */}
                      <div className="absolute top-2 left-2 z-10">
                        <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-sm font-bold shadow-lg">
                          {produto.ranking || index + 1}
                        </div>
                      </div>

                      {/* Product Image */}
                      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        {produto.imagem ? (
                          <img
                            src={produto.imagem}
                            alt={produto.descricao || 'Produto'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`${produto.imagem ? 'hidden' : 'flex'} flex-col items-center justify-center text-gray-400`}>
                          <Package className="h-16 w-16 mb-2" />
                          <span className="text-sm font-medium">Sem Imagem</span>
                        </div>
                      </div>

                      <CardContent className="p-4">
                        {/* Product Title */}
                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3rem]">
                          {produto.descricao || 'Produto sem descrição'}
                        </h3>

                        {/* Product Code */}
                        <div className="text-xs text-gray-500 mb-3 font-mono">
                          Código: {formatCodigoWith13Digits(produto.codigo_produto)}
                        </div>

                        {/* Category and Brand Badges */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {produto.categoria && (
                            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                              {produto.categoria}
                            </Badge>
                          )}
                          {produto.marca && (
                            <Badge variant="outline" className="text-xs">
                              {produto.marca}
                            </Badge>
                          )}
                        </div>

                        {/* Revenue */}
                        <div className="mb-3">
                          <div className="text-lg font-bold text-green-600">
                            {formatCurrency(produto.receita_total || 0)}
                          </div>
                          <div className="text-xs text-gray-500">Receita Total</div>
                        </div>

                        {/* Sales Info */}
                        <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                          <div>
                            <div className="font-semibold text-gray-900">
                              {produto.total_vendido || 0}
                            </div>
                            <div className="text-xs text-gray-500">Unidades</div>
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {formatCurrency(produto.preco_venda || 0)}
                            </div>
                            <div className="text-xs text-gray-500">Preço</div>
                          </div>
                        </div>

                        {/* Average Ticket */}
                        {produto.ticket_medio && (
                          <div className="pt-2 border-t border-gray-100">
                            <div className="text-sm font-medium text-blue-600">
                              {formatCurrency(produto.ticket_medio)}
                            </div>
                            <div className="text-xs text-gray-500">Ticket Médio</div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                  {topProdutosList.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                      <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <h3 className="text-lg font-medium mb-2">Nenhum produto encontrado</h3>
                      <p className="text-sm">Não há produtos com vendas no período selecionado</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Análise Preditiva */}
        <TabsContent value="analytics">
          {selectedProduto ? (
            <PredictiveAnalytics codigoProduto={selectedProduto} />
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Selecione um produto para análise</h3>
                <p className="text-gray-600 mb-6">
                  Escolha um produto da lista para visualizar análises preditivas com IA
                </p>
                <Button onClick={() => setActiveTab('lista')} variant="outline">
                  <Package className="h-4 w-4 mr-2" />
                  Ver Lista de Produtos
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Componente principal com Suspense
export default function ProdutosPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin mr-2" />
          <span>Carregando página de produtos...</span>
        </div>
      </div>
    }>
      <ProdutosContent />
    </Suspense>
  )
}