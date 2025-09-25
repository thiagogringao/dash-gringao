'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  BarChart3,
  Camera,
  DollarSign,
  Trash2
} from 'lucide-react'
import type { Produto } from '@/types/produto'

interface ProdutoActionButtonsProps {
  produto: any
  onAnalyticClick?: (produto: any) => void
  onPhotoTagToggle?: (produto: any) => void
  onPriceTagToggle?: (produto: any) => void
  onDeleteTagToggle?: (produto: any) => void
  onRowColorChange?: (productCode: string, color: string) => void
}

// Funções para gerenciar tags no localStorage
const getProductTags = (productCode: string) => {
  if (typeof window === 'undefined') return { photo: false, price: false, delete: false }
  
  try {
    const tags = localStorage.getItem(`product_tags_${productCode}`)
    return tags ? JSON.parse(tags) : { photo: false, price: false, delete: false }
  } catch {
    return { photo: false, price: false, delete: false }
  }
}

const setProductTags = (productCode: string, tags: { photo: boolean; price: boolean; delete: boolean }) => {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(`product_tags_${productCode}`, JSON.stringify(tags))
  } catch (error) {
    console.error('Erro ao salvar tags do produto:', error)
  }
}

// Função para obter cor da linha baseada nas tags ativas
export const getRowColorFromTags = (productCode: string) => {
  if (typeof window === 'undefined') return ''
  
  const tags = getProductTags(productCode)
  const activeTags = []
  
  if (tags.photo) activeTags.push('photo')
  if (tags.price) activeTags.push('price')
  if (tags.delete) activeTags.push('delete')
  
  if (activeTags.length === 0) return ''
  
  // Se múltiplas tags, usar gradiente
  if (activeTags.length > 1) {
    const colors = []
    if (tags.photo) colors.push('rgba(245, 124, 0, 0.1)')
    if (tags.price) colors.push('rgba(249, 168, 37, 0.1)')
    if (tags.delete) colors.push('rgba(211, 47, 47, 0.1)')
    
    if (colors.length === 2) {
      return `linear-gradient(90deg, ${colors[0]} 50%, ${colors[1]} 50%)`
    } else if (colors.length === 3) {
      return `linear-gradient(90deg, ${colors[0]} 33%, ${colors[1]} 33% 66%, ${colors[2]} 66%)`
    }
  }
  
  // Tag única
  if (tags.photo) return 'rgba(245, 124, 0, 0.1)'
  if (tags.price) return 'rgba(249, 168, 37, 0.1)'
  if (tags.delete) return 'rgba(211, 47, 47, 0.1)'
  
  return ''
}

