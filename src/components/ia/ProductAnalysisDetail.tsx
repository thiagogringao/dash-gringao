'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { Search, TrendingUp, TrendingDown, Minus, Package, Calendar, DollarSign, AlertTriangle, Target, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface ProductAnalysisData {
  produto: {
    codigo_interno: string
    descricao: string
    preco_venda: number
    categoria: string
    marca?: string
  }
  estoque: {
    quantidade_atual: number
    quantidade_minima: number
  }
  analysis: {
    priceTrend: {
      trend: 'increasing' | 'decreasing' | 'stable'
      changePercentage: number
      confidence: number
    }
    salesPatterns: {
      bestDay: string
      bestDayAverage: number
      averageTicket: number
      weeklyPattern: { day: string; sales: number }[]
    }
    stockProjection: {
      currentStock: number
      reorderPoint: number
      daysUntilStockout: number
      projectedDemand30Days: number
    }
    seasonality: {
      hasSeasonality: boolean
      seasonalPeriod: number
      seasonalStrength: number
    }
    demandForecast: {
      predictions: { date: number; predicted: number; confidence: number }[]
      confidence: number
      recommendations: string[]
    }
    jewelryAnalysis?: {
      averageTimeBetweenPurchases: number
      seasonalMultipliers: { [month: string]: number }
      priceElasticity: number
      luxuryTrends: string[]
    }
    jewelryForecast?: {
      predictions: { date: number; predicted: number; confidence: number }[]
      confidence: number
      recommendations: string[]
      seasonalFactors: { [key: string]: number }
    }
    summary: string
  }
}

const ProductAnalysisDetail: React.FC = () => {
  const [productCode, setProductCode] = useState('')
  const [analysisData, setAnalysisData] = useState<ProductAnalysisData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    if (!productCode.trim()) {
      toast.error('Por favor, insira um código de produto')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      const response = await fetch(`/api/ia/analise-produto/${encodeURIComponent(productCode)}`)
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Produto não encontrado')
        }
        throw new Error('Erro ao buscar análise do produto')
      }
      
      const data = await response.json()
      setAnalysisData(data)
      toast.success('Análise concluída com sucesso!')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'decreasing': return <TrendingDown className="h-4 w-4 text-red-500" />
      default: return <Minus className="h-4 w-4 text-gray-500" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-green-600'
      case 'decreasing': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1']

  return (
    <div className="space-y-6">
      {/* Interface de Entrada */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Análise Preditiva Individual de Produto
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="productCode">Código do Produto</Label>
              <Input
                id="productCode"
                placeholder="Digite o código interno do produto"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
              />
            </div>
            <Button 
              onClick={handleAnalyze} 
              disabled={loading}
              className="min-w-[120px]"
            >
              {loading ? 'Analisando...' : 'Analisar'}
            </Button>
          </div>
          
          {error && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Resultados da Análise */}
      {analysisData && (
        <div className="space-y-6">
          {/* Informações do Produto */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Informações do Produto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Código</Label>
                  <p className="text-lg font-semibold">{formatCodigoWith13Digits(analysisData.produto.codigo_interno)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Descrição</Label>
                  <p className="text-lg font-semibold">{analysisData.produto.descricao}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Preço</Label>
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(analysisData.produto.preco_venda)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Estoque</Label>
                  <p className="text-lg font-semibold">
                    {analysisData.estoque.quantidade_atual} unidades
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Métricas Principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Tendência de Preço</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getTrendIcon(analysisData.analysis.priceTrend.trend)}
                      <span className={`text-lg font-semibold ${getTrendColor(analysisData.analysis.priceTrend.trend)}`}>
                        {Math.abs(analysisData.analysis.priceTrend.changePercentage).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <DollarSign className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Ticket Médio</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {formatCurrency(analysisData.analysis.salesPatterns.averageTicket)}
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Ponto de Reposição</p>
                    <p className="text-lg font-semibold text-orange-600">
                      {analysisData.analysis.stockProjection.reorderPoint} unidades
                    </p>
                  </div>
                  <Package className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Melhor Dia</p>
                    <p className="text-lg font-semibold text-purple-600">
                      {analysisData.analysis.salesPatterns.bestDay}
                    </p>
                    <p className="text-sm text-gray-500">
                      {analysisData.analysis.salesPatterns.bestDayAverage.toFixed(1)} vendas/dia
                    </p>
                  </div>
                  <Calendar className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Análise Específica de Joalheria */}
          {analysisData.analysis.jewelryAnalysis && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Análise Específica para Joalheria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Tempo Médio entre Compras</Label>
                    <p className="text-2xl font-bold text-blue-600">
                      {Math.round(analysisData.analysis.jewelryAnalysis.averageTimeBetweenPurchases)} dias
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Elasticidade de Preço</Label>
                    <p className="text-2xl font-bold text-green-600">
                      {analysisData.analysis.jewelryAnalysis.priceElasticity.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">Baixa sensibilidade ao preço</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Confiança da Previsão</Label>
                    <p className="text-2xl font-bold text-purple-600">
                      {((analysisData.analysis.jewelryForecast?.confidence || 0) * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
                
                {analysisData.analysis.jewelryAnalysis.luxuryTrends.length > 0 && (
                  <div className="mt-6">
                    <Label className="text-sm font-medium text-gray-500 mb-3 block">Tendências do Mercado de Luxo</Label>
                    <div className="space-y-2">
                      {analysisData.analysis.jewelryAnalysis.luxuryTrends.map((trend, index) => (
                        <Badge key={`trend-${trend}-${index}`} variant="outline" className="mr-2 mb-2">
                          {trend}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico de Previsão de Demanda */}
            <Card>
              <CardHeader>
                <CardTitle>Previsão de Demanda (30 dias)</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={(
                    analysisData.analysis.jewelryForecast?.predictions || 
                    analysisData.analysis.demandForecast.predictions
                  ).map((pred, index) => ({
                    day: `Dia ${index + 1}`,
                    demanda: Math.round(pred.predicted),
                    confianca: pred.confidence * 100
                  }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="demanda" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Gráfico de Padrão Semanal */}
            <Card>
              <CardHeader>
                <CardTitle>Padrão de Vendas por Dia da Semana</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysisData.analysis.salesPatterns.weeklyPattern}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="sales" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Resumo Executivo */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo Executivo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {analysisData.analysis.summary}
                </pre>
              </div>
            </CardContent>
          </Card>

          {/* Recomendações */}
          <Card>
            <CardHeader>
              <CardTitle>Recomendações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(
                  analysisData.analysis.jewelryForecast?.recommendations || 
                  analysisData.analysis.demandForecast.recommendations
                ).map((recommendation, index) => (
                  <div key={`recommendation-${index}-${recommendation.slice(0,15)}`} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default ProductAnalysisDetail