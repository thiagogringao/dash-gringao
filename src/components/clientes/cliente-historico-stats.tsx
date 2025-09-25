'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber } from '@/lib/utils'
import type { EstatisticasCliente } from '@/hooks/use-cliente-historico'
import {
  ShoppingCart,
  Package,
  TrendingUp,
  Calendar,
  Clock,
  DollarSign
} from 'lucide-react'

interface ClienteHistoricoStatsProps {
  estatisticas: EstatisticasCliente
  loading?: boolean
}

export function ClienteHistoricoStats({ estatisticas, loading }: ClienteHistoricoStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-lg" />
        ))}
      </div>
    )
  }

  const frequenciaCompras = estatisticas.diasComCompra > 0
    ? (365 / estatisticas.diasComCompra).toFixed(1)
    : '0'

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {/* Total de Compras */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Compras</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatNumber(estatisticas.totalCompras)}
              </p>
            </div>
            <ShoppingCart className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      {/* Total de Itens */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Itens</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatNumber(estatisticas.totalItens)}
              </p>
            </div>
            <Package className="h-8 w-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      {/* Valor Total */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Total Gasto</p>
              <p className="text-lg font-bold text-green-600">
                {formatCurrency(estatisticas.valorTotalCompras)}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </CardContent>
      </Card>

      {/* Ticket Médio */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Ticket Médio</p>
              <p className="text-lg font-bold text-blue-600">
                {formatCurrency(estatisticas.ticketMedio)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>

      {/* Frequência de Compras */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Frequência</p>
              <p className="text-lg font-bold text-purple-600">
                {frequenciaCompras}x/ano
              </p>
              <p className="text-xs text-slate-500">
                {estatisticas.diasComCompra} dias únicos
              </p>
            </div>
            <Clock className="h-8 w-8 text-purple-500" />
          </div>
        </CardContent>
      </Card>

      {/* Período de Relacionamento */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Relacionamento</p>
              {estatisticas.primeiraCompra && estatisticas.ultimaCompra && (
                <>
                  <p className="text-sm font-medium text-slate-900">
                    {new Date(estatisticas.primeiraCompra).toLocaleDateString('pt-BR')}
                  </p>
                  <p className="text-xs text-slate-500">
                    até {new Date(estatisticas.ultimaCompra).toLocaleDateString('pt-BR')}
                  </p>
                </>
              )}
            </div>
            <Calendar className="h-8 w-8 text-orange-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}