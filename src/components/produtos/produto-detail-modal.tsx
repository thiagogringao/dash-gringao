'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { cleanIbbcoUrl } from '@/lib/image-utils'
import type { Produto } from '@/types/produto'
import { AlertTriangle, Package, X, Eye, Barcode, DollarSign, Warehouse, BarChart3 } from 'lucide-react'
import { ProdutoHistoricoChart } from './produto-historico-chart'
import { useProdutoHistorico } from '@/hooks/use-produto-historico'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface ProdutoDetailModalProps {
  produto: Produto | null
  isOpen: boolean
  onClose: () => void
}

export function ProdutoDetailModal({ produto, isOpen, onClose }: ProdutoDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'detalhes' | 'historico'>('detalhes')
  const [imageError, setImageError] = useState(false)

  // Buscar histórico do produto
  const { data: historico, isLoading: historicoLoading, error: historicoError } = useProdutoHistorico(
    produto?.CODIGO_INTERNO || null
  )

  if (!produto) return null

  const {
    CODIGO_INTERNO,
    DESCRICAO,
    categoria_nome,
    VALOR_VAREJO,
    VALOR_ATACADO,
    VALOR_REVENDA,
    CUSTO,
    SALDO_ATUAL,
    ESTOQUE_MINIMO,
    FORNECEDOR,
    img
  } = produto

  // Limpa a URL da imagem se for do i.ibb.co
  const cleanImageUrl = img ? cleanIbbcoUrl(img) : null

  const isLowStock = SALDO_ATUAL !== null && ESTOQUE_MINIMO !== null && SALDO_ATUAL <= ESTOQUE_MINIMO
  const isOutOfStock = SALDO_ATUAL === 0 || SALDO_ATUAL === null

  // Calcular margens
  const marginVarejo = CUSTO && VALOR_VAREJO
    ? (((VALOR_VAREJO - CUSTO) / VALOR_VAREJO) * 100).toFixed(1)
    : null

  const marginAtacado = CUSTO && VALOR_ATACADO
    ? (((VALOR_ATACADO - CUSTO) / VALOR_ATACADO) * 100).toFixed(1)
    : null

  const marginRevenda = CUSTO && VALOR_REVENDA
    ? (((VALOR_REVENDA - CUSTO) / VALOR_REVENDA) * 100).toFixed(1)
    : null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <Package className="h-5 w-5" />
                {DESCRICAO || 'Produto sem descrição'}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                <Barcode className="h-4 w-4" />
                Código: {formatCodigoWith13Digits(CODIGO_INTERNO)}
              </DialogDescription>
            </div>

            {/* Status badges */}
            <div className="flex flex-col gap-1 mt-8">
              {isOutOfStock && (
                <Badge variant="destructive">Sem estoque</Badge>
              )}
              {isLowStock && !isOutOfStock && (
                <Badge variant="outline" className="border-orange-300 text-orange-700">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Estoque baixo
                </Badge>
              )}
              {SALDO_ATUAL !== null && SALDO_ATUAL > 0 && !isLowStock && (
                <Badge variant="outline" className="border-green-300 text-green-700">
                  <Package className="h-3 w-3 mr-1" />
                  Em estoque
                </Badge>
              )}
            </div>
          </div>

          {/* Abas de navegação */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 mt-4">
            <Button
              variant={activeTab === 'detalhes' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('detalhes')}
              className="h-8 px-4"
            >
              <Package className="h-4 w-4 mr-1" />
              Detalhes
            </Button>
            <Button
              variant={activeTab === 'historico' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('historico')}
              className="h-8 px-4"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              Histórico de Vendas
            </Button>
          </div>
        </DialogHeader>

        {/* Conteúdo baseado na aba selecionada */}
        {activeTab === 'detalhes' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coluna esquerda - Informações básicas */}
            <div className="space-y-4">
            {/* Imagem do produto */}
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <div className="w-full h-48 bg-slate-200 rounded-lg flex items-center justify-center relative overflow-hidden">
                {cleanImageUrl && !imageError ? (
                  <img
                    src={cleanImageUrl}
                    alt={DESCRICAO || 'Imagem do produto'}
                    className="w-full h-full object-cover rounded-lg"
                    onError={() => {
                      console.warn(`Erro ao carregar imagem no modal: ${cleanImageUrl}`);
                      setImageError(true);
                    }}
                  />
                ) : null}
                <div className={`absolute inset-0 flex items-center justify-center ${
                  !cleanImageUrl || imageError ? 'flex' : 'hidden'
                }`}>
                  <div className="text-center text-slate-400">
                    <Package className="h-12 w-12 mx-auto mb-2" />
                    <p className="text-sm">
                      {imageError ? 'Imagem indisponível' : 'Sem imagem'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                {cleanImageUrl && !imageError ? 'Imagem do produto' : 'Sem imagem disponível'}
              </div>
            </div>

            {/* Informações básicas */}
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-sm text-slate-600">Categoria</div>
                <div className="font-medium">
                  {categoria_nome || 'Sem categoria'}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="text-sm text-slate-600">Fornecedor</div>
                <div className="font-medium">
                  {FORNECEDOR || 'Não informado'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <div className="text-sm text-slate-600 flex items-center gap-1">
                    <Warehouse className="h-4 w-4" />
                    Estoque Atual
                  </div>
                  <div className={`font-bold text-lg ${isLowStock ? 'text-orange-600' : 'text-slate-900'}`}>
                    {formatNumber(SALDO_ATUAL)}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg">
                  <div className="text-sm text-slate-600">Estoque Mínimo</div>
                  <div className="font-medium text-slate-700">
                    {formatNumber(ESTOQUE_MINIMO)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna direita - Preços e margens */}
          <div className="space-y-4">
            {/* Preços */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Preços e Margens
              </h3>

              {/* Varejo */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-green-700 font-medium">Preço Varejo</div>
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(VALOR_VAREJO)}
                    </div>
                  </div>
                  {marginVarejo && (
                    <div className="text-right">
                      <div className="text-sm text-green-700">Margem</div>
                      <div className={`font-bold ${
                        parseFloat(marginVarejo) > 20 ? 'text-green-600' :
                        parseFloat(marginVarejo) > 10 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {marginVarejo}%
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Atacado */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-blue-700 font-medium">Preço Atacado</div>
                    <div className="text-xl font-bold text-blue-600">
                      {formatCurrency(VALOR_ATACADO)}
                    </div>
                  </div>
                  {marginAtacado && (
                    <div className="text-right">
                      <div className="text-sm text-blue-700">Margem</div>
                      <div className={`font-bold ${
                        parseFloat(marginAtacado) > 20 ? 'text-green-600' :
                        parseFloat(marginAtacado) > 10 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {marginAtacado}%
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Revenda */}
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-purple-700 font-medium">Preço Revenda</div>
                    <div className="text-xl font-bold text-purple-600">
                      {formatCurrency(VALOR_REVENDA)}
                    </div>
                  </div>
                  {marginRevenda && (
                    <div className="text-right">
                      <div className="text-sm text-purple-700">Margem</div>
                      <div className={`font-bold ${
                        parseFloat(marginRevenda) > 20 ? 'text-green-600' :
                        parseFloat(marginRevenda) > 10 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {marginRevenda}%
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Custo */}
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="text-red-700 font-medium">Custo</div>
                <div className="text-xl font-bold text-red-600">
                  {formatCurrency(CUSTO)}
                </div>
              </div>
            </div>

          </div>
        </div>
        ) : (
          /* Aba de Histórico */
          <div className="mt-4">
            {historicoLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-slate-600">Carregando histórico de vendas...</p>
              </div>
            ) : historicoError ? (
              <div className="text-center py-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-700 font-medium">Erro ao carregar histórico</p>
                  <p className="text-red-600 text-sm mt-1">
                    {historicoError instanceof Error ? historicoError.message : 'Erro desconhecido'}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => window.location.reload()}
                >
                  Tentar novamente
                </Button>
              </div>
            ) : historico ? (
              <ProdutoHistoricoChart
                codigoProduto={historico.codigoProduto}
                historicoMensal={historico.historicoMensal}
                estatisticasGerais={historico.estatisticasGerais}
                loading={false}
              />
            ) : (
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600">Nenhum histórico de vendas encontrado</p>
                <p className="text-slate-500 text-sm mt-1">
                  Este produto pode não ter vendas nos últimos 12 meses
                </p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}