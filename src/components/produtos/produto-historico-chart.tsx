'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts'
import { TrendingUp, TrendingDown, Calendar, DollarSign, Package, BarChart3, LineChart as LineChartIcon, Activity } from 'lucide-react'

interface HistoricoMensal {
  ano: number
  mes: number
  mesNome: string
  mesAno: string
  totalVendas: number
  quantidadeTotal: number
  faturamentoTotal: number
  precoMedio: number
}


interface EstatisticasGerais {
  totalVendas: number
  quantidadeTotal: number
  faturamentoTotal: number
  precoMedio: number
  primeiraVenda: string | null
  ultimaVenda: string | null
  diasComVenda: number
}

interface ProdutoHistoricoChartProps {
  codigoProduto: string
  historicoMensal: HistoricoMensal[]
  estatisticasGerais: EstatisticasGerais
  loading?: boolean
}

type ChartType = 'quantidade' | 'faturamento' | 'vendas'
type ViewType = 'bar' | 'line' | 'area'

export function ProdutoHistoricoChart({
  codigoProduto,
  historicoMensal,
  estatisticasGerais,
  loading = false
}: ProdutoHistoricoChartProps) {
  const [chartType, setChartType] = useState<ChartType>('quantidade')
  const [viewType, setViewType] = useState<ViewType>('bar')

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
        <div className="h-64 bg-slate-200 animate-pulse rounded" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-200 animate-pulse rounded" />
          ))}
        </div>
      </div>
    )
  }

  // Preparar dados para o gráfico
  const chartData = historicoMensal.map(item => ({
    mes: item.mesNome.slice(0, 3), // Jan, Fev, etc.
    mesCompleto: item.mesNome,
    quantidade: item.quantidadeTotal,
    faturamento: item.faturamentoTotal,
    vendas: item.totalVendas,
    precoMedio: item.precoMedio
  }))

  // Calcular tendências
  const ultimosTresMeses = historicoMensal.slice(-3)
  const primeirosTresMeses = historicoMensal.slice(0, 3)

  const tendenciaQuantidade = ultimosTresMeses.reduce((sum, item) => sum + item.quantidadeTotal, 0) /
    Math.max(primeirosTresMeses.reduce((sum, item) => sum + item.quantidadeTotal, 0), 1)

  const tendenciaFaturamento = ultimosTresMeses.reduce((sum, item) => sum + item.faturamentoTotal, 0) /
    Math.max(primeirosTresMeses.reduce((sum, item) => sum + item.faturamentoTotal, 0), 1)

  // Encontrar a última venda (mês mais recente com vendas > 0)
  const ultimaVenda = historicoMensal.slice().reverse().find(item => item.totalVendas > 0)

  // Configurações do gráfico baseadas no tipo selecionado
  const getChartConfig = () => {
    switch (chartType) {
      case 'quantidade':
        return {
          dataKey: 'quantidade',
          name: 'Quantidade Vendida',
          color: '#3B82F6',
          formatter: (value: number) => formatNumber(value)
        }
      case 'faturamento':
        return {
          dataKey: 'faturamento',
          name: 'Faturamento',
          color: '#10B981',
          formatter: (value: number) => formatCurrency(value)
        }
      case 'vendas':
        return {
          dataKey: 'vendas',
          name: 'Número de Vendas',
          color: '#8B5CF6',
          formatter: (value: number) => `${value} vendas`
        }
    }
  }

  const config = getChartConfig()

  // Renderizar gráfico baseado no tipo de visualização
  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    }

    switch (viewType) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip
              formatter={(value: number) => [config.formatter(value), config.name]}
              labelFormatter={(label) => {
                const item = chartData.find(d => d.mes === label)
                return item?.mesCompleto || label
              }}
            />
            <Bar dataKey={config.dataKey} fill={config.color} radius={[4, 4, 0, 0]} />
          </BarChart>
        )

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip
              formatter={(value: number) => [config.formatter(value), config.name]}
              labelFormatter={(label) => {
                const item = chartData.find(d => d.mes === label)
                return item?.mesCompleto || label
              }}
            />
            <Line
              type="monotone"
              dataKey={config.dataKey}
              stroke={config.color}
              strokeWidth={3}
              dot={{ fill: config.color, strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        )

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip
              formatter={(value: number) => [config.formatter(value), config.name]}
              labelFormatter={(label) => {
                const item = chartData.find(d => d.mes === label)
                return item?.mesCompleto || label
              }}
            />
            <Area
              type="monotone"
              dataKey={config.dataKey}
              stroke={config.color}
              fillOpacity={0.3}
              fill={config.color}
            />
          </AreaChart>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header com controles */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Histórico de Vendas - 12 Meses
          </h3>
          <p className="text-sm text-slate-600">
            Produto: {codigoProduto}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tipo de dado */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <Button
              variant={chartType === 'quantidade' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setChartType('quantidade')}
              className="h-8 px-3 text-xs"
            >
              <Package className="h-3 w-3 mr-1" />
              Qtd
            </Button>
            <Button
              variant={chartType === 'faturamento' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setChartType('faturamento')}
              className="h-8 px-3 text-xs"
            >
              <DollarSign className="h-3 w-3 mr-1" />
              R$
            </Button>
            <Button
              variant={chartType === 'vendas' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setChartType('vendas')}
              className="h-8 px-3 text-xs"
            >
              <Calendar className="h-3 w-3 mr-1" />
              Vendas
            </Button>
          </div>

          {/* Tipo de visualização */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <Button
              variant={viewType === 'bar' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewType('bar')}
              className="h-8 px-2"
            >
              <BarChart3 className="h-3 w-3" />
            </Button>
            <Button
              variant={viewType === 'line' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewType('line')}
              className="h-8 px-2"
            >
              <LineChartIcon className="h-3 w-3" />
            </Button>
            <Button
              variant={viewType === 'area' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewType('area')}
              className="h-8 px-2"
            >
              <Activity className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Estatísticas resumidas */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Total Vendas</p>
                <p className="text-2xl font-bold">{formatNumber(estatisticasGerais.totalVendas)}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Quantidade</p>
                <p className="text-2xl font-bold">{formatNumber(estatisticasGerais.quantidadeTotal)}</p>
                <div className="flex items-center mt-1">
                  {tendenciaQuantidade > 1 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <Popover>
                    <PopoverTrigger asChild>
                      <span className={`text-xs cursor-help hover:underline ${tendenciaQuantidade > 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {((tendenciaQuantidade - 1) * 100).toFixed(1)}%
                      </span>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                      <div className="space-y-2">
                        <h4 className="font-medium">Tendência de Quantidade</h4>
                        <p className="text-sm text-slate-600">
                          Compara a média dos <strong>últimos 3 meses</strong> com a média dos <strong>primeiros 3 meses</strong> do período de 12 meses.
                        </p>
                        <p className="text-sm">
                          {tendenciaQuantidade > 1 ? (
                            <>
                              <span className="text-green-600 font-medium">
                                ↗️ Crescimento de {((tendenciaQuantidade - 1) * 100).toFixed(1)}%
                              </span>
                              <br />
                              <span className="text-slate-600">As vendas estão aumentando!</span>
                            </>
                          ) : (
                            <>
                              <span className="text-red-600 font-medium">
                                ↘️ Queda de {((1 - tendenciaQuantidade) * 100).toFixed(1)}%
                              </span>
                              <br />
                              <span className="text-slate-600">As vendas estão diminuindo.</span>
                            </>
                          )}
                        </p>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <Package className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Faturamento</p>
                <p className="text-2xl font-bold">{formatCurrency(estatisticasGerais.faturamentoTotal)}</p>
                <div className="flex items-center mt-1">
                  {tendenciaFaturamento > 1 ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <Popover>
                    <PopoverTrigger asChild>
                      <span className={`text-xs cursor-help hover:underline ${tendenciaFaturamento > 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {((tendenciaFaturamento - 1) * 100).toFixed(1)}%
                      </span>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                      <div className="space-y-2">
                        <h4 className="font-medium">Tendência de Faturamento</h4>
                        <p className="text-sm text-slate-600">
                          Compara o faturamento médio dos <strong>últimos 3 meses</strong> com o faturamento médio dos <strong>primeiros 3 meses</strong> do período de 12 meses.
                        </p>
                        <p className="text-sm">
                          {tendenciaFaturamento > 1 ? (
                            <>
                              <span className="text-green-600 font-medium">
                                ↗️ Crescimento de {((tendenciaFaturamento - 1) * 100).toFixed(1)}%
                              </span>
                              <br />
                              <span className="text-slate-600">O faturamento está aumentando!</span>
                            </>
                          ) : (
                            <>
                              <span className="text-red-600 font-medium">
                                ↘️ Queda de {((1 - tendenciaFaturamento) * 100).toFixed(1)}%
                              </span>
                              <br />
                              <span className="text-slate-600">O faturamento está diminuindo.</span>
                            </>
                          )}
                        </p>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Última Venda</p>
                {ultimaVenda ? (
                  <>
                    <p className="text-2xl font-bold">{formatNumber(ultimaVenda.quantidadeTotal)} un</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {ultimaVenda.mesNome} {ultimaVenda.ano}
                    </p>
                  </>
                ) : (
                  <p className="text-2xl font-bold text-slate-400">Nenhuma venda</p>
                )}
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico principal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {config.name} - Últimos 12 Meses
          </CardTitle>
          <CardDescription>
            Evolução {chartType === 'quantidade' ? 'da quantidade vendida' :
                     chartType === 'faturamento' ? 'do faturamento' :
                     'do número de vendas'} por mês
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}