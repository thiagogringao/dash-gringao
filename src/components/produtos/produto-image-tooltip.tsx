'use client'

import { useState } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cleanIbbcoUrl } from '@/lib/image-utils'

interface ProdutoImageTooltipProps {
  children: React.ReactNode
  imageSrc: string | null
  codigoInterno: string
  descricao?: string | null
}

export function ProdutoImageTooltip({
  children,
  imageSrc,
  codigoInterno,
  descricao
}: ProdutoImageTooltipProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  // Limpa a URL da imagem se for do i.ibb.co
  const cleanImageUrl = imageSrc ? cleanIbbcoUrl(imageSrc) : null

  // Sempre mostrar tooltip, com ou sem imagem
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="cursor-pointer">{children}</span>
        </TooltipTrigger>
        <TooltipContent className="bg-white border border-slate-200 shadow-xl max-w-lg" sideOffset={10}>
          <div className="p-4">
            {cleanImageUrl && !imageError ? (
              // Com imagem
              <div className="relative">
                {imageLoading && (
                  <div className="absolute inset-0 w-96 h-96 bg-slate-50 rounded-lg mb-3 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
                  </div>
                )}
                <img
                  src={cleanImageUrl}
                  alt={`Produto ${codigoInterno}`}
                  className={`w-96 h-96 object-cover rounded-lg shadow-lg mb-3 transition-opacity duration-200 ${
                    imageLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  onError={() => {
                    console.warn(`Erro ao carregar imagem no tooltip: ${cleanImageUrl}`);
                    setImageError(true)
                    setImageLoading(false)
                  }}
                  onLoad={() => setImageLoading(false)}
                  loading="lazy"
                />
                <div className="text-slate-900">
                  <p className="text-sm font-semibold text-slate-800">{codigoInterno}</p>
                  {descricao && (
                    <p className="text-sm mt-1 text-slate-600 line-clamp-3">{descricao}</p>
                  )}
                </div>
              </div>
            ) : (
              // Sem imagem - apenas informações do produto
              <div className="text-slate-900">
                <div className="flex items-center justify-center w-96 h-48 bg-slate-50 rounded-lg mb-3 border border-slate-200">
                  <div className="text-center text-slate-400">
                    <svg className="mx-auto h-12 w-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm">Sem imagem</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-1 text-slate-800">Código: {codigoInterno}</p>
                  {descricao && (
                    <p className="text-sm text-slate-600 line-clamp-3">{descricao}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}