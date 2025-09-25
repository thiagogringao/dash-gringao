/**
 * Utilitários para manipulação de URLs de imagens
 */

/**
 * Limpa URLs do i.ibb.co removendo caracteres extras do ID
 * Formato esperado: https://i.ibb.co/[ID]/[filename].jpg
 * Problema: URLs vêm como https://i.ibb.co/[ID+EXTRAS]/[filename].jpg
 */
export function cleanIbbcoUrl(url: string): string {
  if (!url || !url.includes('i.ibb.co')) {
    return url;
  }

  try {
    // Regex para capturar o padrão: https://i.ibb.co/[ID]/[filename]
    const match = url.match(/https:\/\/i\.ibb\.co\/([^/]+)\/(.+)/);
    
    if (!match) {
      return url;
    }

    const [, imageId, filename] = match;
    
    // Remove caracteres extras do ID (mantém apenas letras, números e alguns símbolos básicos)
    // IDs válidos do i.ibb.co geralmente têm 7-8 caracteres
    const cleanId = imageId.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8);
    
    if (cleanId.length < 5) {
      // Se o ID ficou muito curto, retorna a URL original
      return url;
    }

    return `https://i.ibb.co/${cleanId}/${filename}`;
  } catch (error) {
    console.warn('Erro ao limpar URL do i.ibb.co:', error);
    return url;
  }
}

/**
 * Gera uma URL de placeholder para produtos sem imagem
 */
export function getProductPlaceholder(codigoInterno?: string): string {
  // Usando um serviço de placeholder com o código do produto
  const code = codigoInterno || 'produto';
  return `https://via.placeholder.com/300x300/e2e8f0/64748b?text=${encodeURIComponent(code)}`;
}

/**
 * Verifica se uma URL de imagem é válida
 */
export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  
  try {
    new URL(url);
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
  } catch {
    return false;
  }
}

/**
 * Hook para gerenciar estado de carregamento de imagens
 */
export function useImageLoader(src: string, fallbackSrc?: string) {
  const [imageSrc, setImageSrc] = useState<string>(src);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    if (!src) {
      setHasError(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setHasError(false);
    
    // Tenta carregar a imagem original
    const img = new Image();
    
    img.onload = () => {
      setImageSrc(src);
      setIsLoading(false);
      setHasError(false);
    };
    
    img.onerror = () => {
      // Se falhar, tenta a URL limpa
      const cleanedUrl = cleanIbbcoUrl(src);
      
      if (cleanedUrl !== src) {
        const img2 = new Image();
        
        img2.onload = () => {
          setImageSrc(cleanedUrl);
          setIsLoading(false);
          setHasError(false);
        };
        
        img2.onerror = () => {
          // Se ainda falhar, usa o fallback
          setImageSrc(fallbackSrc || '');
          setIsLoading(false);
          setHasError(true);
        };
        
        img2.src = cleanedUrl;
      } else {
        // Usa o fallback diretamente
        setImageSrc(fallbackSrc || '');
        setIsLoading(false);
        setHasError(true);
      }
    };
    
    img.src = src;
  }, [src, fallbackSrc]);

  return { imageSrc, isLoading, hasError };
}

// Importações necessárias para o hook
import { useState, useEffect } from 'react';