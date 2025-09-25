'use client'

import { useState } from 'react'
import { useDashboardMetricas } from '@/hooks/use-dashboard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import GraficosVendas from './graficos-vendas'
import ModalEstoqueBaixo from './modal-estoque-baixo'
import ModalVendasHoje from './modal-vendas-hoje'
import ModalNovosClientes from './modal-novos-clientes'
import TooltipProduto from './tooltip-produto'
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Calendar,
  ShoppingCart,
  AlertTriangle
} from 'lucide-react'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function formatPercentage(value: number) {
  const isPositive = value >= 0
  return {
    formatted: `${isPositive ? '+' : ''}${value.toFixed(1)}%`,
    icon: isPositive ? TrendingUp : TrendingDown,
    color: isPositive ? 'text-green-600' : 'text-red-600'
  }
}

export default function DashboardMetricas() {
  const { data: metricas, isLoading, error } = useDashboardMetricas()
  const [isModalEstoqueBaixoOpen, setIsModalEstoqueBaixoOpen] = useState(false)
  const [isModalVendasHojeOpen, setIsModalVendasHojeOpen] = useState(false)
  const [isModalNovosClientesOpen, setIsModalNovosClientesOpen] = useState(false)
  
  console.log('Dashboard Metricas - isModalVendasHojeOpen:', isModalVendasHojeOpen)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
              <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="h-4 w-4" />
            <span>Erro ao carregar métricas do dashboard</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Se não há métricas, criar dados de fallback para mostrar o card
  const metricasComFallback = metricas || {
    totalClientes: 0,
    faturamentoTotal: 0,
    faturamentoMensal: 0,
    ticketMedio: 0,
    produtosEstoqueBaixo: 0,
    vendaHoje: 0,
    clientesNovos: 0,
    top5Produtos: [],
    evolucaoVendas: [],
    crescimentoMensal: 0,
    mesAtual: 'Carregando...',
    ultimaCompra: null
  }

  const crescimento = formatPercentage(metricasComFallback.crescimentoMensal)
  const IconeCrescimento = crescimento.icon

  return (
    <div className="space-y-6">
      {/* Indicadores de Data */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Calendar className="h-5 w-5 text-gray-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                📊 Dados de {metricasComFallback.mesAtual}
              </p>
              <p className="text-xs text-gray-700">
                Métricas atualizadas automaticamente
              </p>
            </div>
          </div>
          {metricasComFallback.ultimaCompra && (
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                Última compra: {metricasComFallback.ultimaCompra}
              </p>
              <p className="text-xs text-gray-700">
                Data mais recente no sistema
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total de Clientes */}
        <Card
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setIsModalNovosClientesOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total de Clientes
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {metricasComFallback.totalClientes.toLocaleString('pt-BR')}
            </div>
            <p className="text-xs text-blue-600">
              {metricasComFallback.clientesNovos} novos este mês • Clique para ver detalhes
            </p>
          </CardContent>
        </Card>

        {/* Faturamento do Ano */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Faturamento do Ano
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(metricasComFallback.faturamentoTotal)}
            </div>
            <p className="text-xs text-gray-500">
              Acumulado no ano atual
            </p>
          </CardContent>
        </Card>

        {/* Faturamento Mensal */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Faturamento Mensal
            </CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(metricasComFallback.faturamentoMensal)}
            </div>
            <div className={`flex items-center space-x-1 text-xs ${crescimento.color}`}>
              <IconeCrescimento className="h-3 w-3" />
              <span>{crescimento.formatted} vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        {/* Ticket Médio */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Ticket Médio
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(metricasComFallback.ticketMedio)}
            </div>
            <p className="text-xs text-gray-500">
              Por venda realizada
            </p>
          </CardContent>
        </Card>

        {/* Vendas de Hoje */}
        <Card 
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={(e) => {
            console.log('Clicando no card Vendas de Hoje - evento:', e)
            console.log('Estado atual antes:', isModalVendasHojeOpen)
            setIsModalVendasHojeOpen(true)
            console.log('SetState chamado para true')
          }}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Vendas de Hoje
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(metricasComFallback.vendaHoje)}
            </div>
            <p className="text-xs text-green-600">
              Vendas realizadas hoje • Clique para ver detalhes
            </p>
          </CardContent>
        </Card>

        {/* Produtos Estoque Baixo */}
        <Card 
          className="cursor-pointer hover:bg-gray-50 transition-colors"
          onClick={() => setIsModalEstoqueBaixoOpen(true)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Estoque Baixo
            </CardTitle>
            <Package className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {metricasComFallback.produtosEstoqueBaixo}
            </div>
            <p className="text-xs text-red-600">
              Produtos precisam reposição • Clique para ver detalhes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top 5 Produtos e Evolução das Vendas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Produtos */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Top 5 Produtos do Mês
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metricasComFallback.top5Produtos.length > 0 ? (
                metricasComFallback.top5Produtos.map((produto: { codigo: string; produto: string; quantidadeVendida: number; totalVendas: number; imagem?: string | null }, index: number) => (
                  <TooltipProduto
                      key={`${produto.codigo}-${index}`}
                      codigo={produto.codigo}
                      descricao={produto.produto}
                      imagem={produto.imagem ?? null}
                  >
                    <div className="flex justify-between items-center cursor-pointer hover:bg-gray-50 rounded-lg p-2 transition-colors">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {produto.produto}
                        </p>
                        <p className="text-xs text-gray-500">
                          {produto.quantidadeVendida} unidades vendidas
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-green-600">
                          {formatCurrency(produto.totalVendas)}
                        </p>
                      </div>
                    </div>
                  </TooltipProduto>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Nenhum produto vendido neste mês
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Evolução das Vendas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Evolução das Vendas (6 meses)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metricasComFallback.evolucaoVendas.length > 0 ? (
                metricasComFallback.evolucaoVendas.map((periodo: { mes: number; ano: number; total: number; mesNome: string }, index: number) => (
                  <div key={`${periodo.mesNome}-${index}`} className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {periodo.mesNome}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-blue-600">
                        {formatCurrency(periodo.total)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Dados insuficientes para mostrar evolução
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seção de Gráficos */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            📊 Visualizações Gráficas
          </h2>
        </div>
        <GraficosVendas />
      </div>

      {/* Modal de Estoque Baixo */}
      <ModalEstoqueBaixo
        isOpen={isModalEstoqueBaixoOpen}
        onClose={() => setIsModalEstoqueBaixoOpen(false)}
      />

      {/* Modal de Vendas de Hoje */}
      <ModalVendasHoje
        isOpen={isModalVendasHojeOpen}
        onClose={() => setIsModalVendasHojeOpen(false)}
      />

      {/* Modal de Novos Clientes */}
      <ModalNovosClientes
        isOpen={isModalNovosClientesOpen}
        onClose={() => setIsModalNovosClientesOpen(false)}
        periodo="mes"
      />

    </div>
  )
}