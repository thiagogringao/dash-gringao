'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ClientesTable } from '@/components/clientes/clientes-table'
import { ClienteDetailModal } from '@/components/clientes/cliente-detail-modal'
import { ClienteFiltros } from '@/components/clientes/cliente-filtros'
import { ClienteStats } from '@/components/clientes/cliente-stats'
import { useClientes } from '@/hooks/use-clientes'
import type { Cliente, FiltrosCliente } from '@/types/cliente'
import { Users, Search, Filter, X } from 'lucide-react'

export default function ClientesPage() {
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showFiltros, setShowFiltros] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState<FiltrosCliente>({})
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(50)
  const [orderBy, setOrderBy] = useState<'nome' | 'total_comprado' | 'categoria'>('nome')


  const { data, isLoading, error, refetch } = useClientes({
    page,
    limit,
    orderBy,
    nome: busca,
    ...filtros
  })

  const handleViewCliente = (cliente: Cliente) => {
    setSelectedCliente(cliente)
    setShowDetailModal(true)
  }


  const handleCloseModal = () => {
    setShowDetailModal(false)
    setSelectedCliente(null)
    refetch()
  }

  const handleFiltrosChange = (novosFiltros: FiltrosCliente) => {
    setFiltros(novosFiltros)
    setPage(1) // Reset para primeira página quando filtrar
  }

  const handlePageSizeChange = (newSize: number) => {
    setLimit(newSize)
    setPage(1) // Reset para primeira página quando mudar o tamanho
  }

  const handleCategoryFilter = (categoria: string) => {
    setFiltros({ categoria: categoria as 'VIP' | 'REGULAR' | 'OCASIONAL' })
    setPage(1) // Reset para primeira página
    setBusca('') // Limpar busca por nome
  }


  return (
    <div className="p-6">
      <div className="min-h-screen bg-slate-50">
        <div className="border-b bg-white">
          <div className="container mx-auto px-4 py-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-8 w-8" />
                Gestão de Clientes
              </h1>
              <p className="text-slate-600 mt-2">
                Gerencie clientes, histórico de compras e análises
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6 space-y-6">
          {/* Estatísticas */}
          <ClienteStats onCategoryFilter={handleCategoryFilter} />

          {/* Busca e Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="h-5 w-5" />
                Busca e Filtros
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Buscar por nome do cliente..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="w-48">
                  <Select value={orderBy} onValueChange={(value: 'nome' | 'total_comprado' | 'categoria') => setOrderBy(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Ordenar por..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nome">Nome (A-Z)</SelectItem>
                      <SelectItem value="total_comprado">Maior Valor Comprado</SelectItem>
                      <SelectItem value="categoria">Categoria (VIP → Ocasional)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-32">
                  <Select value={limit.toString()} onValueChange={(value: string) => {
                    setLimit(parseInt(value))
                    setPage(1) // Reset para primeira página
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20">20 por página</SelectItem>
                      <SelectItem value="50">50 por página</SelectItem>
                      <SelectItem value="100">100 por página</SelectItem>
                      <SelectItem value="200">200 por página</SelectItem>
                      <SelectItem value="500">500 por página</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFiltros(!showFiltros)}
                  className="flex items-center gap-2"
                >
                  <Filter className="h-4 w-4" />
                  Filtros Avançados
                  {Object.keys(filtros).length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {Object.keys(filtros).length}
                    </Badge>
                  )}
                </Button>
              </div>

              {/* Filtros ativos */}
              {filtros.categoria && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <span className="text-sm text-blue-800">
                    Filtrando por categoria: <strong>{filtros.categoria}</strong>
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFiltros({})
                      setPage(1)
                    }}
                    className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-100"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {showFiltros && (
                <ClienteFiltros
                  filtros={filtros}
                  onChange={handleFiltrosChange}
                  onClose={() => setShowFiltros(false)}
                />
              )}
            </CardContent>
          </Card>

          {/* Tabela de Clientes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Lista de Clientes</span>
                {data && (
                  <Badge variant="outline">
                    {data.total} clientes encontrados
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Listagem completa com informações e ações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ClientesTable
                clientes={data?.clientes || []}
                loading={isLoading}
                error={error}
                onViewCliente={handleViewCliente}
                currentPage={page}
                totalPages={data?.totalPages || 1}
                onPageChange={setPage}
                hasNextPage={data?.hasNextPage || false}
                hasPrevPage={data?.hasPrevPage || false}
                pageSize={limit}
                onPageSizeChange={handlePageSizeChange}
                totalItems={data?.total || 0}
                orderBy={orderBy}
                onOrderByChange={setOrderBy}
              />
            </CardContent>
          </Card>
        </div>

        {/* Modais */}
        <ClienteDetailModal
          cliente={selectedCliente}
          isOpen={showDetailModal}
          onClose={handleCloseModal}
        />

      </div>
    </div>
  )
}