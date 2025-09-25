'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { useClienteStats } from '@/hooks/use-clientes'
import {
  Users,
  DollarSign,
  MapPin,
  TrendingUp
} from 'lucide-react'

interface ClienteStatsProps {
  onCategoryFilter?: (categoria: string) => void
}

export function ClienteStats({ onCategoryFilter }: ClienteStatsProps) {
  const { data: stats, isLoading, error } = useClienteStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-lg" />
        ))}
      </div>
    )
  }

  if (error || !stats) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4">
          <p className="text-red-700 text-sm">
            Erro ao carregar estatísticas dos clientes
          </p>
        </CardContent>
      </Card>
    )
  }


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total de Clientes */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Total</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatNumber(stats.totalClientes)}
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>


      {/* Valor Total de Compras */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Faturamento</p>
              <p className="text-lg font-bold text-green-600">
                {formatCurrency(stats.valorTotalCompras)}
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
                {formatCurrency(stats.ticketMedioGeral)}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500" />
          </div>
        </CardContent>
      </Card>


      {/* Top Cidades */}
      {stats.cidadesMaisCompradores && stats.cidadesMaisCompradores.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Cidades com Mais Compradores
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {stats.cidadesMaisCompradores.slice(0, 2).map((cidade: { cidade: string; uf: string; quantidade: number }, index: number) => (
                <div key={`${cidade.cidade}-${cidade.uf}`} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="text-lg font-semibold text-slate-900">
                      {formatNumber(cidade.quantidade)}
                    </div>
                    {index === 0 && (
                      <Badge variant="outline" className="bg-yellow-50 border-yellow-200 text-yellow-800 text-xs">
                        #1
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-slate-600">
                    {cidade.cidade}, {cidade.uf}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}