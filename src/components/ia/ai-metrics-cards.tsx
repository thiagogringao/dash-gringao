'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Brain, TrendingUp, Target, Zap, AlertTriangle, CheckCircle } from 'lucide-react'
import { formatCurrency, formatNumber } from '@/lib/utils'

interface AIMetricsCardsProps {
  data?: {
    confidence: number
    accuracy: number
    predictions: number
    recommendations: number
    trends: {
      direction: 'crescente' | 'decrescente' | 'estável'
      strength: number
    }
    insights: string[]
  }
  loading?: boolean
}

export function AIMetricsCards({ data, loading }: AIMetricsCardsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confiança IA - Joias</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">--</div>
            <p className="text-xs text-muted-foreground">Aguardando dados</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Precisão - Análise Joias</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">--</div>
            <p className="text-xs text-muted-foreground">Aguardando análise</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Previsões - Joias</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">--</div>
            <p className="text-xs text-muted-foreground">Nenhuma previsão de joias</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recomendações - Joias</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-400">--</div>
            <p className="text-xs text-muted-foreground">Nenhuma recomendação de joias</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.8) return <CheckCircle className="h-4 w-4 text-green-600" />
    if (confidence >= 0.6) return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    return <AlertTriangle className="h-4 w-4 text-red-600" />
  }

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'crescente':
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'decrescente':
        return <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
      default:
        return <TrendingUp className="h-4 w-4 text-gray-600 rotate-90" />
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Confiança da IA */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Confiança IA - Joias</CardTitle>
          {getConfidenceIcon(data.confidence)}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${getConfidenceColor(data.confidence)}`}>
            {(data.confidence * 100).toFixed(0)}%
          </div>
          <div className="mt-2">
            <Progress value={data.confidence * 100} className="h-2" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {data.confidence >= 0.8 ? 'Alta confiança' : 
             data.confidence >= 0.6 ? 'Confiança moderada' : 'Baixa confiança'}
          </p>
        </CardContent>
      </Card>

      {/* Precisão do Modelo */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Precisão - Análise Joias</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {(data.accuracy * 100).toFixed(1)}%
          </div>
          <div className="mt-2">
            <Progress value={data.accuracy * 100} className="h-2" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            R² = {data.accuracy.toFixed(3)}
          </p>
        </CardContent>
      </Card>

      {/* Previsões Geradas */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Previsões - Joias</CardTitle>
          {getTrendIcon(data.trends.direction)}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatNumber(data.predictions)}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={data.trends.direction === 'crescente' ? 'default' : 
                           data.trends.direction === 'decrescente' ? 'destructive' : 'secondary'}>
              {data.trends.direction}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {(data.trends.strength * 100).toFixed(0)}% força
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Recomendações */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Recomendações - Joias</CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatNumber(data.recommendations)}
          </div>
          <p className="text-xs text-muted-foreground">
            {data.insights.length} insights gerados
          </p>
        </CardContent>
      </Card>
    </div>
  )
}