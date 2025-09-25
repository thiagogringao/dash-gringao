'use client'

import { useState, useEffect } from 'react'
import { X, Package, AlertTriangle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import TooltipProduto from './tooltip-produto'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface ProdutoEstoqueBaixo {
  codigo: string
  descricao: string
  estoqueAtual: number
  valorCusto: number
  valorVarejo: number
  codigoBarras: string | null
  imagem: string | null
}

interface ModalEstoqueBaixoProps {
  isOpen: boolean
  onClose: () => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export default function ModalEstoqueBaixo({ isOpen, onClose }: ModalEstoqueBaixoProps) {
  const [produtos, setProdutos] = useState<ProdutoEstoqueBaixo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      fetchProdutosEstoqueBaixo()
    }
  }, [isOpen])

  const fetchProdutosEstoqueBaixo = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/produtos/mongodb')

      if (!response.ok) {
        throw new Error('Erro ao buscar produtos')
      }

      const data = await response.json()
      setProdutos(data.produtos || [])
    } catch (error) {
      console.error('Erro ao buscar produtos com estoque baixo:', error)
      setError('Erro ao carregar produtos com estoque baixo')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Package className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Produtos com Estoque Baixo
              </h2>
              <p className="text-sm text-gray-600">
                Produtos com menos de 10 unidades em estoque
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-2"></div>
                <p className="text-gray-600">Carregando produtos...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center text-red-600">
                <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
                <p>{error}</p>
              </div>
            </div>
          ) : produtos.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <div className="text-center text-green-600">
                <Package className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium">Excelente!</p>
                <p className="text-gray-600">Nenhum produto com estoque baixo</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-red-600">{produtos.length}</span> produtos precisam de reposição
                </p>
              </div>

              <div className="grid gap-3">
                {produtos.map((produto, index) => (
                  <TooltipProduto
                    key={`produto-${produto.codigo}`}
                    codigo={produto.codigo}
                    descricao={produto.descricao}
                    imagem={produto.imagem}
                  >
                    <Card className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-start space-x-3">
                              <div className="p-2 bg-red-50 rounded-lg">
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-medium text-gray-900 mb-1">
                                  {produto.descricao}
                                </h3>
                                <p className="text-sm text-gray-600 mb-2">
                                  Código: {formatCodigoWith13Digits(produto.codigo)}
                                </p>
                                <div className="flex items-center space-x-4 text-sm">
                                  <span className="flex items-center space-x-1">
                                    <span className="text-gray-600">Estoque:</span>
                                    <span className="font-medium text-red-600">
                                      {produto.estoqueAtual} unidades
                                    </span>
                                  </span>
                                  {produto.valorCusto > 0 && (
                                    <span className="flex items-center space-x-1">
                                      <span className="text-gray-600">Custo:</span>
                                      <span className="font-medium text-gray-900">
                                        {formatCurrency(produto.valorCusto)}
                                      </span>
                                    </span>
                                  )}
                                  {produto.valorVarejo > 0 && (
                                    <span className="flex items-center space-x-1">
                                      <span className="text-gray-600">Varejo:</span>
                                      <span className="font-medium text-green-600">
                                        {formatCurrency(produto.valorVarejo)}
                                      </span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                              Crítico
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TooltipProduto>
                ))}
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