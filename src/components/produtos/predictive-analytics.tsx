'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Calendar,
  Lightbulb,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap,
  Gift,
  Users,
  ShoppingCart,
  Star,
  Activity
} from 'lucide-react'
import { useState } from 'react'

interface PredictiveAnalyticsProps {
  codigoProduto: string
}

interface PredictionResult {
  predicted: number
  confidence: number
  trend: 'crescente' | 'decrescente' | 'estável'
  accuracy: number
}

interface TrendAnalysis {
  direction: 'crescente' | 'decrescente' | 'estável'
  strength: number
  changeRate: number
  inflectionPoints: number[]
}

interface SeasonalityAnalysis {
  pattern: 'semanal' | 'mensal' | 'anual' | 'nenhum'
  strength: number
  peaks: number[]
  valleys: number[]
}

interface RecommendationItem {
  productId: string
  similarity: number
  reason: string
}

interface HolidayImpact {
  holiday: string
  impact: number
  category: string
  date: string
}

interface CyclicalPattern {
  type: 'weekday' | 'monthly' | 'payment_cycle'
  pattern: number[]
  strength: number
  description: string
}

interface ProductPerformance {
  id: string
  name: string
  turnoverCategory: string
  marginCategory: string
  lifeCycleStage: string
  trendCategory: string
  score: number
  recommendations: string[]
}

interface ProductCorrelation {
  productId: string
  correlatedProducts: Array<{
    id: string
    correlation: number
    type: 'complement' | 'substitute'
  }>
  basketAnalysis: {
    frequentlyBoughtTogether: string[]
    averageBasketSize: number
  }
  recommendations: string[]
}

interface AnalyticsData {
  codigoProduto: string
  periodo_analise: string
  total_pontos_dados: number
  data_source: string
  previsao_demanda?: {
    predictions: PredictionResult[]
    confidence: number
    recommendations: string[]
  }
  analise_tendencias?: TrendAnalysis
  analise_sazonalidade?: SeasonalityAnalysis
  recomendacoes_produtos?: RecommendationItem[]
  metricas_confiabilidade?: {
    r_squared: number
    slope: number
    qualidade_dados: string
    periodo_dados: string
    recomendacao_uso: string
  }
  insights_automaticos?: string[]
  // Novas análises
  analise_temporal?: {
    holidayImpact: HolidayImpact[]
    cyclicalPatterns: CyclicalPattern[]
    recommendations: string[]
  }
  analise_produtos?: {
    performance: ProductPerformance[]
    correlations: ProductCorrelation[]
  }
}

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string | number): string => {
  return String(codigo).padStart(13, '0')
}

