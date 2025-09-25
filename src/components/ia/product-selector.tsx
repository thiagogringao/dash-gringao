'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Search, Package, Calendar, BarChart3, Loader2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface Product {
  codigo: string
  descricao: string
  preco: number
  categoria?: string
  marca?: string
}

interface ProductSelectorProps {
  onProductSelect: (codigo: string, daysAhead: number, analysisType: string) => void
  selectedProduct?: string
  loading?: boolean
}

export function ProductSelector({ onProductSelect, selectedProduct, loading }: ProductSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [daysAhead, setDaysAhead] = useState(240)
  const [analysisType, setAnalysisType] = useState('full')
  const [selectedProductData, setSelectedProductData] = useState<Product | null>(null)

  // Buscar produtos para seleção
  const { data: produtos, isLoading: loadingProducts } = useQuery({
    queryKey: ['produtos-search', searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/produtos?search=${encodeURIComponent(searchTerm)}&limit=20`)
      if (!response.ok) throw new Error('Erro ao buscar produtos')
      return response.json()
    },
    enabled: searchTerm.length >= 2
  })

  // Buscar detalhes do produto selecionado
  const { data: productDetails } = useQuery({
    queryKey: ['produto-details', selectedProduct],
    queryFn: async () => {
      if (!selectedProduct) return null
      const response = await fetch(`/api/produtos/${selectedProduct}`)
      if (!response.ok) throw new Error('Erro ao buscar detalhes do produto')
      return response.json()
    },
    enabled: !!selectedProduct
  })

  useEffect(() => {
    if (productDetails) {
      setSelectedProductData(productDetails)
    }
  }, [productDetails])

  const handleProductSelect = (produto: Product) => {
    setSelectedProductData(produto)
    setSearchTerm('')
    onProductSelect(produto.codigo, daysAhead, analysisType)
  }

  const handleAnalysisUpdate = () => {
    if (selectedProductData) {
      onProductSelect(selectedProductData.codigo, daysAhead, analysisType)
    }
  }

  const analysisOptions = [
    { value: 'full', label: 'Análise Completa', description: 'Todas as análises disponíveis' },
    { value: 'forecast', label: 'Apenas Previsão', description: 'Previsão de demanda' },
    { value: 'trends', label: 'Apenas Tendências', description: 'Análise de tendências' },
    { value: 'seasonality', label: 'Apenas Sazonalidade', description: 'Padrões sazonais' },
    { value: 'recommendations', label: 'Apenas Recomendações', description: 'Produtos similares' }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Configuração da Análise
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Seleção de Produto */}
        <div className="space-y-2">
          <Label htmlFor="product-search">Produto para Análise</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="product-search"
              placeholder="Digite código ou nome do produto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {/* Lista de produtos encontrados */}
          {searchTerm.length >= 2 && (
            <div className="border rounded-md max-h-48 overflow-y-auto">
              {loadingProducts ? (
                <div className="p-4 text-center text-gray-500">
                  <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                  Buscando produtos...
                </div>
              ) : produtos?.length > 0 ? (
                <div className="divide-y">
                  {produtos.map((produto: Product) => (
                    <button
                      key={produto.codigo}
                      onClick={() => handleProductSelect(produto)}
                      className="w-full p-3 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{formatCodigoWith13Digits(produto.codigo)}</div>
                          <div className="text-sm text-gray-600 truncate">
                            {produto.descricao}
                          </div>
                          {produto.categoria && (
                            <Badge variant="outline" className="mt-1">
                              {produto.categoria}
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {formatCurrency(produto.preco)}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  Nenhum produto encontrado
                </div>
              )}
            </div>
          )}
        </div>

        {/* Produto Selecionado */}
        {selectedProductData && (
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium text-blue-900">
                  {formatCodigoWith13Digits(selectedProductData.codigo)}
                </div>
                <div className="text-sm text-blue-700">
                  {selectedProductData.descricao}
                </div>
                <div className="flex gap-2 mt-2">
                  {selectedProductData.categoria && (
                    <Badge variant="outline">
                      {selectedProductData.categoria}
                    </Badge>
                  )}
                  {selectedProductData.marca && (
                    <Badge variant="outline">
                      {selectedProductData.marca}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-blue-900">
                  {formatCurrency(selectedProductData.preco)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Configurações da Análise */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="days-ahead">Dias para Previsão</Label>
            <Select value={daysAhead.toString()} onValueChange={(value) => setDaysAhead(parseInt(value))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3 dias</SelectItem>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="14">14 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
                <SelectItem value="60">60 dias</SelectItem>
                <SelectItem value="90">90 dias</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="analysis-type">Tipo de Análise</Label>
            <Select value={analysisType} onValueChange={setAnalysisType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {analysisOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-gray-500">{option.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Botão de Análise */}
        <div className="flex gap-2">
          <Button 
            onClick={handleAnalysisUpdate}
            disabled={!selectedProductData || loading}
            className="flex-1"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Analisando...
              </>
            ) : (
              <>
                <BarChart3 className="h-4 w-4 mr-2" />
                Executar Análise
              </>
            )}
          </Button>
          
          {selectedProductData && (
            <Button 
              variant="outline"
              onClick={() => {
                setSelectedProductData(null)
                setSearchTerm('')
              }}
            >
              Limpar
            </Button>
          )}
        </div>

        {/* Informações sobre a análise */}
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            A análise utiliza dados dos últimos 12 meses
          </div>
          <div>
            • Análise completa inclui previsão, tendências, sazonalidade e recomendações
          </div>
          <div>
            • Maior período de previsão pode ter menor precisão
          </div>
        </div>
      </CardContent>
    </Card>
  )
}