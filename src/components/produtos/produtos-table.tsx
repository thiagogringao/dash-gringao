'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  createColumnHelper,
  flexRender,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatCurrency, formatNumber, truncateText } from '@/lib/utils'
import type { Produto } from '@/types/produto'
import { Search, ChevronUp, ChevronDown, AlertTriangle, Package, Filter, X, Check, ChevronDown as ChevronDownIcon, Grid, List, LayoutGrid, Download } from 'lucide-react'
import { ProdutoImageTooltip } from './produto-image-tooltip'
import { ProdutosGrid } from './produtos-grid'
import { ProdutoActionCombobox } from './produto-action-combobox'
import { useCategorias, useFornecedores } from '@/hooks/use-produtos'

interface ProdutosTableProps {
  produtos: Produto[]
  loading?: boolean
  onFilterChange?: (search: string, categoria: string, fornecedor: string) => void
}

const columnHelper = createColumnHelper<Produto>()

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

export function ProdutosTable({ produtos, loading = false, onFilterChange }: ProdutosTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [categoriaFilter, setCategoriaFilter] = useState('TODAS')
  const [fornecedorFilter, setFornecedorFilter] = useState('')

  // Forçar modo cards apenas
  const viewMode = 'cards'

  // Estados temporários para os filtros (antes de aplicar)
  const [tempSearch, setTempSearch] = useState('')
  const [tempCategorias, setTempCategorias] = useState<string[]>([])
  const [tempFornecedores, setTempFornecedores] = useState<string[]>([])
  const [isCategoriaDropdownOpen, setIsCategoriaDropdownOpen] = useState(false)
  const [isFornecedorDropdownOpen, setIsFornecedorDropdownOpen] = useState(false)
  
  // Estado para forçar re-render quando tags mudarem
  const [tagUpdateTrigger, setTagUpdateTrigger] = useState(0)

  // Refs para fechar dropdowns quando clicar fora
  const categoriaDropdownRef = useRef<HTMLDivElement>(null)
  const fornecedorDropdownRef = useRef<HTMLDivElement>(null)

  // Buscar categorias e fornecedores disponíveis
  const { data: categorias = [], isLoading: loadingCategorias } = useCategorias()
  const { data: fornecedores = [], isLoading: loadingFornecedores } = useFornecedores()

  // Fechar dropdowns quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoriaDropdownRef.current && !categoriaDropdownRef.current.contains(event.target as Node)) {
        setIsCategoriaDropdownOpen(false)
      }
      if (fornecedorDropdownRef.current && !fornecedorDropdownRef.current.contains(event.target as Node)) {
        setIsFornecedorDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Função para aplicar os filtros
  const applyFilters = () => {
    setGlobalFilter(tempSearch)
    setCategoriaFilter(tempCategorias.length > 0 ? tempCategorias.join(',') : 'TODAS')
    setFornecedorFilter(tempFornecedores.length > 0 ? tempFornecedores.join(',') : '')

    if (onFilterChange) {
      const categoria = tempCategorias.length > 0 ? tempCategorias.join(',') : ''
      const fornecedor = tempFornecedores.length > 0 ? tempFornecedores.join(',') : ''
      onFilterChange(tempSearch, categoria, fornecedor)
    }
  }

  // Função para limpar os filtros
  const clearFilters = () => {
    setTempSearch('')
    setTempCategorias([])
    setTempFornecedores([])
    setGlobalFilter('')
    setCategoriaFilter('TODAS')
    setFornecedorFilter('')
    if (onFilterChange) {
      onFilterChange('', '', '')
    }
  }

  // Função para obter a cor da linha baseada nas tags ativas
  const getRowBackgroundColor = (produto: Produto) => {
    const tags = JSON.parse(localStorage.getItem(`produto_tags_${produto.CODIGO_INTERNO}`) || '{}')
    const activeTags = []
    
    if (tags.photo) activeTags.push('photo')
    if (tags.price) activeTags.push('price')
    if (tags.delete) activeTags.push('delete')
    
    if (activeTags.length === 0) return ''
    
    // Uma tag ativa
    if (activeTags.length === 1) {
      switch (activeTags[0]) {
        case 'photo': return 'bg-orange-50 border-orange-100'
        case 'price': return 'bg-yellow-50 border-yellow-100'
        case 'delete': return 'bg-red-50 border-red-100'
        default: return ''
      }
    }
    
    // Múltiplas tags - usar gradiente ou cor mista
    if (activeTags.length === 2) {
      if (activeTags.includes('photo') && activeTags.includes('price')) {
        return 'bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-100'
      }
      if (activeTags.includes('photo') && activeTags.includes('delete')) {
        return 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-100'
      }
      if (activeTags.includes('price') && activeTags.includes('delete')) {
        return 'bg-gradient-to-r from-yellow-50 to-red-50 border-yellow-100'
      }
    }
    
    // Três tags ativas
    if (activeTags.length === 3) {
      return 'bg-gradient-to-r from-orange-50 via-yellow-50 to-red-50 border-orange-100'
    }
    
    return ''
  }

  // Função para exportar códigos dos produtos filtrados
  const exportarCodigos = () => {
    // Obter produtos filtrados aplicando os mesmos filtros
    let produtosFiltrados = produtos

    // Debug inicial
    console.log('Produtos totais:', produtos.length)
    console.log('Filtros ativos:', { globalFilter, categoriaFilter, fornecedorFilter })

    // Aplicar filtro de busca
    if (globalFilter) {
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.CODIGO_INTERNO.toLowerCase().includes(globalFilter.toLowerCase()) ||
        (produto.DESCRICAO && produto.DESCRICAO.toLowerCase().includes(globalFilter.toLowerCase()))
      )
      console.log('Após filtro de busca:', produtosFiltrados.length)
    }

    // Aplicar filtro de categoria
    if (categoriaFilter && categoriaFilter !== 'TODAS') {
      const categorias = categoriaFilter.split(',')
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.categoria_nome && categorias.includes(produto.categoria_nome)
      )
      console.log('Após filtro de categoria:', produtosFiltrados.length)
    }

    // Aplicar filtro de fornecedor
    if (fornecedorFilter) {
      const fornecedores = fornecedorFilter.split(',')
      produtosFiltrados = produtosFiltrados.filter(produto =>
        produto.FORNECEDOR && fornecedores.includes(produto.FORNECEDOR)
      )
      console.log('Após filtro de fornecedor:', produtosFiltrados.length)
    }

    // Extrair apenas os códigos
    const codigos = produtosFiltrados.map(produto => produto.CODIGO_INTERNO)
    console.log('Códigos a exportar:', codigos.length)

    // Verificar se há códigos para exportar
    if (codigos.length === 0) {
      alert('Nenhum produto encontrado com os filtros aplicados!')
      return
    }

    // Criar conteúdo do arquivo
    const conteudo = codigos.join(', ')

    // Criar e baixar arquivo
    const blob = new Blob([conteudo], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url

    // Nome do arquivo com timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
    const nomeArquivo = `codigos-produtos-${timestamp}.txt`
    link.download = nomeArquivo

    // Fazer o download
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    console.log(`Arquivo ${nomeArquivo} baixado com ${codigos.length} códigos`)
  }

  // Função para alternar categoria na seleção múltipla
  const toggleCategoria = (categoria: string) => {
    setTempCategorias(prev => {
      if (prev.includes(categoria)) {
        return prev.filter(c => c !== categoria)
      } else {
        return [...prev, categoria]
      }
    })
  }

  // Função para alternar fornecedor na seleção múltipla
  const toggleFornecedor = (fornecedor: string) => {
    setTempFornecedores(prev => {
      if (prev.includes(fornecedor)) {
        return prev.filter(f => f !== fornecedor)
      } else {
        return [...prev, fornecedor]
      }
    })
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor('CODIGO_INTERNO', {
        header: 'Código',
        cell: (info) => (
          <ProdutoImageTooltip
            imageSrc={info.row.original.img}
            codigoInterno={info.getValue()}
            descricao={info.row.original.DESCRICAO}
          >
            <span className="font-mono text-sm font-medium hover:text-slate-700 hover:underline">
              {formatCodigoWith13Digits(info.getValue())}
            </span>
          </ProdutoImageTooltip>
        ),
      }),
      columnHelper.accessor('DESCRICAO', {
        header: 'Descrição',
        cell: (info) => (
          <div className="max-w-xs">
            <span className="text-sm font-medium" title={info.getValue() || 'N/A'}>
              {truncateText(info.getValue(), 40)}
            </span>
          </div>
        ),
      }),
      columnHelper.accessor('categoria_nome', {
        header: 'Categoria',
        cell: (info) => (
          <span className="text-sm text-slate-600">
            {truncateText(info.getValue(), 25)}
          </span>
        ),
      }),
      columnHelper.accessor('VALOR_REVENDA', {
        header: 'Preço Revenda',
        cell: (info) => (
          <span className="font-medium text-green-600">
            {formatCurrency(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('CUSTO', {
        header: 'Custo',
        cell: (info) => (
          <span className="font-medium text-red-600">
            {formatCurrency(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('SALDO_ATUAL', {
        header: 'Estoque',
        cell: (info) => {
          const saldo = info.getValue()
          // Como a API não retorna ESTOQUE_MINIMO, vamos usar um valor padrão ou remover a validação
          const isLowStock = saldo !== null && saldo <= 5 // Usando 5 como estoque mínimo padrão

          return (
            <div className="flex items-center gap-2">
              {isLowStock && (
                <AlertTriangle className="h-4 w-4 text-red-500" />
              )}
              <span className={`font-medium ${isLowStock ? 'text-red-600' : 'text-slate-900'}`}>
                {formatNumber(saldo)}
              </span>
            </div>
          )
        },
      }),
      columnHelper.accessor('FORNECEDOR', {
        header: 'Fornecedor',
        cell: (info) => (
          <span className="text-sm text-slate-600">
            {truncateText(info.getValue(), 25)}
          </span>
        ),
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Ações',
        cell: (info) => (
          <ProdutoActionCombobox
            produto={info.row.original}
            onAnalyticClick={(produto) => {
              console.log('Análise preditiva para:', produto.CODIGO_INTERNO)
              // TODO: Implementar redirecionamento para análise preditiva
            }}
            onPhotoTagToggle={(produto) => {
              console.log('Tag foto para', produto.CODIGO_INTERNO)
              // Forçar re-render da tabela para atualizar cores
              setTagUpdateTrigger(prev => prev + 1)
            }}
            onPriceTagToggle={(produto) => {
              console.log('Tag preço para', produto.CODIGO_INTERNO)
              // Forçar re-render da tabela para atualizar cores
              setTagUpdateTrigger(prev => prev + 1)
            }}
            onDeleteTagToggle={(produto) => {
              console.log('Tag deletar para', produto.CODIGO_INTERNO)
              // Forçar re-render da tabela para atualizar cores
              setTagUpdateTrigger(prev => prev + 1)
            }}
            onRowColorChange={() => {
              // Forçar re-render da tabela quando as cores mudarem
              setTagUpdateTrigger(prev => prev + 1)
            }}
          />
        ),
      }),
    ],
    [tagUpdateTrigger]
  )

  const table = useReactTable({
    data: produtos,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      pagination: {
        pageSize: 50,
      },
    },
  })

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Produtos</CardTitle>
          <CardDescription>Carregando produtos...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-200 animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Produtos ({produtos.length})
            </CardTitle>
            <CardDescription>
              Listagem completa dos produtos da view vw_dprodutos
            </CardDescription>
          </div>

          {/* Indicador de modo cards */}
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <LayoutGrid className="h-4 w-4" />
            <span>Visualização em Cards</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Filtros Avançados */}
          <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4 md:items-end">
            {/* Busca por texto */}
            <div className="flex items-center space-x-2 flex-1">
              <Search className="h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar produtos por código ou descrição..."
                value={tempSearch}
                onChange={(e) => setTempSearch(e.target.value)}
                className="max-w-md"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    applyFilters()
                  }
                }}
              />
            </div>

            {/* Filtro por categoria (múltipla seleção) */}
            <div className="flex items-center space-x-2 relative">
              <Filter className="h-4 w-4 text-slate-400" />
              <div className="relative" ref={categoriaDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCategoriaDropdownOpen(!isCategoriaDropdownOpen)}
                  disabled={loadingCategorias}
                  className="flex h-10 w-48 items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="truncate">
                    {tempCategorias.length === 0
                      ? "Selecionar categorias..."
                      : `${tempCategorias.length} categoria${tempCategorias.length > 1 ? 's' : ''} selecionada${tempCategorias.length > 1 ? 's' : ''}`
                    }
                  </span>
                  <ChevronDownIcon className="h-4 w-4 opacity-50" />
                </button>

                {isCategoriaDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-48 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                    <div className="p-2">
                      {categorias.map((categoria) => (
                        <label
                          key={categoria}
                          className="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={tempCategorias.includes(categoria)}
                            onChange={() => toggleCategoria(categoria)}
                            className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-slate-900 truncate flex-1">
                            {categoria}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Filtro por fornecedor (múltipla seleção) */}
            <div className="flex items-center space-x-2 relative">
              <Filter className="h-4 w-4 text-slate-400" />
              <div className="relative" ref={fornecedorDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsFornecedorDropdownOpen(!isFornecedorDropdownOpen)}
                  disabled={loadingFornecedores}
                  className="flex h-10 w-48 items-center justify-between rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="truncate">
                    {tempFornecedores.length === 0
                      ? "Selecionar fornecedores..."
                      : `${tempFornecedores.length} fornecedor${tempFornecedores.length > 1 ? 'es' : ''} selecionado${tempFornecedores.length > 1 ? 's' : ''}`
                    }
                  </span>
                  <ChevronDownIcon className="h-4 w-4 opacity-50" />
                </button>

                {isFornecedorDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-48 max-h-60 overflow-y-auto bg-white border border-slate-300 rounded-md shadow-lg z-50">
                    <div className="p-2">
                      {fornecedores.map((fornecedor) => (
                        <label
                          key={fornecedor}
                          className="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={tempFornecedores.includes(fornecedor)}
                            onChange={() => toggleFornecedor(fornecedor)}
                            className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-slate-900 truncate flex-1">
                            {fornecedor}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Botão Aplicar Filtros */}
            <Button
              onClick={applyFilters}
              className="flex items-center space-x-2"
              disabled={loadingCategorias || loadingFornecedores}
            >
              <Search className="h-4 w-4" />
              <span>Aplicar</span>
            </Button>

            {/* Botão Exportar Códigos */}
            <Button
              variant="outline"
              onClick={exportarCodigos}
              className="flex items-center space-x-2"
              disabled={produtos.length === 0}
            >
              <Download className="h-4 w-4" />
              <span>Exportar Códigos</span>
            </Button>

            {/* Botão para limpar filtros */}
            {(globalFilter || (categoriaFilter && categoriaFilter !== 'TODAS') || fornecedorFilter) && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="flex items-center space-x-2"
              >
                <X className="h-4 w-4" />
                <span>Limpar</span>
              </Button>
            )}
          </div>

          {/* Indicador de filtros ativos */}
          {(globalFilter || (categoriaFilter && categoriaFilter !== 'TODAS') || fornecedorFilter) && (
            <div className="flex items-center flex-wrap gap-2 text-sm text-slate-600">
              <span>Filtros ativos:</span>
              {globalFilter && (
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  Busca: &quot;{globalFilter}&quot;
                </span>
              )}
              {categoriaFilter && categoriaFilter !== 'TODAS' && (
                <div className="flex flex-wrap gap-1">
                  {categoriaFilter.split(',').map((categoria, index) => (
                    <span key={`categoria-${categoria}-${index}`} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                      Categoria: {categoria}
                    </span>
                  ))}
                </div>
              )}
              {fornecedorFilter && (
                <div className="flex flex-wrap gap-1">
                  {fornecedorFilter.split(',').map((fornecedor, index) => (
                    <span key={`fornecedor-${fornecedor}-${index}`} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                      Fornecedor: {fornecedor}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Modo Cards com 200 produtos por página */}
          <ProdutosGrid
            produtos={produtos}
            loading={loading}
            itemsPerPage={200}
            globalFilter={globalFilter}
            categoriaFilter={categoriaFilter}
            fornecedorFilter={fornecedorFilter}
            onViewDetails={(produto) => {
              console.log('Ver detalhes do produto:', produto.CODIGO_INTERNO)
              // Aqui você pode implementar um modal ou navegação para detalhes
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}