export function PredictiveAnalytics({ codigoProduto }: PredictiveAnalyticsProps) {
  const [daysAhead, setDaysAhead] = useState(240)
  const [analysisType, setAnalysisType] = useState('full')

  const {
    data: analytics,
    isLoading,
    error,
    refetch
  } = useQuery<AnalyticsData>({
    queryKey: ['product-analytics', codigoProduto, daysAhead, analysisType],
    queryFn: async () => {
      const response = await fetch(
        `/api/produtos/predictive-analytics?codigo=${codigoProduto}&daysAhead=${daysAhead}&type=${analysisType}`
      )
      if (!response.ok) {
        throw new Error('Falha ao carregar análise preditiva')
      }
      return response.json()
    },
    staleTime: 10 * 60 * 1000, // 10 minutos
    enabled: !!codigoProduto
  })

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'crescente':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'decrescente':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <BarChart3 className="h-4 w-4 text-gray-500" />
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getQualityBadgeColor = (quality: string) => {
    switch (quality.toLowerCase()) {
      case 'excelente':
        return 'bg-green-100 text-green-800'
      case 'boa':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-red-100 text-red-800'
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 animate-pulse text-blue-500" />
                <span>Processando análise preditiva com IA...</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            <span>Erro ao carregar análise preditiva: {(error as Error).message}</span>
          </div>
          <Button onClick={() => refetch()} className="mt-4" variant="outline">
            Tentar Novamente
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!analytics) return null

  // Preparar dados para gráficos
  const forecastData = analytics.previsao_demanda?.predictions.map((pred, index) => ({
    dia: `Dia +${index + 1}`,
    previsao: pred.predicted,
    confianca: pred.confidence * 100,
    tendencia: pred.trend
  })) || []

  const seasonalityData = analytics.analise_sazonalidade && analytics.analise_sazonalidade.peaks.length > 0
    ? [
        { name: 'Picos de Venda', value: analytics.analise_sazonalidade.peaks.length },
        { name: 'Períodos de Baixa', value: analytics.analise_sazonalidade.valleys.length }
      ]
    : []

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

  return (
    <div className="space-y-6">
      {/* Controles de Análise */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
          <Target className="h-5 w-5" />
          <span>Análise Preditiva de Joias - Produto {codigoProduto}</span>
        </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div>
              <label className="text-sm font-medium">Dias para Previsão:</label>
              <select
                value={daysAhead}
                onChange={(e) => setDaysAhead(Number(e.target.value))}
                className="ml-2 px-3 py-1 border rounded-md"
              >
                <option value={7}>7 dias</option>
                <option value={14}>14 dias</option>
                <option value={30}>30 dias</option>
                <option value={60}>60 dias</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                {analytics.data_source}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {analytics.total_pontos_dados} pontos de dados
              </Badge>
            </div>
          </div>

          {/* Insights Automáticos */}
          {analytics.insights_automaticos && analytics.insights_automaticos.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Lightbulb className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-900">Insights Automáticos</span>
              </div>
              <ul className="space-y-1 text-sm text-blue-800">
                {analytics.insights_automaticos.map((insight, index) => (
                  <li key={`insight-${index}-${insight.slice(0,15)}`}>{insight}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="forecast" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="forecast">Previsão</TabsTrigger>
          <TabsTrigger value="trends">Tendências</TabsTrigger>
          <TabsTrigger value="seasonality">Sazonalidade</TabsTrigger>
          <TabsTrigger value="temporal">Análise Temporal</TabsTrigger>
          <TabsTrigger value="products">Análise Produtos</TabsTrigger>
          <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
        </TabsList>

        {/* Previsão de Demanda */}
        <TabsContent value="forecast">
          {analytics.previsao_demanda ? (
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Previsão de Demanda - Joias - Próximos {daysAhead} Dias</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {analytics.previsao_demanda.confidence.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Confiança da Previsão</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        R$ {forecastData.reduce((acc, item) => acc + item.previsao, 0).toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-600">Vendas Previstas (Joias)</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {forecastData.length}
                      </div>
                      <div className="text-sm text-gray-600">Dias Analisados</div>
                    </div>
                  </div>

                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Dia</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead className="text-right">Previsão de Vendas (R$)</TableHead>
                          <TableHead className="text-right">Confiança (%)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {forecastData.slice(0, 30).map((item, index) => {
                          const date = new Date()
                          date.setDate(date.getDate() + index + 1)
                          return (
                            <TableRow key={`forecast-${item.dia}-${index}`}>
                              <TableCell className="font-medium">{item.dia}</TableCell>
                              <TableCell>{date.toLocaleDateString('pt-BR')}</TableCell>
                              <TableCell className="text-right font-medium">
                                R$ {Number(item.previsao).toLocaleString('pt-BR', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </TableCell>
                              <TableCell className="text-right">
                                <span className={`font-medium ${
                                  item.confianca >= 80 ? 'text-green-600' :
                                  item.confianca >= 60 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                  {Number(item.confianca).toFixed(1)}%
                                </span>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                    {forecastData.length > 30 && (
                      <div className="p-4 text-center text-sm text-gray-500 border-t">
                        Mostrando primeiros 30 dias de {forecastData.length} dias previstos
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recomendações Estratégicas */}
              {analytics.previsao_demanda.recommendations && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recomendações para Joalheria</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {analytics.previsao_demanda.recommendations.map((rec, index) => (
                        <li key={`recommendation-${index}-${rec.slice(0,10)}`} className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Dados insuficientes para previsão de demanda
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Análise de Tendências */}
        <TabsContent value="trends">
          {analytics.analise_tendencias ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Tendências de Mercado - Joias</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      {getTrendIcon(analytics.analise_tendencias.direction)}
                    </div>
                    <div className="font-medium">{analytics.analise_tendencias.direction.toUpperCase()}</div>
                    <div className="text-sm text-gray-600">Direção</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {(analytics.analise_tendencias.strength * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">Força da Tendência</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-xl font-bold text-purple-600">
                      {analytics.analise_tendencias.changeRate.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">Taxa de Mudança</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-xl font-bold text-orange-600">
                      {analytics.analise_tendencias.inflectionPoints.length}
                    </div>
                    <div className="text-sm text-gray-600">Pontos de Inflexão</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Força da Tendência</span>
                    <span>{(analytics.analise_tendencias.strength * 100).toFixed(1)}%</span>
                  </div>
                  <Progress value={analytics.analise_tendencias.strength * 100} />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Dados insuficientes para análise de tendências de joias
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Sazonalidade */}
        <TabsContent value="seasonality">
          {analytics.analise_sazonalidade ? (
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Sazonalidade - Joalheria</span>
                </CardTitle>
              </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="font-medium text-lg">
                        {analytics.analise_sazonalidade.pattern.toUpperCase()}
                      </div>
                      <div className="text-sm text-gray-600">Padrão Detectado</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-xl font-bold text-blue-600">
                        {(analytics.analise_sazonalidade.strength * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Força Sazonal</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-xl font-bold text-green-600">
                        {analytics.analise_sazonalidade.peaks.length}
                      </div>
                      <div className="text-sm text-gray-600">Picos Identificados</div>
                    </div>
                  </div>

                  {seasonalityData.length > 0 && (
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={seasonalityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {seasonalityData.map((entry, index) => (
                            <Cell key={`cell-${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Força da Sazonalidade</span>
                      <span>{(analytics.analise_sazonalidade.strength * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={analytics.analise_sazonalidade.strength * 100} />
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Nenhum padrão sazonal detectado para joias
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Análise Temporal */}
        <TabsContent value="temporal">
          {analytics.analise_temporal ? (
            <div className="grid gap-4">
              {/* Impacto de Feriados */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Gift className="h-5 w-5" />
                    <span>Impacto de Feriados Brasileiros</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {analytics.analise_temporal.holidayImpact.map((holiday, index) => (
                      <div key={`holiday-${holiday.holiday}-${index}`} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <div className="font-medium">{holiday.holiday}</div>
                          <div className="text-sm text-gray-600">{holiday.category}</div>
                          <div className="text-xs text-gray-500">{holiday.date}</div>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${
                            holiday.impact > 1.5 ? 'text-green-600' : 
                            holiday.impact > 1.0 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {holiday.impact > 1 ? '+' : ''}{((holiday.impact - 1) * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-gray-500">Impacto nas Vendas</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Padrões Cíclicos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Padrões Cíclicos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.analise_temporal.cyclicalPatterns.map((pattern, index) => (
                      <div key={`pattern-${pattern.type}-${index}`} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium">
                            {pattern.type === 'weekday' ? 'Padrão Semanal' :
                             pattern.type === 'monthly' ? 'Padrão Mensal' : 'Ciclo de Pagamento'}
                          </div>
                          <div className="text-sm font-medium text-blue-600">
                            {(pattern.strength * 100).toFixed(1)}% força
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-3">{pattern.description}</div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Força do Padrão</span>
                            <span>{(pattern.strength * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={pattern.strength * 100} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recomendações Temporais */}
              {analytics.analise_temporal.recommendations && analytics.analise_temporal.recommendations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recomendações Temporais</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {analytics.analise_temporal.recommendations.map((rec, index) => (
                        <li key={`temporal-rec-${index}-${rec.slice(0,10)}`} className="flex items-start space-x-2">
                          <Clock className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Dados insuficientes para análise temporal
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Análise de Produtos */}
        <TabsContent value="products">
          {analytics.analise_produtos ? (
            <div className="grid gap-4">
              {/* Desempenho de Produtos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Star className="h-5 w-5" />
                    <span>Desempenho de Produtos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.analise_produtos.performance.map((product, index) => (
                      <div key={`product-${product.id}-${index}`} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-gray-600">ID: {product.id}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-blue-600">
                              {product.score.toFixed(1)}/10
                            </div>
                            <div className="text-xs text-gray-500">Score Geral</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs text-gray-600">Rotatividade</div>
                            <div className="font-medium text-sm">{product.turnoverCategory}</div>
                          </div>
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs text-gray-600">Margem</div>
                            <div className="font-medium text-sm">{product.marginCategory}</div>
                          </div>
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs text-gray-600">Ciclo de Vida</div>
                            <div className="font-medium text-sm">{product.lifeCycleStage}</div>
                          </div>
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-xs text-gray-600">Tendência</div>
                            <div className="font-medium text-sm">{product.trendCategory}</div>
                          </div>
                        </div>

                        {product.recommendations.length > 0 && (
                          <div className="mt-3">
                            <div className="text-sm font-medium mb-2">Recomendações:</div>
                            <ul className="space-y-1">
                              {product.recommendations.map((rec, recIndex) => (
                                <li key={`product-rec-${recIndex}-${rec.slice(0,10)}`} className="text-xs text-gray-600 flex items-start space-x-1">
                                  <span className="text-blue-500">•</span>
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Correlação de Produtos */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Correlação e Análise de Cesta</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.analise_produtos.correlations.map((correlation, index) => (
                      <div key={`correlation-${correlation.productId}-${index}`} className="p-4 border rounded-lg">
                        <div className="font-medium mb-3">Produto: {correlation.productId}</div>
                        
                        {/* Produtos Correlacionados */}
                        {correlation.correlatedProducts.length > 0 && (
                          <div className="mb-4">
                            <div className="text-sm font-medium mb-2">Produtos Relacionados:</div>
                            <div className="grid gap-2">
                              {correlation.correlatedProducts.map((related, relIndex) => (
                                <div key={`related-${related.id}-${relIndex}`} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-sm">{related.id}</span>
                                    <Badge variant={related.type === 'complement' ? 'default' : 'secondary'} className="text-xs">
                                      {related.type === 'complement' ? 'Complementar' : 'Substituto'}
                                    </Badge>
                                  </div>
                                  <div className="text-sm font-medium text-blue-600">
                                    {(related.correlation * 100).toFixed(1)}%
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Análise de Cesta */}
                        <div className="mb-4">
                          <div className="text-sm font-medium mb-2">Análise de Cesta:</div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-2 bg-blue-50 rounded">
                              <div className="text-xs text-gray-600">Tamanho Médio da Cesta</div>
                              <div className="font-medium">{correlation.basketAnalysis.averageBasketSize.toFixed(1)} itens</div>
                            </div>
                            <div className="p-2 bg-green-50 rounded">
                              <div className="text-xs text-gray-600">Produtos Frequentes</div>
                              <div className="font-medium">{correlation.basketAnalysis.frequentlyBoughtTogether.length} produtos</div>
                            </div>
                          </div>
                          
                          {correlation.basketAnalysis.frequentlyBoughtTogether.length > 0 && (
                            <div className="mt-2">
                              <div className="text-xs text-gray-600 mb-1">Frequentemente comprados juntos:</div>
                              <div className="flex flex-wrap gap-1">
                                {correlation.basketAnalysis.frequentlyBoughtTogether.map((item, itemIndex) => (
                                  <Badge key={`basket-item-${item}-${itemIndex}`} variant="outline" className="text-xs">{item}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Recomendações */}
                        {correlation.recommendations.length > 0 && (
                          <div>
                            <div className="text-sm font-medium mb-2">Recomendações:</div>
                            <ul className="space-y-1">
                              {correlation.recommendations.map((rec, recIndex) => (
                                <li key={`correlation-rec-${recIndex}-${rec.slice(0,10)}`} className="text-xs text-gray-600 flex items-start space-x-1">
                                  <ShoppingCart className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                  <span>{rec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Dados insuficientes para análise de produtos
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Recomendações */}
        <TabsContent value="recommendations">
          {analytics.recomendacoes_produtos && analytics.recomendacoes_produtos.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5" />
                  <span>Joias Recomendadas</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.recomendacoes_produtos.map((rec, index) => (
                    <div key={`recommendation-${rec.productId}-${index}`} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">Joia {formatCodigoWith13Digits(rec.productId)}</div>
                        <div className="text-sm text-gray-600">{rec.reason}</div>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-medium ${getConfidenceColor(rec.similarity)}`}>
                          {(rec.similarity * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">Similaridade</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                Dados insuficientes para recomendar joias relacionadas
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Métricas de Confiabilidade */}
      {analytics.metricas_confiabilidade && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5" />
            <span>Confiabilidade da Análise - Joias</span>
          </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Precisão do Modelo (R²)</span>
                  <span className="font-medium">
                    {(analytics.metricas_confiabilidade.r_squared * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={analytics.metricas_confiabilidade.r_squared * 100} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Qualidade dos Dados</span>
                  <Badge className={getQualityBadgeColor(analytics.metricas_confiabilidade.qualidade_dados)}>
                    {analytics.metricas_confiabilidade.qualidade_dados}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium mb-1">Recomendação de Uso:</div>
              <div className="text-sm text-gray-700">
                {analytics.metricas_confiabilidade.recomendacao_uso}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}