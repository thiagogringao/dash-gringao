'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/utils'
import { AIMetricsCards } from '@/components/ia/ai-metrics-cards'
import { PredictiveCharts } from '@/components/ia/predictive-charts'
import { ProductSelector } from '@/components/ia/product-selector'
import { EstoqueExcedenteAnalyzer } from '@/components/ia/estoque-excedente-analyzer'
import ProductAnalysisDetail from '@/components/ia/ProductAnalysisDetail'
import {
  Brain,
  TrendingUp,
  BarChart3,
  Zap,
  Target,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Sparkles,
  LineChart,
  PieChart,
  Calendar,
  Users,
  Package,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Loader2
} from 'lucide-react'

interface PredictiveData {
  success: boolean
  data?: {
    produto: {
      codigo: string
      nome: string
      categoria: string
    }
    predicoes: {
      vendas_proximos_30_dias: number
      tendencia: 'alta' | 'baixa' | 'estavel'
      confianca: number
      sazonalidade: string
    }
    recomendacoes: {
      acao: string
      prioridade: 'alta' | 'media' | 'baixa'
      impacto_estimado: number
    }[]
    insights: {
      demanda_forecast: any[]
      trend_analysis: any[]
      seasonality: any[]
      recommendations: any[]
    }
  }
  error?: string
}

interface AIInsights {
  vendas_forecast: {
    proximos_7_dias: number
    proximos_30_dias: number
    crescimento_esperado: number
  }
  produtos_recomendados: {
    codigo: string
    nome: string
    score: number
    motivo: string
  }[]
  tendencias: {
    categoria: string
    crescimento: number
    produtos_afetados: number
  }[]
  alertas: {
    tipo: 'oportunidade' | 'risco' | 'acao_requerida'
    titulo: string
    descricao: string
    prioridade: 'alta' | 'media' | 'baixa'
  }[]
}

