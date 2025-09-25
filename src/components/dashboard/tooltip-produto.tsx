'use client'

import { useState } from 'react'
import { Package } from 'lucide-react'
import { cleanIbbcoUrl } from '@/lib/image-utils'

// Função para formatar código com 13 dígitos
const formatCodigoWith13Digits = (codigo: string): string => {
  if (!codigo) return '0000000000000'
  return codigo.toString().padStart(13, '0')
}

interface TooltipProdutoProps {
  codigo: string
  descricao: string
  imagem: string | null
  children: React.ReactNode
}

export default function TooltipProduto({ codigo, descricao, imagem, children }: TooltipProdutoProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [imageError, setImageError] = useState(false)

  // Limpa a URL da imagem se for do i.ibb.co
  const cleanImageUrl = imagem ? cleanIbbcoUrl(imagem) : null

  const handleImageError = () => {
    console.warn(`Erro ao carregar imagem no tooltip dashboard: ${cleanImageUrl}`);
    setImageError(true)
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      
      {isVisible && (
        <div className="absolute z-50 left-0 top-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-80">
          <div className="flex items-start space-x-4">
            {/* Imagem do Produto */}
            <div className="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
              {cleanImageUrl && !imageError ? (
                <img
                  src={cleanImageUrl}
                  alt={descricao}
                  className="w-full h-full object-cover rounded-lg"
                  onError={handleImageError}
                />
              ) : (
                <div className="text-gray-400 text-center">
                  <Package className="h-8 w-8 mx-auto mb-1" />
                  <span className="text-xs">Sem foto</span>
                </div>
              )}
            </div>
            
            {/* Informações do Produto */}
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 text-sm mb-1 truncate">
                {descricao}
              </h4>
              <p className="text-xs text-gray-600 mb-2">
                Código: {formatCodigoWith13Digits(codigo)}
              </p>
              {imagem && (
                <p className="text-xs text-gray-500">
                  Imagem: {imagem}
                </p>
              )}
              {!imagem && (
                <p className="text-xs text-yellow-600">
                  ⚠️ Produto sem imagem cadastrada
                </p>
              )}
            </div>
          </div>
          
          {/* Seta do tooltip */}
          <div className="absolute top-[-8px] left-6 w-4 h-4 bg-white border-l border-t border-gray-200 rotate-45"></div>
        </div>
      )}
    </div>
  )
}