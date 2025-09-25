'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  BarChart3,
  Camera,
  DollarSign,
  Trash2,
  Settings
} from 'lucide-react'
import type { Produto } from '@/types/produto'

interface ProdutoActionComboboxProps {
  produto: any
  onAnalyticClick?: (produto: any) => void
  onPhotoTagToggle?: (produto: any) => void
  onPriceTagToggle?: (produto: any) => void
  onDeleteTagToggle?: (produto: any) => void
  onRowColorChange?: (productCode: string, color: string) => void
}

// Funções para gerenciar tags no localStorage (reutilizadas do componente original)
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

export function ProdutoActionCombobox({
  produto,
  onAnalyticClick,
  onPhotoTagToggle,
  onPriceTagToggle,
  onDeleteTagToggle,
  onRowColorChange
}: ProdutoActionComboboxProps) {
  const productCode = produto.CODIGO_PRODUTO || produto.codigo_produto
  const [isPhotoTagged, setIsPhotoTagged] = useState(false)
  const [isPriceTagged, setIsPriceTagged] = useState(false)
  const [isDeleteTagged, setIsDeleteTagged] = useState(false)
  const [selectedAction, setSelectedAction] = useState<string>('')
  const [showRemoveDialog, setShowRemoveDialog] = useState(false)
  const [tagToRemove, setTagToRemove] = useState<'photo' | 'price' | 'delete' | null>(null)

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

  const handleTagClick = (tagType: 'photo' | 'price' | 'delete') => {
    setTagToRemove(tagType)
    setShowRemoveDialog(true)
  }

  const confirmRemoveTag = () => {
    if (!tagToRemove) return
    
    switch (tagToRemove) {
      case 'photo':
        handlePhotoTag()
        break
      case 'price':
        handlePriceTag()
        break
      case 'delete':
        handleDeleteTag()
        break
    }
    
    setShowRemoveDialog(false)
    setTagToRemove(null)
  }

  const cancelRemoveTag = () => {
    setShowRemoveDialog(false)
    setTagToRemove(null)
  }

  const getTagName = (tagType: 'photo' | 'price' | 'delete') => {
    switch (tagType) {
      case 'photo': return 'Melhorar Foto'
      case 'price': return 'Reduzir Preço'
      case 'delete': return 'Marcar para Deletar'
      default: return ''
    }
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

  const handleActionSelect = (value: string) => {
    setSelectedAction('')
    
    switch (value) {
      case 'analytics':
        handleAnalyticClick()
        break
      case 'photo':
        handlePhotoTag()
        break
      case 'price':
        handlePriceTag()
        break
      case 'delete':
        handleDeleteTag()
        break
      default:
        break
    }
  }

  // Renderizar badges das tags ativas
  const renderActiveTags = () => {
    const tags = []
    
    if (isPhotoTagged) {
      tags.push(
        <Tooltip key={`photo-${productCode}`}>
          <TooltipTrigger asChild>
            <Badge 
              variant="secondary"
              className="h-6 px-2 bg-orange-100 text-orange-700 border border-orange-200 text-xs cursor-pointer hover:bg-orange-200 transition-colors"
              onClick={() => handleTagClick('photo')}
            >
              <Camera className="h-3 w-3 mr-1" />
              Foto
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Clique para remover a tag "Melhorar Foto"</p>
          </TooltipContent>
        </Tooltip>
      )
    }
    
    if (isPriceTagged) {
      tags.push(
        <Tooltip key={`price-${productCode}`}>
          <TooltipTrigger asChild>
            <Badge 
              variant="secondary"
              className="h-6 px-2 bg-yellow-100 text-yellow-700 border border-yellow-200 text-xs cursor-pointer hover:bg-yellow-200 transition-colors"
              onClick={() => handleTagClick('price')}
            >
              <DollarSign className="h-3 w-3 mr-1" />
              Preço
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Clique para remover a tag "Reduzir Preço"</p>
          </TooltipContent>
        </Tooltip>
      )
    }
    
    if (isDeleteTagged) {
      tags.push(
        <Tooltip key={`delete-${productCode}`}>
          <TooltipTrigger asChild>
            <Badge 
              variant="secondary"
              className="h-6 px-2 bg-red-100 text-red-700 border border-red-200 text-xs cursor-pointer hover:bg-red-200 transition-colors"
              onClick={() => handleTagClick('delete')}
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Deletar
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Clique para remover a tag "Marcar para Deletar"</p>
          </TooltipContent>
        </Tooltip>
      )
    }
    
    return tags
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <TooltipProvider>
          {/* Combobox de Ações */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Select value={selectedAction} onValueChange={handleActionSelect}>
                <SelectTrigger className="w-[140px] h-8 text-xs">
                  <div className="flex items-center gap-1">
                    <Settings className="h-3.5 w-3.5" />
                    <SelectValue placeholder="Ações" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="analytics" className="text-blue-600">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                      <span>Análise Preditiva</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="photo" className="text-orange-600">
                    <div className="flex items-center gap-2">
                      <Camera className="h-4 w-4 text-orange-600" />
                      <span>{isPhotoTagged ? 'Remover' : 'Adicionar'} Tag Foto</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="price" className="text-yellow-600">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-yellow-600" />
                      <span>{isPriceTagged ? 'Remover' : 'Adicionar'} Tag Preço</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="delete" className="text-red-600">
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4 text-red-600" />
                      <span>{isDeleteTagged ? 'Remover' : 'Adicionar'} Tag Deletar</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </TooltipTrigger>
            <TooltipContent>
              <p>Selecione uma ação para o produto</p>
            </TooltipContent>
          </Tooltip>
          
          {/* Tags Ativas */}
          <div className="flex items-center gap-1 flex-wrap">
            {renderActiveTags()}
          </div>
        </TooltipProvider>
      </div>

      {/* Modal de Confirmação para Remoção de Tag */}
      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Tag</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover a tag "{tagToRemove ? getTagName(tagToRemove) : ''}" deste produto?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelRemoveTag}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveTag}>Sim, remover</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}