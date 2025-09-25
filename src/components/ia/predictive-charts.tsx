'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { TrendingUp, TrendingDown, BarChart3, Activity, Target, Zap } from 'lucide-react'
import { formatCurrency, formatNumber } from '@/lib/utils'

interface PredictiveChartsProps {
  data?: {
    previsao_demanda?: {
      predictions: Array<{
        day: number
        predicted_value: number
        confidence: number
        lower_bound: number
        upper_bound: number
      }>
      confidence: number
    }
    analise_tendencias?: {
      direction: 'crescente' | 'decrescente' | 'estável'
      strength: number
      slope: number
    }
    analise_sazonalidade?: {
      pattern: string
      strength: number
      peaks: number[]
    }
    recomendacoes_produtos?: Array<{
      codigo: string
      similarity: number
      confidence: number
    }>
  }
  loading?: boolean
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8']

export function PredictiveCharts({ data, loading }: PredictiveChartsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-32"></div>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Previsão de Demanda
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-400">
              Selecione um produto para ver previsões
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Análise de Tendências
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-400">
              Aguardando dados históricos
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Sazonalidade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-400">
              Nenhum padrão detectado
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Produtos Similares
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-400">
              Nenhuma recomendação disponível
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Preparar dados para gráfico de previsão
  const forecastData = data.previsao_demanda?.predictions?.map((pred, index) => ({
    day: `Dia ${pred.day}`,
    predicted: pred.predicted_value,
    confidence: pred.confidence * 100,
    lower: pred.lower_bound,
    upper: pred.upper_bound
  })) || []

  // Preparar dados para gráfico de sazonalidade
  const seasonalityData = data.analise_sazonalidade?.peaks?.map((peak, index) => ({
    period: `P${index + 1}`,
    intensity: peak
  })) || []

  // Preparar dados para recomendações
  const recommendationData = data.recomendacoes_produtos?.slice(0, 5).map((rec, index) => ({
    produto: `Produto ${rec.codigo}`,
    similarity: rec.similarity * 100,
    confidence: rec.confidence * 100
  })) || []

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'crescente':
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'decrescente':
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getTrendColor = (direction: string) => {
    switch (direction) {
      case 'crescente':
        return 'text-green-600'
      case 'decrescente':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <Tabs defaultValue="forecast" className="space-y-4">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="forecast">Previsão</TabsTrigger>
        <TabsTrigger value="trends">Tendências</TabsTrigger>
        <TabsTrigger value="seasonality">Sazonalidade</TabsTrigger>
        <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
      </TabsList>

      <TabsContent value="forecast" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Previsão de Demanda
              {data.previsao_demanda && (
                <Badge variant="outline">
                  {(data.previsao_demanda.confidence * 100).toFixed(0)}% confiança
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {forecastData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip 
                      formatter={(value: any, name: string) => {
                        if (name === 'predicted') return [formatCurrency(Number(value)), 'Previsão']
                        if (name === 'lower') return [formatCurrency(Number(value)), 'Limite Inferior']
                        if (name === 'upper') return [formatCurrency(Number(value)), 'Limite Superior']
                        return [value, name]
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="upper" 
                      stackId="1" 
                      stroke="#8884d8" 
                      fill="#8884d8" 
                      fillOpacity={0.1}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="lower" 
                      stackId="1" 
                      stroke="#8884d8" 
                      fill="#ffffff" 
                      fillOpacity={1}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted" 
                      stroke="#2563eb" 
                      strokeWidth={3}
                      dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">
                Nenhuma previsão disponível
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="trends" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Análise de Tendências
              {data.analise_tendencias && (
                <div className="flex items-center gap-2">
                  {getTrendIcon(data.analise_tendencias.direction)}
                  <Badge variant="outline" className={getTrendColor(data.analise_tendencias.direction)}>
                    {data.analise_tendencias.direction}
                  </Badge>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.analise_tendencias ? (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {data.analise_tendencias.direction}
                    </div>
                    <div className="text-sm text-gray-500">Direção</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {(data.analise_tendencias.strength * 100).toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-500">Força</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {data.analise_tendencias.slope > 0 ? '+' : ''}{data.analise_tendencias.slope.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-500">Inclinação</div>
                  </div>
                </div>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{
                      name: 'Força da Tendência',
                      value: data.analise_tendencias.strength * 100
                    }]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip formatter={(value) => [`${value}%`, 'Força']} />
                      <Bar 
                        dataKey="value" 
                        fill={data.analise_tendencias.direction === 'crescente' ? '#10b981' : 
                              data.analise_tendencias.direction === 'decrescente' ? '#ef4444' : '#6b7280'}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">
                Nenhuma tendência detectada
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="seasonality" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Análise de Sazonalidade
              {data.analise_sazonalidade && (
                <Badge variant="outline">
                  {data.analise_sazonalidade.pattern}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {seasonalityData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={seasonalityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="intensity" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">
                Nenhum padrão sazonal detectado
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="recommendations" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Produtos Similares
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recommendationData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={recommendationData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="produto" type="category" width={100} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Similaridade']} />
                    <Bar dataKey="similarity" fill="#0088FE" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">
                Nenhuma recomendação disponível
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}