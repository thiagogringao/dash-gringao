'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatNumber, truncateText } from '@/lib/utils'
import { cleanIbbcoUrl, getProductPlaceholder } from '@/lib/image-utils'
import type { Produto } from '@/types/produto'
import { AlertTriangle, Package, Eye } from 'lucide-react'
import { ProdutoImageTooltip } from './produto-image-tooltip'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface ProdutoCardProps {
  produto: Produto
  onViewDetails?: (produto: Produto) => void
}

export function ProdutoCard({ produto, onViewDetails }: ProdutoCardProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  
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
  const placeholderUrl = getProductPlaceholder(CODIGO_INTERNO)

  const isLowStock = SALDO_ATUAL !== null && ESTOQUE_MINIMO !== null && SALDO_ATUAL <= ESTOQUE_MINIMO
  const isOutOfStock = SALDO_ATUAL === 0 || SALDO_ATUAL === null

  // Calcular margem de lucro
  const marginPercent = CUSTO && VALOR_VAREJO
    ? (((VALOR_VAREJO - CUSTO) / VALOR_VAREJO) * 100).toFixed(1)
    : null

  return (
    <Card className="h-full hover:shadow-lg transition-all duration-200 hover:border-slate-300 group relative overflow-hidden">
      <CardContent className="p-0 h-full flex flex-col">
        {/* Seção da imagem - com fallback melhorado */}
        <div className="relative h-32 sm:h-40 w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
          {cleanImageUrl && !imageError ? (
            <img
              src={cleanImageUrl}
              alt={`Produto ${CODIGO_INTERNO}`}
              className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              onLoad={() => setImageLoaded(true)}
              onError={() => {
                console.warn(`Erro ao carregar imagem: ${cleanImageUrl}`);
                setImageError(true);
              }}
              style={{ display: imageLoaded && !imageError ? 'block' : 'none' }}
            />
          ) : null}
          
          {/* Placeholder quando não há imagem ou erro ao carregar */}
          <div className={`absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center ${
            !cleanImageUrl || imageError ? 'flex' : imageLoaded ? 'hidden' : 'flex'
          }`}>
            <div className="text-center text-slate-400">
              <Package className="mx-auto h-12 w-12 mb-2" />
              <p className="text-sm font-medium">
                {imageError ? 'Imagem indisponível' : 'Sem imagem'}
              </p>
              {imageError && cleanImageUrl && (
                <p className="text-xs text-slate-300 mt-1">
                  URL: {cleanImageUrl.length > 30 ? '...' + cleanImageUrl.slice(-30) : cleanImageUrl}
                </p>
              )}
            </div>
          </div>
          
          {/* Loading state */}
          {cleanImageUrl && !imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-slate-200 flex items-center justify-center">
              <div className="animate-pulse text-slate-400">
                <Package className="mx-auto h-8 w-8" />
              </div>
            </div>
          )}

          {/* Status badges sobrepostos na imagem */}
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {isOutOfStock && (
              <Badge variant="destructive" className="text-xs backdrop-blur-sm bg-red-600/90">
                Sem estoque
              </Badge>
            )}
            {isLowStock && !isOutOfStock && (
              <Badge variant="outline" className="text-xs backdrop-blur-sm bg-orange-100/90 border-orange-300 text-orange-700">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Baixo
              </Badge>
            )}
            {SALDO_ATUAL !== null && SALDO_ATUAL > 0 && !isLowStock && (
              <Badge variant="outline" className="text-xs backdrop-blur-sm bg-green-100/90 border-green-300 text-green-700">
                <Package className="h-3 w-3 mr-1" />
                OK
              </Badge>
            )}
          </div>
        </div>

        {/* Conteúdo do card */}
        <div className="p-3 sm:p-4 space-y-3 flex-1 flex flex-col">
        {/* Header com código */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <ProdutoImageTooltip
              imageSrc={img}
              codigoInterno={CODIGO_INTERNO}
              descricao={DESCRICAO}
            >
              <div className="font-mono text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer">
                {formatCodigoWith13Digits(CODIGO_INTERNO)}
              </div>
            </ProdutoImageTooltip>
            <div className="text-xs text-slate-500 mt-1">
              {categoria_nome && (
                <Badge variant="secondary" className="text-xs">
                  {truncateText(categoria_nome, 20)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Descrição do produto */}
        <div className="space-y-1">
          <h3 className="font-medium text-sm text-slate-900 leading-tight line-clamp-2">
            {DESCRICAO || 'Produto sem descrição'}
          </h3>
          {FORNECEDOR && (
            <p className="text-xs text-slate-500">
              {truncateText(FORNECEDOR, 30)}
            </p>
          )}
        </div>

        {/* Preços simplificados para melhor performance */}
        <div className="space-y-1 text-xs flex-1">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Varejo:</span>
            <span className="font-bold text-green-600">{formatCurrency(VALOR_VAREJO)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Atacado:</span>
            <span className="font-bold text-blue-600">{formatCurrency(VALOR_ATACADO)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Revenda:</span>
            <span className="font-bold text-purple-600">{formatCurrency(VALOR_REVENDA)}</span>
          </div>
        </div>

        {/* Estoque e margem */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isLowStock && (
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              )}
              <div className="text-xs">
                <span className="text-slate-500">Estoque: </span>
                <span className={`font-medium ${isLowStock ? 'text-orange-600' : 'text-slate-900'}`}>
                  {formatNumber(SALDO_ATUAL)}
                </span>
              </div>
            </div>

            {marginPercent && (
              <div className="text-xs">
                <span className="text-slate-500">Margem: </span>
                <span className={`font-medium ${
                  parseFloat(marginPercent) > 20 ? 'text-green-600' :
                  parseFloat(marginPercent) > 10 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {marginPercent}%
                </span>
              </div>
            )}
          </div>

          {ESTOQUE_MINIMO && (
            <div className="text-xs text-slate-400">
              Estoque mínimo: {formatNumber(ESTOQUE_MINIMO)}
            </div>
          )}
        </div>

        {/* Ações */}
        <div className="pt-2 border-t border-slate-100">
          <Button
            size="sm"
            variant="outline"
            className="w-full text-xs h-8"
            onClick={() => onViewDetails?.(produto)}
          >
            <Eye className="h-3 w-3 mr-1" />
            Detalhes
          </Button>
        </div>
        </div>
      </CardContent>
    </Card>
  )
}