export default function IAPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [analysisType, setAnalysisType] = useState<string>('forecast')
  const [daysAhead, setDaysAhead] = useState<number>(240)

  // Buscar dados de análise preditiva
  const {
    data: predictiveData,
    isLoading: predictiveLoading,
    error: predictiveError,
    refetch: refetchPredictive
  } = useQuery({
    queryKey: ['predictive-analytics', selectedProduct, analysisType, daysAhead],
    queryFn: async () => {
      if (!selectedProduct) return null
      const params = new URLSearchParams({
        codigo: selectedProduct,
        type: analysisType,
        days_ahead: daysAhead.toString()
      })
      const response = await fetch(`/api/produtos/predictive-analytics?${params}`)
      if (!response.ok) {
        throw new Error('Falha ao carregar análise preditiva')
      }
      return await response.json() as PredictiveData
    },
    enabled: !!selectedProduct,
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchInterval: autoRefresh ? 30000 : false // Auto-refresh a cada 30s
  })

  // Simular dados de insights de IA (pode ser substituído por API real)
  const aiInsights: AIInsights = {
    vendas_forecast: {
      proximos_7_dias: 45230.50,
      proximos_30_dias: 189450.75,
      crescimento_esperado: 12.5
    },
    produtos_recomendados: [
      {
        codigo: 'JOI001',
        nome: 'Anel de Ouro 18k com Diamante',
        score: 0.92,
        motivo: 'Alta demanda sazonal prevista'
      },
      {
        codigo: 'JOI002',
        nome: 'Colar de Prata com Pingente',
        score: 0.87,
        motivo: 'Tendência de crescimento em joias'
      },
      {
        codigo: 'JOI003',
        nome: 'Brincos de Pérola Cultivada',
        score: 0.84,
        motivo: 'Complementar a produtos em alta'
      }
    ],
    tendencias: [
      {
        categoria: 'Anéis',
        crescimento: 18.5,
        produtos_afetados: 45
      },
      {
        categoria: 'Colares',
        crescimento: -5.2,
        produtos_afetados: 23
      },
      {
        categoria: 'Brincos',
        crescimento: 8.7,
        produtos_afetados: 31
      }
    ],
    alertas: [
      {
        tipo: 'oportunidade',
        titulo: 'Pico de Demanda Detectado',
        descricao: 'Categoria Eletrônicos mostra 25% de aumento nas buscas',
        prioridade: 'alta'
      },
      {
        tipo: 'risco',
        titulo: 'Estoque Baixo em Produtos Trending',
        descricao: '3 produtos em alta têm estoque para menos de 5 dias',
        prioridade: 'alta'
      },
      {
        tipo: 'acao_requerida',
        titulo: 'Reposição Recomendada',
        descricao: 'Algoritmo sugere reposição de 12 produtos específicos',
        prioridade: 'media'
      }
    ]
  }

  const getAlertIcon = (tipo: string) => {
    switch (tipo) {
      case 'oportunidade': return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'risco': return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'acao_requerida': return <Clock className="h-4 w-4 text-yellow-600" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  const getPriorityColor = (prioridade: string) => {
    switch (prioridade) {
      case 'alta': return 'bg-red-100 text-red-800 border-red-200'
      case 'media': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'baixa': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Brain className="h-8 w-8 text-purple-600" />
            Inteligência Artificial & Analytics - Joalheria
          </h1>
          <p className="text-gray-600 mt-1">
            Dashboard de Machine Learning e Análise Preditiva para otimização de vendas de joias
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            AI Ativo
          </Badge>
          <Badge variant="outline" className="text-xs">
            <Zap className="h-3 w-3 mr-1" />
            Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? 'Pausar' : 'Ativar'} Auto-Refresh
          </Button>
        </div>
      </div>

      {/* AI Metrics Cards */}
      <AIMetricsCards 
        data={undefined}
        loading={predictiveLoading}
      />

      {/* Product Selector */}
      <ProductSelector
        selectedProduct={selectedProduct}
        onProductSelect={(codigo, days, type) => {
          setSelectedProduct(codigo)
          setDaysAhead(days)
          setAnalysisType(type)
          refetchPredictive()
        }}
        loading={predictiveLoading}
      />

      {/* Predictive Charts */}
      {selectedProduct && (
        <PredictiveCharts 
          data={undefined}
          loading={predictiveLoading}
        />
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard">Dashboard IA</TabsTrigger>
          <TabsTrigger value="forecasting">Previsões</TabsTrigger>
          <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
          <TabsTrigger value="trends">Tendências</TabsTrigger>
          <TabsTrigger value="analise-produto">Análise Individual</TabsTrigger>
          <TabsTrigger value="estoque-excedente">Estoque Excedente</TabsTrigger>
        </TabsList>

        {/* Dashboard IA Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Alertas Inteligentes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  Alertas Inteligentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {aiInsights.alertas.map((alerta, index) => (
                    <div
                      key={`alerta-${alerta.tipo}-${index}`}
                      className="flex items-start space-x-3 p-3 rounded-lg border bg-gray-50"
                    >
                      {getAlertIcon(alerta.tipo)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">{alerta.titulo}</h4>
                          <Badge className={`text-xs ${getPriorityColor(alerta.prioridade)}`}>
                            {alerta.prioridade.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{alerta.descricao}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Análise Preditiva */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Análise Preditiva
                </CardTitle>
              </CardHeader>
              <CardContent>
                {predictiveLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  </div>
                ) : predictiveError ? (
                  <div className="text-center text-red-600 h-32 flex items-center justify-center">
                    <div>
                      <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
                      <p>Erro ao carregar dados preditivos</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {formatCurrency(aiInsights.vendas_forecast.proximos_30_dias)}
                      </div>
                      <p className="text-sm text-gray-600">Previsão de vendas de joias (30 dias)</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-lg font-semibold text-green-600">
                          +{aiInsights.vendas_forecast.crescimento_esperado}%
                        </div>
                        <p className="text-xs text-gray-600">Crescimento</p>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-purple-600">
                          92%
                        </div>
                        <p className="text-xs text-gray-600">Confiança</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tendências por Categoria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-green-600" />
                  Tendências por Categoria - Joias
                </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {aiInsights.tendencias.map((tendencia, index) => (
                  <div key={`tendencia-${tendencia.categoria}-${index}`} className="p-4 rounded-lg border bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{tendencia.categoria}</h4>
                      <div className="flex items-center">
                        {tendencia.crescimento > 0 ? (
                          <ArrowUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <ArrowDown className="h-4 w-4 text-red-600" />
                        )}
                        <span className={`text-sm font-semibold ml-1 ${
                          tendencia.crescimento > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {tendencia.crescimento > 0 ? '+' : ''}{tendencia.crescimento}%
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600">
                        {tendencia.produtos_afetados} joias afetadas
                      </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Previsões Tab */}
        <TabsContent value="forecasting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                Previsões de Vendas - Joias
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Próximos 7 dias</h4>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(aiInsights.vendas_forecast.proximos_7_dias)}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Confiança:</span>
                      <span className="font-medium">94%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Margem de erro:</span>
                      <span className="font-medium">±8%</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold">Próximos 30 dias</h4>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(aiInsights.vendas_forecast.proximos_30_dias)}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Confiança:</span>
                      <span className="font-medium">87%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Margem de erro:</span>
                      <span className="font-medium">±12%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recomendações Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                Joias Recomendadas pela IA
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiInsights.produtos_recomendados.map((produto, index) => (
                  <div key={`produto-${produto.codigo}-${index}`} className="flex items-center justify-between p-4 rounded-lg border bg-gray-50">
                    <div className="flex-1">
                      <h4 className="font-medium">{produto.nome}</h4>
                      <p className="text-sm text-gray-600">Código da Joia: {produto.codigo}</p>
                      <p className="text-xs text-gray-500 mt-1">{produto.motivo}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-purple-600">
                        {Math.round(produto.score * 100)}%
                      </div>
                      <p className="text-xs text-gray-600">Score IA</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tendências Tab */}
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Análise de Tendências - Mercado de Joias
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {aiInsights.tendencias.map((tendencia, index) => (
                  <div key={`tendencia-detail-${tendencia.categoria}-${index}`} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-lg">{tendencia.categoria}</h4>
                      <div className="flex items-center">
                        {tendencia.crescimento > 0 ? (
                          <ArrowUp className="h-5 w-5 text-green-600" />
                        ) : (
                          <ArrowDown className="h-5 w-5 text-red-600" />
                        )}
                        <span className={`text-xl font-bold ml-2 ${
                          tendencia.crescimento > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {tendencia.crescimento > 0 ? '+' : ''}{tendencia.crescimento}%
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Joias afetadas:</span>
                        <span className="font-medium ml-2">{tendencia.produtos_afetados}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Período de análise:</span>
                        <span className="font-medium ml-2">{selectedPeriod}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Análise Individual de Produto Tab */}
        <TabsContent value="analise-produto" className="space-y-6">
          <ProductAnalysisDetail />
        </TabsContent>

        {/* Estoque Excedente Tab */}
        <TabsContent value="estoque-excedente" className="space-y-6">
          <EstoqueExcedenteAnalyzer />
        </TabsContent>
      </Tabs>
    </div>
  )
}