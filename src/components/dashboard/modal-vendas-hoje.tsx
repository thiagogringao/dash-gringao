'use client'

import { useState, useEffect } from 'react'
import { X, ShoppingCart, TrendingUp, Calendar, Package, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

interface VendaHoje {
  id: number
  data: string
  descricao: string
  quantidade: number
  valorUnitario: number
  valorSubtotal: number
  valorDesconto: number
  valorFinal: number
  codigoProduto: string | null
  boleta: string
  hora: string
  vendedor: string
  operador: string
  codigoCliente: string
}

interface BoletaAgrupada {
  boleta: string
  data: string
  hora: string
  vendedor: string
  operador: string
  codigoCliente: string
  itens: VendaHoje[]
  totalBoleta: number
}

interface VendasHojeData {
  data: string
  dataUsada: string
  totalVendas: number
  totalItens: number
  totalBoletas: number
  vendas: VendaHoje[]
  boletas: BoletaAgrupada[]
  debug?: {
    ultimaDataComVendas: string
    totalRegistrosEncontrados: number
  }
}

interface ModalVendasHojeProps {
  isOpen: boolean
  onClose: () => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function formatDateTime(dateString: string) {
  return new Date(dateString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function ModalVendasHoje({ isOpen, onClose }: ModalVendasHojeProps) {
  const [dados, setDados] = useState<VendasHojeData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [boletasExpandidas, setBoletasExpandidas] = useState<Set<string>>(new Set())

  console.log('Modal Vendas Hoje - Renderizando com isOpen:', isOpen)

  useEffect(() => {
    console.log('Modal Vendas Hoje - useEffect disparado, isOpen:', isOpen)
    if (isOpen) {
      fetchVendasHoje()
    }
  }, [isOpen])

  const toggleBoleta = (boletaKey: string) => {
    setBoletasExpandidas(prev => {
      const novas = new Set(prev)
      if (novas.has(boletaKey)) {
        novas.delete(boletaKey)
      } else {
        novas.add(boletaKey)
      }
      return novas
    })
  }

  const expandirTodas = () => {
    if (dados?.boletas) {
      const todasBoletas = new Set(dados.boletas.map((boleta, index) => boleta.boleta || `boleta-${index}`))
      setBoletasExpandidas(todasBoletas)
    }
  }

  const recolherTodas = () => {
    setBoletasExpandidas(new Set())
  }

  const fetchVendasHoje = async () => {
    console.log('Modal Vendas Hoje - Fazendo fetch dos dados')
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/vendas/mongodb')

      if (!response.ok) {
        throw new Error('Erro ao buscar vendas')
      }

      const response_data = await response.json()
      console.log('Modal Vendas Hoje - Dados recebidos:', response_data)
      setDados(response_data.data || response_data) // Compatibilidade com diferentes formatos
    } catch (error) {
      console.error('Erro ao buscar vendas de hoje:', error)
      setError('Erro ao carregar vendas de hoje')
    } finally {
      setIsLoading(false)
    }
  }

  console.log('Modal Vendas Hoje - Renderizando, isOpen:', isOpen, 'dados:', dados)
  
  if (!isOpen) {
    console.log('Modal Vendas Hoje - Modal fechado, retornando null')
    return null
  }

  console.log('Modal Vendas Hoje - Modal deve aparecer agora!')

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Vendas Recentes
              </h2>
              <p className="text-sm text-gray-600">
                {dados?.dataUsada ? (
                  <>
                    Dados de {new Date(dados.dataUsada).toLocaleDateString('pt-BR')}
                    {dados.dataUsada !== new Date().toISOString().split('T')[0] && (
                      <span className="text-orange-600 ml-2">
                        (Última data com vendas)
                      </span>
                    )}
                  </>
                ) : 'Carregando...'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Summary Cards */}
        {dados && !isLoading && (
          <div className="p-6 bg-gray-50 border-b">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Vendido</p>
                      <p className="text-xl font-bold text-green-600">
                        {formatCurrency(dados.totalVendas)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <ShoppingCart className="h-8 w-8 text-gray-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total de Boletas</p>
                      <p className="text-xl font-bold text-gray-600">
                        {dados.totalBoletas}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Package className="h-8 w-8 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total de Itens</p>
                      <p className="text-xl font-bold text-orange-600">
                        {dados.totalItens}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-8 w-8 text-gray-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                      <p className="text-xl font-bold text-gray-600">
                        {formatCurrency(dados.totalBoletas > 0 ? dados.totalVendas / dados.totalBoletas : 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-2"></div>
                <p className="text-gray-600">Carregando vendas...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center text-red-600">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2" />
                <p>{error}</p>
              </div>
            </div>
          ) : !dados || dados.boletas.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center text-gray-600">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium">Nenhuma venda realizada hoje</p>
                <p className="text-gray-500">As vendas aparecerão aqui conforme forem realizadas</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-green-600">{dados.boletas.length}</span> boletas de venda encontradas
                  {dados.dataUsada && dados.dataUsada !== new Date().toISOString().split('T')[0] && (
                    <span className="text-orange-600 ml-2">
                      (data: {new Date(dados.dataUsada).toLocaleDateString('pt-BR')})
                    </span>
                  )}
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={expandirTodas}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Expandir Todas
                  </button>
                  <button
                    onClick={recolherTodas}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Recolher Todas
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {dados.boletas.map((boleta, index) => {
                  const boletaKey = boleta.boleta || `boleta-${index}`
                  const isExpandida = boletasExpandidas.has(boletaKey)

                  return (
                    <Card key={`boleta-${boleta.boleta || index}`} className="border border-gray-200">
                      <CardContent className="p-6">
                        {/* Cabeçalho da Boleta */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="bg-gray-100 p-2 rounded-lg">
                              <ShoppingCart className="h-6 w-6 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900">
                                Boleta: {boleta.boleta || `#${index + 1}`}
                              </h3>
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span>📅 {boleta.hora || 'N/A'}</span>
                                {boleta.vendedor && <span>👤 {boleta.vendedor}</span>}
                                {boleta.codigoCliente && <span>🛍️ Cliente: {boleta.codigoCliente}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="text-right">
                              <p className="text-2xl font-bold text-green-600">
                                {formatCurrency(boleta.totalBoleta)}
                              </p>
                              <p className="text-sm text-gray-500">
                                {boleta.itens.length} item{boleta.itens.length !== 1 ? 's' : ''}
                              </p>
                            </div>
                            <button
                              onClick={() => toggleBoleta(boletaKey)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                              title={isExpandida ? 'Recolher itens' : 'Ver itens'}
                            >
                              {isExpandida ? (
                                <ChevronUp className="h-5 w-5 text-gray-500" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-gray-500" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Itens da Boleta - Mostrar apenas se expandida */}
                        {isExpandida && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="space-y-3">
                              {boleta.itens.map((item, itemIndex) => (
                                <div key={`item-${item.codigoProduto || itemIndex}-${itemIndex}`} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900">{item.descricao}</p>
                                    {item.codigoProduto && (
                                      <p className="text-xs text-gray-500">Código: {item.codigoProduto}</p>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-4 text-sm">
                                    <span className="text-gray-600">Qtd: {item.quantidade}</span>
                                    <span className="text-gray-600">
                                      {formatCurrency(item.valorUnitario)}
                                    </span>
                                    {item.valorDesconto > 0 && (
                                      <span className="text-red-600">
                                        -{formatCurrency(item.valorDesconto)}
                                      </span>
                                    )}
                                    <span className="font-semibold text-green-600 min-w-[80px] text-right">
                                      {formatCurrency(item.valorFinal)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  )
}