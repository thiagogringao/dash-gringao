'use client'

import React, { useState, useEffect } from 'react'
import { ProdutoCard } from './produto-card'
import { ProdutoDetailModal } from './produto-detail-modal'
import { ProdutoImageTooltip } from './produto-image-tooltip'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Produto } from '@/types/produto'
import { ChevronLeft, ChevronRight, Grid, List, MoreHorizontal, ArrowUpDown, ArrowUp, ArrowDown, Eye, Package, ChevronsLeft, ChevronsRight } from 'lucide-react'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

type ViewMode = 'grid' | 'list'
type SortField = 'CODIGO_INTERNO' | 'DESCRICAO' | 'VALOR_VAREJO' | 'CUSTO' | 'SALDO_ATUAL'
type SortDirection = 'asc' | 'desc'

interface ProdutosGridProps {
  produtos: Produto[]
  viewMode: 'grid' | 'table'
  searchTerm: string
  sortBy: string
  itemsPerPage?: number
}

export function ProdutosGrid({ 
  produtos, 
  viewMode: initialViewMode, 
  searchTerm, 
  sortBy, 
  itemsPerPage = 200 
}: ProdutosGridProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode === 'grid' ? 'grid' : 'list')
  const [sortField, setSortField] = useState<SortField>('DESCRICAO')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  // Carregar preferência do localStorage
  useEffect(() => {
    const savedViewMode = localStorage.getItem('produtos-view-mode') as ViewMode
    if (savedViewMode && (savedViewMode === 'grid' || savedViewMode === 'list')) {
      setViewMode(savedViewMode)
    }
  }, [])

  // Salvar preferência no localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    localStorage.setItem('produtos-view-mode', mode)
  }

  // Função de ordenação
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  // Função para formatar valores monetários
  const formatCurrency = (value: number | null | undefined) => {
    if (!value) return 'R$ 0,00'
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Função para calcular margem de lucro
  const calculateMargin = (precoVenda: number | null, precoCusto: number | null) => {
    if (!precoVenda || !precoCusto || precoCusto === 0) return 0
    return ((precoVenda - precoCusto) / precoVenda) * 100
  }

  // Aplicar filtros e ordenação nos produtos
  const filteredAndSortedProdutos = produtos
    .filter(produto => {
      // Filtro de busca global
      if (searchTerm) {
        const search = searchTerm.toLowerCase()
        const matchesGlobal =
          produto.CODIGO_INTERNO?.toLowerCase().includes(search) ||
          produto.DESCRICAO?.toLowerCase().includes(search) ||
          produto.categoria_nome?.toLowerCase().includes(search) ||
          produto.FORNECEDOR?.toLowerCase().includes(search)

        if (!matchesGlobal) return false
      }

      return true
    })
    .sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortField) {
        case 'CODIGO_INTERNO':
          aValue = a.CODIGO_INTERNO || ''
          bValue = b.CODIGO_INTERNO || ''
          break
        case 'DESCRICAO':
          aValue = a.DESCRICAO || ''
          bValue = b.DESCRICAO || ''
          break
        case 'VALOR_VAREJO':
          aValue = a.VALOR_VAREJO || 0
          bValue = b.VALOR_VAREJO || 0
          break
        case 'CUSTO':
          aValue = a.CUSTO || 0
          bValue = b.CUSTO || 0
          break
        case 'SALDO_ATUAL':
          aValue = a.SALDO_ATUAL || 0
          bValue = b.SALDO_ATUAL || 0
          break
        default:
          return 0
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase()
        bValue = bValue.toLowerCase()
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

  const totalPages = Math.ceil(filteredAndSortedProdutos.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentProdutos = filteredAndSortedProdutos.slice(startIndex, endIndex)
  


  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const handleViewDetails = (produto: Produto) => {
    setSelectedProduto(produto)
    setIsModalOpen(true)
  }

  return (
    <div className="space-y-4">
      {/* Header com informações e controles */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {viewMode === 'grid' ? (
              <Grid className="h-4 w-4 text-slate-600" />
            ) : (
              <List className="h-4 w-4 text-slate-600" />
            )}
            <span className="text-sm font-medium text-slate-900">
              {filteredAndSortedProdutos.length} produto{filteredAndSortedProdutos.length !== 1 ? 's' : ''}
              {filteredAndSortedProdutos.length !== produtos.length && (
                <span className="text-slate-500 ml-1">
                  (de {produtos.length} total)
                </span>
              )}
            </span>
          </div>

          {totalPages > 1 && (
            <div className="text-sm text-slate-500">
              Página {currentPage} de {totalPages}
            </div>
          )}


        </div>

        <div className="flex items-center gap-4">
          {/* Toggle de visualização */}
          <div className="flex items-center border rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleViewModeChange('grid')}
              className="h-8 px-3"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => handleViewModeChange('list')}
              className="h-8 px-3"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* Controle de itens por página */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Mostrar:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const newItemsPerPage = Number(e.target.value)
                setCurrentPage(1) // Reset para primeira página
                // Aqui você pode chamar uma função para atualizar o itemsPerPage no componente pai
              }}
              className="px-2 py-1 text-sm border rounded"
            >
              <option key="items-50" value={50}>50</option>
              <option key="items-100" value={100}>100</option>
              <option key="items-200" value={200}>200</option>
              <option key="items-500" value={500}>500</option>
            </select>
          </div>
        </div>
      </div>

      {/* Conteúdo baseado no modo de visualização */}
      {viewMode === 'grid' ? (
        <>
          {/* Grid de produtos - otimizado para muitos produtos */}
          <div className="grid gap-2 sm:gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
            {currentProdutos.map((produto, index) => {
              // Garantir que cada produto tenha uma key única válida
              const uniqueKey = produto.CODIGO_INTERNO 
                ? `produto-${produto.CODIGO_INTERNO}` 
                : `produto-fallback-${index}`
              
              return (
                <ProdutoCard
                  key={uniqueKey}
                  produto={produto}
                  onViewDetails={handleViewDetails}
                />
              )
            })}
          </div>

          {/* Empty state - Grid */}
          {filteredAndSortedProdutos.length === 0 && produtos.length > 0 && (
            <div className="text-center py-12">
              <Grid className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-slate-500">
                Tente ajustar os filtros ou termos de busca.
              </p>
            </div>
          )}

          {produtos.length === 0 && (
            <div className="text-center py-12">
              <Grid className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-slate-500">
                Não há produtos cadastrados.
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Tabela de produtos */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort('CODIGO_INTERNO')}
                    >
                      <div className="flex items-center gap-1">
                        Código
                        {sortField === 'CODIGO_INTERNO' && (
                          sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort('DESCRICAO')}
                    >
                      <div className="flex items-center gap-1">
                        Descrição
                        {sortField === 'DESCRICAO' && (
                          sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50 text-right"
                      onClick={() => handleSort('VALOR_VAREJO')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Preço Venda
                        {sortField === 'VALOR_VAREJO' && (
                          sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50 text-right"
                      onClick={() => handleSort('CUSTO')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        Preço Custo
                        {sortField === 'CUSTO' && (
                          sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50 text-center"
                      onClick={() => handleSort('SALDO_ATUAL')}
                    >
                      <div className="flex items-center justify-center gap-1">
                        Estoque
                        {sortField === 'SALDO_ATUAL' && (
                          sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="text-right">Margem</TableHead>
                    <TableHead className="text-center">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentProdutos.map((produto) => {
                    const margin = calculateMargin(produto.VALOR_VAREJO, produto.CUSTO)
                    const isLowStock = (produto.SALDO_ATUAL || 0) <= (produto.ESTOQUE_MINIMO || 0)
                    
                    return (
                      <TableRow 
                        key={produto.CODIGO_INTERNO}
                        className="hover:bg-slate-50"
                      >
                        <TableCell className="font-medium">
                          <ProdutoImageTooltip
                            imageSrc={produto.img ? `/images/produtos/${produto.img}` : null}
                            codigoInterno={formatCodigoWith13Digits(produto.CODIGO_INTERNO)}
                            descricao={produto.DESCRICAO}
                          >
                            {formatCodigoWith13Digits(produto.CODIGO_INTERNO)}
                          </ProdutoImageTooltip>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate" title={produto.DESCRICAO || undefined}>
                            {produto.DESCRICAO}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {produto.categoria_nome || 'Sem categoria'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-slate-600">
                            {produto.FORNECEDOR || 'Não informado'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(produto.VALOR_VAREJO)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(produto.CUSTO)}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span className={isLowStock ? 'text-red-600 font-medium' : ''}>
                              {produto.SALDO_ATUAL || 0}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`font-medium ${
                            margin >= 30 ? 'text-green-600' : 
                            margin >= 15 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {margin.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(produto)}
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Empty state - Lista */}
          {filteredAndSortedProdutos.length === 0 && produtos.length > 0 && (
            <div className="text-center py-12">
              <List className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-slate-500">
                Tente ajustar os filtros ou termos de busca.
              </p>
            </div>
          )}

          {produtos.length === 0 && (
            <div className="text-center py-12">
              <List className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                Nenhum produto encontrado
              </h3>
              <p className="text-slate-500">
                Não há produtos cadastrados.
              </p>
            </div>
          )}
        </>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(1)}
            disabled={currentPage === 1}
          >
            ««
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Números de página */}
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNumber: number

              if (totalPages <= 5) {
                pageNumber = i + 1
              } else if (currentPage <= 3) {
                pageNumber = i + 1
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + i
              } else {
                pageNumber = currentPage - 2 + i
              }

              const isActive = pageNumber === currentPage

              return (
                <Button
                  key={`page-${pageNumber}`}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(pageNumber)}
                  className="w-10"
                >
                  {pageNumber}
                </Button>
              )
            })}

            {totalPages > 5 && currentPage < totalPages - 2 && (
              <React.Fragment key="pagination-end">
                <span key="pagination-dots">
                  <MoreHorizontal className="h-4 w-4 text-slate-400" />
                </span>
                <Button
                  key="pagination-last"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(totalPages)}
                  className="w-10"
                >
                  {totalPages}
                </Button>
              </React.Fragment>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            »»
          </Button>
        </div>
      )}

      {/* Informações adicionais */}
      <div className="text-center text-sm text-slate-500">
        Mostrando {startIndex + 1} a {Math.min(endIndex, filteredAndSortedProdutos.length)} de {filteredAndSortedProdutos.length} produtos
        {filteredAndSortedProdutos.length !== produtos.length && (
          <span className="ml-1">(filtrado de {produtos.length} total)</span>
        )}
      </div>

      {/* Modal de detalhes */}
      <ProdutoDetailModal
        produto={selectedProduto}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedProduto(null)
        }}
      />
    </div>
  )
}