export function ProdutoActionButtons({
  produto,
  onAnalyticClick,
  onPhotoTagToggle,
  onPriceTagToggle,
  onDeleteTagToggle,
  onRowColorChange
}: ProdutoActionButtonsProps) {
  const productCode = produto.CODIGO_PRODUTO || produto.codigo_produto
  const [isPhotoTagged, setIsPhotoTagged] = useState(false)
  const [isPriceTagged, setIsPriceTagged] = useState(false)
  const [isDeleteTagged, setIsDeleteTagged] = useState(false)

  // Carregar tags do localStorage quando o componente montar
  useEffect(() => {
    if (productCode) {
      const tags = getProductTags(productCode)
      setIsPhotoTagged(tags.photo)
      setIsPriceTagged(tags.price)
      setIsDeleteTagged(tags.delete)
    }
  }, [productCode])

  const updateRowColor = () => {
    if (productCode && onRowColorChange) {
      const color = getRowColorFromTags(productCode)
      onRowColorChange(productCode, color)
    }
  }

  const handlePhotoTag = () => {
    const newState = !isPhotoTagged
    setIsPhotoTagged(newState)
    
    // Salvar no localStorage
    if (productCode) {
      const currentTags = getProductTags(productCode)
      setProductTags(productCode, { ...currentTags, photo: newState })
      updateRowColor()
    }
    
    onPhotoTagToggle?.(produto)
  }

  const handlePriceTag = () => {
    const newState = !isPriceTagged
    setIsPriceTagged(newState)
    
    // Salvar no localStorage
    if (productCode) {
      const currentTags = getProductTags(productCode)
      setProductTags(productCode, { ...currentTags, price: newState })
      updateRowColor()
    }
    
    onPriceTagToggle?.(produto)
  }

  const handleDeleteTag = () => {
    const newState = !isDeleteTagged
    setIsDeleteTagged(newState)
    
    // Salvar no localStorage
    if (productCode) {
      const currentTags = getProductTags(productCode)
      setProductTags(productCode, { ...currentTags, delete: newState })
      updateRowColor()
    }
    
    onDeleteTagToggle?.(produto)
  }

  const handleAnalyticClick = () => {
    // Redirecionar para a aba analytics na página de produtos
    const currentUrl = new URL(window.location.href)
    const searchParams = new URLSearchParams(currentUrl.search)
    
    // Definir o produto selecionado e a aba ativa
    searchParams.set('produto', produto.CODIGO_PRODUTO || produto.codigo_produto)
    searchParams.set('tab', 'analytics')
    
    // Navegar para a URL atualizada
    window.location.href = `/produtos?${searchParams.toString()}`
    
    onAnalyticClick?.(produto)
  }



  return (
    <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
      <TooltipProvider>
        {/* Botão Análise Preditiva */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleAnalyticClick}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 border-blue-200 hover:bg-blue-50 hover:border-blue-300 text-blue-600 hover:text-blue-700 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Análise Preditiva</p>
          </TooltipContent>
        </Tooltip>

        {/* Badge/Botão Melhorar Foto */}
      <Tooltip>
        <TooltipTrigger asChild>
          {isPhotoTagged ? (
            <Badge 
              variant="secondary"
              className="h-8 sm:h-9 px-2 sm:px-3 bg-orange-100 text-orange-700 border border-orange-200 cursor-pointer hover:bg-orange-200 transition-all duration-200 hover:scale-105 active:scale-95 text-xs sm:text-sm"
              onClick={handlePhotoTag}
            >
              <Camera className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1" />
              <span className="hidden sm:inline">Foto</span>
            </Badge>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePhotoTag}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 border-orange-200 hover:bg-orange-50 hover:border-orange-300 text-orange-600 hover:text-orange-700 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent>
          <p>{isPhotoTagged ? 'Remover tag: Melhorar Foto' : 'Adicionar tag: Melhorar Foto'}</p>
        </TooltipContent>
      </Tooltip>

        {/* Badge/Botão Diminuir Preço */}
      <Tooltip>
        <TooltipTrigger asChild>
          {isPriceTagged ? (
            <Badge 
              variant="secondary"
              className="h-8 sm:h-9 px-2 sm:px-3 bg-yellow-100 text-yellow-700 border border-yellow-200 cursor-pointer hover:bg-yellow-200 transition-all duration-200 hover:scale-105 active:scale-95 text-xs sm:text-sm"
              onClick={handlePriceTag}
            >
              <DollarSign className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1" />
              <span className="hidden sm:inline">Preço</span>
            </Badge>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePriceTag}
              className="h-8 w-8 sm:h-9 sm:w-9 p-0 border-yellow-200 hover:bg-yellow-50 hover:border-yellow-300 text-yellow-600 hover:text-yellow-700 transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent>
          <p>{isPriceTagged ? 'Remover tag: Diminuir Preço' : 'Adicionar tag: Diminuir Preço'}</p>
        </TooltipContent>
      </Tooltip>

        {/* Badge/Botão Para Deletar */}
        <Tooltip>
          <TooltipTrigger asChild>
            {isDeleteTagged ? (
              <Badge 
                variant="secondary"
                className="h-8 sm:h-9 px-2 sm:px-3 bg-red-100 text-red-700 border border-red-200 cursor-pointer hover:bg-red-200 transition-all duration-200 hover:scale-105 active:scale-95 text-xs sm:text-sm"
                onClick={handleDeleteTag}
              >
                <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1" />
                <span className="hidden sm:inline">Deletar</span>
              </Badge>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteTag}
                className="h-8 w-8 sm:h-9 sm:w-9 p-0 border-red-200 hover:bg-red-50 hover:border-red-300 text-red-600 hover:text-red-700 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Button>
            )}
          </TooltipTrigger>
          <TooltipContent>
            <p>{isDeleteTagged ? 'Remover tag: Para Deletar' : 'Adicionar tag: Para Deletar'}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}