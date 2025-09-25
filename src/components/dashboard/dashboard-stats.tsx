'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useDashboard } from '@/hooks/use-dashboard'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  PieChart 
} from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart as RechartsPieChart, Pie, Cell } from 'recharts'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

export function DashboardStats() {
  const { data: dashboard, isLoading, error } = useDashboard()

  if (isLoading) {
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
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-200 animate-pulse rounded" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-slate-200 animate-pulse rounded" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">Erro ao carregar dashboard</CardTitle>
          <CardDescription>
            Ocorreu um erro ao buscar os dados. Verifique a conexão com o banco de dados.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!dashboard) return null

  // Preparar dados para gráficos
  const categoriaData = dashboard.estatisticasPorCategoria
    .filter(item => item.categoria_nome)
    .slice(0, 8)
    .map((item, index) => ({
      id: `categoria-${index}`,
      nome: item.categoria_nome || 'Sem categoria',
      quantidade: item._count.categoria_nome,
      precoMedio: item._avg.VALOR_VAREJO || 0
    }))

  const marcaData: { nome: string; quantidade: number; precoMedio: number; color: string }[] = []

  return (
    <div className="space-y-6">
      {/* Cards de estatísticas principais */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
            <Package className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-700">
              {formatNumber(dashboard.totalProdutos)}
            </div>
            <p className="text-xs text-slate-500">
              Produtos cadastrados no sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatNumber(dashboard.produtosEstoqueBaixo)}
            </div>
            <p className="text-xs text-slate-500">
              Produtos com estoque abaixo do mínimo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total Estoque</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(dashboard.valorTotalEstoque)}
            </div>
            <p className="text-xs text-slate-500">
              Valor aproximado em estoque
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categorias</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {dashboard.estatisticasPorCategoria.length}
            </div>
            <p className="text-xs text-slate-500">
              Categorias diferentes cadastradas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Produtos por Categoria
            </CardTitle>
            <CardDescription>
              Quantidade de produtos por categoria (top 8)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoriaData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="nome" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantidade" fill="#64748b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Distribuição por Fornecedor
            </CardTitle>
            <CardDescription>
              Quantidade de produtos por fornecedor (top 6)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center text-slate-500">
              <div className="text-center">
                <PieChart className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Gráfico de fornecedores será implementado</p>
                <p className="text-sm">quando dados de fornecedor estiverem disponíveis</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Produtos mais caros e mais baratos */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Produtos Mais Caros</CardTitle>
            <CardDescription>Top 10 produtos com maior preço de varejo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dashboard.produtos10MaisCaros.map((produto, index) => (
                <div key={produto.CODIGO_INTERNO} className="flex items-center justify-between p-2 bg-green-50 rounded">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-green-600 text-white text-xs rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div>
                      <span className="font-mono text-sm font-medium">
                        {formatCodigoWith13Digits(produto.CODIGO_INTERNO)}
                      </span>
                      <p className="text-xs text-slate-600 truncate max-w-48">
                        {produto.DESCRICAO || 'Sem descrição'}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-green-600">
                    {formatCurrency(produto.VALOR_VAREJO)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-slate-700">Produtos Mais Baratos</CardTitle>
            <CardDescription>Top 10 produtos com menor preço de varejo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dashboard.produtos10MaisBaratos.map((produto, index) => (
                <div key={produto.CODIGO_INTERNO} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-slate-600 text-white text-xs rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div>
                      <span className="font-mono text-sm font-medium">
                        {formatCodigoWith13Digits(produto.CODIGO_INTERNO)}
                      </span>
                      <p className="text-xs text-slate-600 truncate max-w-48">
                        {produto.DESCRICAO || 'Sem descrição'}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-700">
                    {formatCurrency(produto.VALOR_VAREJO)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}