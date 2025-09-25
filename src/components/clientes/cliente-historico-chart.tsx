'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatNumber } from '@/lib/utils'
import type { CompraMensal } from '@/hooks/use-cliente-historico'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts'
import { TrendingUp, Calendar } from 'lucide-react'

interface ClienteHistoricoChartProps {
  comprasPorMes: CompraMensal[]
  loading?: boolean
}

export function ClienteHistoricoChart({ comprasPorMes, loading }: ClienteHistoricoChartProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="h-80 bg-slate-200 animate-pulse rounded" />
        </CardContent>
      </Card>
    )
  }

  if (!comprasPorMes || comprasPorMes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Evolução de Compras
          </CardTitle>
          <CardDescription>Compras mensais nos últimos 12 meses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center text-slate-500">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto mb-3 text-slate-400" />
              <p>Nenhuma compra encontrada no período</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Processar dados para o gráfico
  const dadosGrafico = comprasPorMes
    .sort((a, b) => `${a.ano}-${a.mes.toString().padStart(2, '0')}`.localeCompare(`${b.ano}-${b.mes.toString().padStart(2, '0')}`))
    .map(mes => ({
      periodo: `${mes.mes.toString().padStart(2, '0')}/${mes.ano}`,
      valor: mes.valorTotal,
      compras: mes.totalCompras,
      itens: mes.totalItens,
      quantidade: mes.quantidadeTotal
    }))

  // Calcular totais e médias
  const totalGeral = comprasPorMes.reduce((acc, mes) => acc + mes.valorTotal, 0)
  const totalCompras = comprasPorMes.reduce((acc, mes) => acc + mes.totalCompras, 0)
  const mediaMensal = totalGeral / Math.max(comprasPorMes.length, 1)

  // Calcular tendência (últimos 3 meses vs primeiros 3 meses)
  const ultimos3 = comprasPorMes.slice(0, 3)
  const primeiros3 = comprasPorMes.slice(-3)

  const mediaUltimos3 = ultimos3.reduce((acc, mes) => acc + mes.valorTotal, 0) / Math.max(ultimos3.length, 1)
  const mediaPrimeiros3 = primeiros3.reduce((acc, mes) => acc + mes.valorTotal, 0) / Math.max(primeiros3.length, 1)

  const tendencia = mediaPrimeiros3 > 0 ? (mediaUltimos3 / mediaPrimeiros3) : 1

  return (
    <div className="space-y-6">
      {/* Gráfico Principal */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Evolução de Compras
          </CardTitle>
          <CardDescription>
            Valor total em compras por mês • {formatCurrency(totalGeral)} total • {totalCompras} compras
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Métricas Resumo */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-slate-600">Média Mensal</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(mediaMensal)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-600">Tendência</p>
                <p className={`text-lg font-semibold ${tendencia >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                  {tendencia >= 1 ? '+' : ''}{((tendencia - 1) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-600">Meses Ativos</p>
                <p className="text-lg font-semibold text-slate-900">
                  {comprasPorMes.length}/12
                </p>
              </div>
            </div>

            {/* Gráfico de Barras */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosGrafico} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="periodo"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(value) => formatCurrency(value, true)}
                  />
                  <Tooltip
                    formatter={(value: any, name: string) => {
                      if (name === 'valor') return [formatCurrency(Number(value)), 'Valor Total']
                      return [formatNumber(Number(value)), name]
                    }}
                    labelFormatter={(label) => `Período: ${label}`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar
                    dataKey="valor"
                    fill="#3b82f6"
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gráfico de Linha para Quantidade de Compras */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Frequência de Compras</CardTitle>
          <CardDescription>Número de compras realizadas por mês</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dadosGrafico} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="periodo"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: any, name: string) => {
                    if (name === 'compras') return [formatNumber(Number(value)), 'Compras']
                    if (name === 'itens') return [formatNumber(Number(value)), 'Itens']
                    return [formatNumber(Number(value)), name]
                  }}
                  labelFormatter={(label) => `Período: ${label}`}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="compras"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="itens"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}