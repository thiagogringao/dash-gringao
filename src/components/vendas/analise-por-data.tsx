'use client'

import { useState } from 'react'
import { useAnaliseVendas } from '@/hooks/use-analise-vendas'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { Loader2, Calendar, DollarSign, ShoppingCart, Package, TrendingUp, Award, Receipt, Percent } from 'lucide-react'

export function AnalisePorData() {
  const [dataInicial, setDataInicial] = useState('2025-09-01')
  const [dataFinal, setDataFinal] = useState('2025-09-16')
  const [periodoAtivo, setPeriodoAtivo] = useState(false)

  const { data: analise, isLoading, error } = useAnaliseVendas(
    periodoAtivo ? dataInicial : '',
    periodoAtivo ? dataFinal : ''
  )

  const handleAnalyze = () => {
    setPeriodoAtivo(true)
  }

  const handleReset = () => {
    setPeriodoAtivo(false)
  }

  return (
    <div className="space-y-6">
      {/* Seletor de Período */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Análise de Vendas por Período
          </CardTitle>
          <CardDescription>
            Selecione o período para análise detalhada das vendas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dataInicial">Data Inicial</Label>
              <Input
                id="dataInicial"
                type="date"
                value={dataInicial}
                onChange={(e) => setDataInicial(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dataFinal">Data Final</Label>
              <Input
                id="dataFinal"
                type="date"
                value={dataFinal}
                onChange={(e) => setDataFinal(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleAnalyze}
              disabled={isLoading || !dataInicial || !dataFinal}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Analisar Período
            </Button>
            {periodoAtivo && (
              <Button variant="outline" onClick={handleReset}>
                Limpar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Erro */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-800">Erro ao carregar análise: {error.message}</p>
          </CardContent>
        </Card>
      )}

      {/* Resultados da Análise */}
      {analise && (
        <>
          {/* Métricas Principais */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Vendido</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(analise.metricas.totalVendidoReais)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Em {analise.periodo.totalDias} dias
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Boletas</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {formatNumber(analise.metricas.totalBoletas)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Ticket médio: {formatCurrency(analise.metricas.ticketMedio)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Qtd Produtos</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  {formatNumber(analise.metricas.totalQuantidadeProdutos)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {analise.metricas.produtosDiferentes} produtos diferentes
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Desconto</CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {formatCurrency(analise.metricas.totalDesconto)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {((analise.metricas.totalDesconto / (analise.metricas.totalVendidoReais + analise.metricas.totalDesconto)) * 100).toFixed(1)}% do total
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Produto Mais Vendido */}
          {analise.produtoMaisVendido && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Produto Mais Vendido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Produto</p>
                    <p className="text-lg font-semibold">{analise.produtoMaisVendido.descricao}</p>
                    <p className="text-sm text-muted-foreground">Código: {analise.produtoMaisVendido.codigoProduto}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Quantidade</p>
                    <p className="text-lg font-semibold text-blue-600">
                      {formatNumber(analise.produtoMaisVendido.quantidadeVendida)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Valor Total</p>
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(analise.produtoMaisVendido.valorTotalVendido)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Boletas</p>
                    <p className="text-lg font-semibold text-purple-600">
                      {formatNumber(analise.produtoMaisVendido.boletasComProduto)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top 10 Produtos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top 10 Produtos Mais Vendidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analise.top10Produtos.map((produto, index) => (
                  <div key={`${produto.codigoProduto}-${index}`} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{produto.descricao}</p>
                        <p className="text-sm text-muted-foreground">Código: {produto.codigoProduto}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatNumber(produto.quantidadeVendida)} un</p>
                      <p className="text-sm text-green-600">{formatCurrency(produto.valorTotalVendido)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Vendas por Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Vendas por Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {analise.vendasPorData.map((dia) => (
                  <div key={dia.data} className="grid grid-cols-2 md:grid-cols-6 gap-2 p-3 bg-slate-50 rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{new Date(dia.data + 'T00:00:00').toLocaleDateString('pt-BR')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Boletas</p>
                      <p className="font-semibold">{formatNumber(dia.boletas)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Produtos</p>
                      <p className="font-semibold">{formatNumber(dia.quantidadeProdutos)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-semibold text-green-600">{formatCurrency(dia.totalVendido)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Desconto</p>
                      <p className="font-semibold text-orange-600">{formatCurrency(dia.totalDesconto)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Diferentes</p>
                      <p className="font-semibold">{formatNumber(dia.produtosDiferentes)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}