'use client'

import { useState } from 'react'
import { useVendasMetricas, useVendasPeriodo, useComparacaoPeriodos } from '@/hooks/use-vendas'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PeriodSelector } from './period-selector'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Calendar,
  ArrowUp,
  ArrowDown,
  Minus,
  GitCompare
} from 'lucide-react'
export function VendasDashboard() {
  const [dataFiltro, setDataFiltro] = useState(new Date('2025-09-16'))
  const [modoComparacao, setModoComparacao] = useState(false)
  const [tipoPeriodo, setTipoPeriodo] = useState<'dia' | 'mes' | 'ano'>('dia')
  const [mesSelecionado, setMesSelecionado] = useState(new Date().getMonth() + 1)
  const [anoSelecionado, setAnoSelecionado] = useState(new Date().getFullYear())

  // Estados para o segundo período na comparação
  const [tipoPeriodo2, setTipoPeriodo2] = useState<'dia' | 'mes' | 'ano'>('dia')
  const [dataComparacao2, setDataComparacao2] = useState<Date | undefined>()
  const [mesSelecionado2, setMesSelecionado2] = useState(new Date().getMonth())
  const [anoSelecionado2, setAnoSelecionado2] = useState(new Date().getFullYear())

  const { data: metricas, isLoading, error } = useVendasMetricas(
    tipoPeriodo === 'dia' ? dataFiltro.toISOString().split('T')[0] : undefined
  )


  const { data: metricasPeriodo, isLoading: isLoadingPeriodo } = useVendasPeriodo(
    tipoPeriodo === 'mes' ? 'mes' : tipoPeriodo === 'ano' ? 'ano' : 'mes',
    tipoPeriodo === 'mes' ? mesSelecionado : undefined,
    tipoPeriodo === 'mes' || tipoPeriodo === 'ano' ? anoSelecionado : undefined
  )

  // Usar dados do período ou do dia específico
  const dadosAtivos = tipoPeriodo === 'dia' ? metricas : metricasPeriodo
  const carregandoDados = tipoPeriodo === 'dia' ? isLoading : isLoadingPeriodo

  // Query para comparação de períodos
  const { data: comparacao } = useComparacaoPeriodos(
    tipoPeriodo,
    tipoPeriodo2,
    tipoPeriodo === 'dia' ? dataFiltro.toISOString().split('T')[0] : undefined,
    tipoPeriodo === 'mes' ? mesSelecionado : undefined,
    tipoPeriodo === 'mes' || tipoPeriodo === 'ano' ? anoSelecionado : undefined,
    tipoPeriodo2 === 'dia' ? dataComparacao2?.toISOString().split('T')[0] : undefined,
    tipoPeriodo2 === 'mes' ? mesSelecionado2 : undefined,
    tipoPeriodo2 === 'mes' || tipoPeriodo2 === 'ano' ? anoSelecionado2 : undefined
  )

  const comparacaoHabilitada = modoComparacao && (
    (tipoPeriodo2 === 'dia' && dataComparacao2) ||
    (tipoPeriodo2 === 'mes' && mesSelecionado2 && anoSelecionado2) ||
    (tipoPeriodo2 === 'ano' && anoSelecionado2)
  )

  if (carregandoDados) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-16 bg-slate-200 animate-pulse rounded" />
                <div className="h-4 w-4 bg-slate-200 animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-24 bg-slate-200 animate-pulse rounded mb-2" />
                <div className="h-3 w-32 bg-slate-200 animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">Erro ao carregar dados</CardTitle>
          <CardDescription>
            Ocorreu um erro ao buscar os dados de vendas. Verifique a conexão com o banco de dados.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!dadosAtivos) return null

  const formatPercentage = (value: number) => {
    const formatted = value.toFixed(1)
    const isPositive = value >= 0
    const isZero = Math.abs(value) < 0.1

    return {
      value: `${formatted}%`,
      isPositive,
      isZero,
      icon: isZero ? Minus : (isPositive ? ArrowUp : ArrowDown)
    }
  }


  const crescimentoDiario = formatPercentage(dadosAtivos?.crescimentoDiario || 0)
  const crescimentoMensal = formatPercentage(dadosAtivos?.crescimentoMensal || 0)
  const crescimentoAnual = formatPercentage(dadosAtivos?.comparativoAnoAnterior?.crescimento || 0)

  return (
    <TooltipProvider>
      <div className="space-y-6">
      {/* Filtros */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Período Principal */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Período de Análise</CardTitle>
            <CardDescription>
              Selecione o período para visualizar as métricas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PeriodSelector
              tipoPeriodo={tipoPeriodo}
              onTipoPeriodoChange={setTipoPeriodo}
              dataFiltro={dataFiltro}
              onDataChange={(date) => date && setDataFiltro(date)}
              mesSelecionado={mesSelecionado}
              onMesChange={setMesSelecionado}
              anoSelecionado={anoSelecionado}
              onAnoChange={setAnoSelecionado}
              datePlaceholder="Selecione a data"
            />
          </CardContent>
        </Card>

        {/* Comparação */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <GitCompare className="h-5 w-5" />
              Comparação
            </CardTitle>
            <CardDescription>
              Compare com outro período (opcional)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Button
                  variant={modoComparacao ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setModoComparacao(!modoComparacao)}
                  className="w-full"
                >
                  {modoComparacao ? 'Desativar Comparação' : 'Ativar Comparação'}
                </Button>
              </div>

              {modoComparacao && (
                <div className="border-t pt-4">
                  <PeriodSelector
                    tipoPeriodo={tipoPeriodo2}
                    onTipoPeriodoChange={setTipoPeriodo2}
                    dataFiltro={dataComparacao2}
                    onDataChange={setDataComparacao2}
                    mesSelecionado={mesSelecionado2}
                    onMesChange={setMesSelecionado2}
                    anoSelecionado={anoSelecionado2}
                    onAnoChange={setAnoSelecionado2}
                    label="Período para Comparar"
                    datePlaceholder="Data de comparação"
                    compact
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Métricas Principais */}
      <div>
        <h2 className="text-xl font-semibold mb-4 text-slate-800">Métricas de Vendas</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Líquido</CardTitle>
            <DollarSign className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-700">
              {formatCurrency(dadosAtivos.totalVendas)}
            </div>
            <div className="flex items-center gap-1 text-xs">
              <crescimentoDiario.icon className={`h-3 w-3 ${
                crescimentoDiario.isZero
                  ? 'text-slate-500'
                  : crescimentoDiario.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }`} />
              <span className={
                crescimentoDiario.isZero
                  ? 'text-slate-500'
                  : crescimentoDiario.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }>
                {crescimentoDiario.value} vs ontem
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Descontos</CardTitle>
            <ArrowDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(dadosAtivos.totalDescontos || 0)}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-slate-500 cursor-help underline decoration-dotted">
                  {dadosAtivos.totalDescontos && dadosAtivos.totalVendas > 0
                    ? `${(((dadosAtivos.totalDescontos || 0) / (dadosAtivos.totalVendas + (dadosAtivos.totalDescontos || 0))) * 100).toFixed(1)}% do bruto`
                    : 'Sem descontos'
                  }
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <div className="max-w-xs">
                  <p className="font-medium">Total de Descontos</p>
                  <p className="text-sm">
                    Valor total dos descontos aplicados nas vendas
                    {tipoPeriodo === 'dia' && ' deste dia'}
                    {tipoPeriodo === 'mes' && ' deste mês'}
                    {tipoPeriodo === 'ano' && ' deste ano'}
                  </p>
                  <p className="text-xs mt-1 opacity-75">
                    Percentual calculado sobre o valor bruto (vendas + descontos)
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
            <ShoppingCart className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-700">
              {formatCurrency(dadosAtivos.ticketMedio)}
            </div>
            <p className="text-xs text-slate-500">
              Por venda realizada
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quantidade de Vendas</CardTitle>
            <Users className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-700">
              {formatNumber(dadosAtivos.quantidadeVendas)}
            </div>
            <p className="text-xs text-slate-500">
              Transações realizadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Margem de Lucro</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-700">
              {(dadosAtivos.margemLucro || 0).toFixed(1)}%
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-slate-500 cursor-help underline decoration-dotted">
                  Baseado no custo dos produtos
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <div className="max-w-xs">
                  <p className="font-medium">Margem de Lucro</p>
                  <p className="text-sm">
                    Percentual de lucro obtido sobre as vendas
                    {tipoPeriodo === 'dia' && ' deste dia'}
                    {tipoPeriodo === 'mes' && ' deste mês'}
                    {tipoPeriodo === 'ano' && ' deste ano'}
                  </p>
                  <p className="text-xs mt-1 opacity-75">
                    Fórmula: ((Vendas - Custo) / Vendas) × 100
                  </p>
                  <p className="text-xs opacity-75">
                    Baseado nos custos cadastrados dos produtos
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>
        </div>
      </div>

      {/* Comparativos Temporais */}
      <div>
        <h2 className="text-xl font-semibold mb-4 text-slate-800">Comparativos Temporais</h2>
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vs Mês Passado</CardTitle>
            <Calendar className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <crescimentoMensal.icon className={`h-5 w-5 ${
                crescimentoMensal.isZero
                  ? 'text-slate-500'
                  : crescimentoMensal.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }`} />
              <span className={`text-xl font-bold ${
                crescimentoMensal.isZero
                  ? 'text-slate-500'
                  : crescimentoMensal.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }`}>
                {crescimentoMensal.value}
              </span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-slate-500 mt-1 cursor-help underline decoration-dotted">
                  Mesmo dia do mês anterior
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <div className="max-w-xs">
                  <p className="font-medium">Comparação com mês anterior</p>
                  <p className="text-sm">
                    {tipoPeriodo === 'dia' && 'Compara as vendas deste dia com o mesmo dia do mês passado'}
                    {tipoPeriodo === 'mes' && 'Compara as vendas deste mês com o mês anterior'}
                    {tipoPeriodo === 'ano' && 'Compara as vendas deste ano com o mesmo período do ano anterior'}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vs Ano Passado</CardTitle>
            <Calendar className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <crescimentoAnual.icon className={`h-5 w-5 ${
                crescimentoAnual.isZero
                  ? 'text-slate-500'
                  : crescimentoAnual.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }`} />
              <span className={`text-xl font-bold ${
                crescimentoAnual.isZero
                  ? 'text-slate-500'
                  : crescimentoAnual.isPositive
                    ? 'text-green-600'
                    : 'text-red-600'
              }`}>
                {crescimentoAnual.value}
              </span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="text-xs text-slate-500 mt-1 cursor-help underline decoration-dotted">
                  {formatCurrency(dadosAtivos.comparativoAnoAnterior?.mesmodia || 0)} no ano passado
                </p>
              </TooltipTrigger>
              <TooltipContent>
                <div className="max-w-xs">
                  <p className="font-medium">Comparação com ano anterior</p>
                  <p className="text-sm">
                    {tipoPeriodo === 'dia' && 'Compara as vendas deste dia com o mesmo dia do ano passado'}
                    {tipoPeriodo === 'mes' && 'Compara as vendas deste mês com o mesmo mês do ano passado'}
                    {tipoPeriodo === 'ano' && 'Compara as vendas deste ano com o ano anterior completo'}
                  </p>
                  <p className="text-xs mt-1 opacity-75">
                    Valor: {formatCurrency(dadosAtivos.comparativoAnoAnterior?.mesmodia || 0)}
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status do Dia</CardTitle>
            {dadosAtivos.totalVendas > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-xl font-bold ${
              dadosAtivos.totalVendas > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {dadosAtivos.totalVendas > 0 ? 'Ativo' : 'Sem Vendas'}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {new Date(dataFiltro).toLocaleDateString('pt-BR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </CardContent>
        </Card>
        </div>
      </div>

      {/* Comparação Detalhada */}
      {comparacaoHabilitada && comparacao && (
        <div>
          <h2 className="text-xl font-semibold mb-4 text-slate-800">Comparação Detalhada</h2>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GitCompare className="h-5 w-5" />
                {comparacao.data1.periodo} vs {comparacao.data2.periodo}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-600">Total Líquido</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data1.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data1.totalVendas)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data2.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data2.totalVendas)}</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  {(() => {
                    const IconComponent = formatPercentage(comparacao.comparativo.totalVendas).icon;
                    return IconComponent ? (
                      <IconComponent className={`h-4 w-4 ${
                        formatPercentage(comparacao.comparativo.totalVendas).isZero
                          ? 'text-slate-500'
                          : formatPercentage(comparacao.comparativo.totalVendas).isPositive
                            ? 'text-green-600'
                            : 'text-red-600'
                      }`} />
                    ) : null;
                  })()}
                  <span className={`text-sm font-medium ${
                    formatPercentage(comparacao.comparativo.totalVendas).isZero
                      ? 'text-slate-500'
                      : formatPercentage(comparacao.comparativo.totalVendas).isPositive
                        ? 'text-green-600'
                        : 'text-red-600'
                  }`}>
                    {formatPercentage(comparacao.comparativo.totalVendas).value}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-600">Ticket Médio</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data1.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data1.ticketMedio)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data2.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data2.ticketMedio)}</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  {(() => {
                    const IconComponent = formatPercentage(comparacao.comparativo.ticketMedio).icon;
                    return IconComponent ? (
                      <IconComponent className={`h-4 w-4 ${
                        formatPercentage(comparacao.comparativo.ticketMedio).isZero
                          ? 'text-slate-500'
                          : formatPercentage(comparacao.comparativo.ticketMedio).isPositive
                            ? 'text-green-600'
                            : 'text-red-600'
                      }`} />
                    ) : null;
                  })()}
                  <span className={`text-sm font-medium ${
                    formatPercentage(comparacao.comparativo.ticketMedio).isZero
                      ? 'text-slate-500'
                      : formatPercentage(comparacao.comparativo.ticketMedio).isPositive
                        ? 'text-green-600'
                        : 'text-red-600'
                  }`}>
                    {formatPercentage(comparacao.comparativo.ticketMedio).value}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-600">Quantidade Vendas</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data1.periodo}
                  </span>
                  <span className="font-medium">{formatNumber(comparacao.data1.quantidadeVendas)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data2.periodo}
                  </span>
                  <span className="font-medium">{formatNumber(comparacao.data2.quantidadeVendas)}</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  {(() => {
                    const IconComponent = formatPercentage(comparacao.comparativo.quantidadeVendas).icon;
                    return IconComponent ? (
                      <IconComponent className={`h-4 w-4 ${
                        formatPercentage(comparacao.comparativo.quantidadeVendas).isZero
                          ? 'text-slate-500'
                          : formatPercentage(comparacao.comparativo.quantidadeVendas).isPositive
                            ? 'text-green-600'
                            : 'text-red-600'
                      }`} />
                    ) : null;
                  })()}
                  <span className={`text-sm font-medium ${
                    formatPercentage(comparacao.comparativo.quantidadeVendas).isZero
                      ? 'text-slate-500'
                      : formatPercentage(comparacao.comparativo.quantidadeVendas).isPositive
                        ? 'text-green-600'
                        : 'text-red-600'
                  }`}>
                    {formatPercentage(comparacao.comparativo.quantidadeVendas).value}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-600">Descontos</h4>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data1.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data1.totalDescontos)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {comparacao.data2.periodo}
                  </span>
                  <span className="font-medium">{formatCurrency(comparacao.data2.totalDescontos)}</span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t">
                  {(() => {
                    const IconComponent = formatPercentage(comparacao.comparativo.descontos).icon;
                    return IconComponent ? (
                      <IconComponent className={`h-4 w-4 ${
                        formatPercentage(comparacao.comparativo.descontos).isZero
                          ? 'text-slate-500'
                          : formatPercentage(comparacao.comparativo.descontos).isPositive
                            ? 'text-red-600'
                            : 'text-green-600'
                      }`} />
                    ) : null;
                  })()}
                  <span className={`text-sm font-medium ${
                    formatPercentage(comparacao.comparativo.descontos).isZero
                      ? 'text-slate-500'
                      : formatPercentage(comparacao.comparativo.descontos).isPositive
                        ? 'text-red-600'
                        : 'text-green-600'
                  }`}>
                    {formatPercentage(comparacao.comparativo.descontos).value}
                  </span>
                </div>
              </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </TooltipProvider>
  )
}