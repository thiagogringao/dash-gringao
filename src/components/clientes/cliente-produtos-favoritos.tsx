'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber, truncateText } from '@/lib/utils'
import type { ProdutoMaisComprado } from '@/hooks/use-cliente-historico'
import {
  Star,
  Package,
  TrendingUp,
  ShoppingCart
} from 'lucide-react'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface ClienteProdutosFavoritosProps {
  produtos: ProdutoMaisComprado[]
  loading?: boolean
}

export function ClienteProdutosFavoritos({ produtos, loading }: ClienteProdutosFavoritosProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-slate-200 animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!produtos || produtos.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Produtos Favoritos
          </CardTitle>
          <CardDescription>Produtos mais comprados pelo cliente</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="py-12 text-center">
            <div className="bg-slate-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              Nenhum produto encontrado
            </h3>
            <p className="text-slate-600">
              Não há histórico de produtos comprados no período
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalQuantidade = produtos.reduce((acc, p) => acc + p.quantidadeTotal, 0)
  const totalValor = produtos.reduce((acc, p) => acc + p.valorTotal, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5" />
          Produtos Favoritos
        </CardTitle>
        <CardDescription>
          Top {produtos.length} produtos • {formatNumber(totalQuantidade)} unidades • {formatCurrency(totalValor)}
          {produtos.length > 5 && (
            <span className="block text-xs text-blue-600 mt-1">
              ↓ Role para baixo para ver todos os produtos
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {produtos.map((produto, index) => {
            const porcentagemQuantidade = totalQuantidade > 0 ? (produto.quantidadeTotal / totalQuantidade) * 100 : 0
            const porcentagemValor = totalValor > 0 ? (produto.valorTotal / totalValor) * 100 : 0

            return (
              <div
                key={produto.codigoProduto}
                className="flex items-center gap-4 p-4 border rounded-lg hover:bg-slate-50 transition-colors"
              >
                {/* Ranking */}
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-800' :
                    index === 2 ? 'bg-orange-100 text-orange-800' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {index + 1}
                  </div>
                </div>

                {/* Informações do Produto */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-slate-900 truncate">
                        {truncateText(produto.produto, 45)}
                      </h4>
                      <p className="text-sm text-slate-500 font-mono">
                        {formatCodigoWith13Digits(produto.codigoProduto)}
                      </p>
                    </div>
                  </div>

                  {/* Métricas */}
                  <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-xs text-slate-600">
                        <Package className="h-3 w-3" />
                        Quantidade
                      </div>
                      <p className="font-semibold text-slate-900">
                        {formatNumber(produto.quantidadeTotal)}
                      </p>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1">
                        <div
                          className="bg-blue-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(porcentagemQuantidade, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-xs text-slate-600">
                        <ShoppingCart className="h-3 w-3" />
                        Compras
                      </div>
                      <p className="font-semibold text-slate-900">
                        {formatNumber(produto.vezesComprado)}
                      </p>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {produto.vezesComprado === 1 ? 'única' : 'recorrente'}
                      </Badge>
                    </div>

                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-xs text-slate-600">
                        <TrendingUp className="h-3 w-3" />
                        Valor Total
                      </div>
                      <p className="font-semibold text-green-600">
                        {formatCurrency(produto.valorTotal)}
                      </p>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1">
                        <div
                          className="bg-green-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(porcentagemValor, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-xs text-slate-600">
                        Preço Médio
                      </div>
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(produto.precoMedio)}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        por unidade
                      </p>
                    </div>
                  </div>
                </div>

                {/* Badge de destaque para o produto #1 */}
                {index === 0 && (
                  <div className="flex-shrink-0">
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      <Star className="h-3 w-3 mr-1" />
                      Favorito
                    </Badge>
                  </div>
                )}
              </div>
            )
          })}

          {/* Resumo no final */}
          {produtos.length > 0 && (
            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-slate-600">Produtos Únicos</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {produtos.length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Quantidade Total</p>
                  <p className="text-lg font-semibold text-blue-600">
                    {formatNumber(totalQuantidade)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Valor Total</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(totalValor)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}