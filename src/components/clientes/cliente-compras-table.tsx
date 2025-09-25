'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatNumber, truncateText } from '@/lib/utils'
import type { CompraRecente } from '@/hooks/use-cliente-historico'
import {
  ShoppingBag,
  Calendar,
  User,
  Package,
  ChevronDown,
  ChevronRight
} from 'lucide-react'

interface ClienteComprasTableProps {
  compras: CompraRecente[]
  loading?: boolean
}

export function ClienteComprasTable({ compras, loading }: ClienteComprasTableProps) {
  const [expandedVendas, setExpandedVendas] = useState<Set<string>>(new Set())

  const toggleVenda = (vendaKey: string) => {
    const newExpanded = new Set(expandedVendas)
    if (newExpanded.has(vendaKey)) {
      newExpanded.delete(vendaKey)
    } else {
      newExpanded.add(vendaKey)
    }
    setExpandedVendas(newExpanded)
  }
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-200 animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!compras || compras.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Compras Recentes
          </CardTitle>
          <CardDescription>Histórico detalhado de compras</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="py-12 text-center">
            <div className="bg-slate-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Package className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              Nenhuma compra encontrada
            </h3>
            <p className="text-slate-600">
              Não há histórico de compras para este cliente no período selecionado
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Agrupar compras por boleta (mesma venda)
  const comprasAgrupadas = compras.reduce((acc, compra) => {
    const key = `${compra.boleta}-${new Date(compra.data).toDateString()}`
    if (!acc[key]) {
      acc[key] = {
        boleta: compra.boleta,
        data: compra.data,
        operador: compra.operador,
        itens: [],
        totalCompra: 0,
        totalDesconto: 0
      }
    }
    acc[key].itens.push(compra)
    acc[key].totalCompra += compra.valorTotal
    acc[key].totalDesconto += compra.valorDesconto
    return acc
  }, {} as Record<string, {
    boleta: string
    data: Date
    operador: string
    itens: CompraRecente[]
    totalCompra: number
    totalDesconto: number
  }>)

  const vendasAgrupadas = Object.values(comprasAgrupadas)
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5" />
          Compras Recentes
        </CardTitle>
        <CardDescription>
          {vendasAgrupadas.length} vendas • {compras.length} itens
          <span className="block text-xs text-blue-600 mt-1">
            👆 Clique em uma boleta para ver os produtos da compra
          </span>
          {vendasAgrupadas.length > 3 && (
            <span className="block text-xs text-slate-500 mt-1">
              ↓ Role para baixo para ver todas as compras
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {vendasAgrupadas.map((venda, index) => {
            const vendaKey = `${venda.boleta}-${venda.data}`
            const isExpanded = expandedVendas.has(vendaKey)

            return (
              <div key={vendaKey} className="border rounded-lg overflow-hidden">
                {/* Cabeçalho da Venda - Clicável */}
                <button
                  onClick={() => toggleVenda(vendaKey)}
                  className="w-full p-4 hover:bg-slate-50 transition-colors focus:outline-none focus:bg-slate-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-slate-500" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-slate-500" />
                        )}
                        <Badge variant="outline" className="font-mono">
                          {venda.boleta}
                        </Badge>
                        <span className="text-sm text-slate-600">
                          <Calendar className="h-3 w-3 inline mr-1" />
                          {new Date(venda.data).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-left">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <User className="h-3 w-3" />
                          {venda.operador}
                          <Package className="h-3 w-3 ml-2" />
                          {venda.itens.length} {venda.itens.length === 1 ? 'item' : 'itens'}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-slate-900">
                          {formatCurrency(venda.totalCompra)}
                        </p>
                        {venda.totalDesconto > 0 && (
                          <p className="text-sm text-green-600">
                            Desconto: {formatCurrency(venda.totalDesconto)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Detalhes dos Itens - Expansível */}
                {isExpanded && (
                  <div className="border-t bg-slate-50">
                    <div className="p-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Produto</TableHead>
                            <TableHead className="w-20">Qtd</TableHead>
                            <TableHead className="w-24">Valor Unit.</TableHead>
                            <TableHead className="w-24">Subtotal</TableHead>
                            <TableHead className="w-24">Desconto</TableHead>
                            <TableHead className="w-24 text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {venda.itens.map((item, itemIndex) => (
                            <TableRow key={`${item.boleta}-${item.codigoProduto}-${itemIndex}`}>
                              <TableCell>
                                <div>
                                  <div className="font-medium text-slate-900">
                                    {truncateText(item.produto, 40)}
                                  </div>
                                  <div className="text-xs text-slate-500 font-mono">
                                    {item.codigoProduto}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                                {formatNumber(item.quantidade)}
                              </TableCell>
                              <TableCell>
                                {formatCurrency(item.valorUnitario)}
                              </TableCell>
                              <TableCell>
                                {formatCurrency(item.valorSubtotal)}
                              </TableCell>
                              <TableCell>
                                {item.valorDesconto > 0 ? (
                                  <span className="text-green-600">
                                    {formatCurrency(item.valorDesconto)}
                                  </span>
                                ) : (
                                  <span className="text-slate-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(item.valorTotal)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {/* Rodapé com resumo */}
          <div className="flex justify-between items-center pt-4 border-t bg-slate-50 rounded-lg p-4 mt-6">
            <div className="text-sm text-slate-600">
              {vendasAgrupadas.length} vendas • {compras.length} itens
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600">Total do Período</p>
              <p className="text-xl font-semibold text-slate-900">
                {formatCurrency(compras.reduce((acc, item) => acc + item.valorTotal, 0))}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}