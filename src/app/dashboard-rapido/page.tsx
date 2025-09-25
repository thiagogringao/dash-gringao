'use client'

import { useEffect, useState } from 'react'

// Extend Window interface for global openModal function
declare global {
  interface Window {
    openModal: (modalType: string) => void
  }
}

export default function DashboardRapido() {
  const [html, setHtml] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [loadTime, setLoadTime] = useState<number>(0)

  useEffect(() => {
    const startTime = Date.now()

    // Definir função openModal globalmente
    window.openModal = (modalType) => {
      console.log('Abrindo modal:', modalType);

      // Comunicar com a janela pai (iframe parent)
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          type: 'OPEN_MODAL',
          modalType: modalType
        }, '*');
      } else {
        // Fallback para quando não está em iframe
        alert('Modal de ' + modalType + ' seria aberto aqui. Configure a comunicação com a janela pai.');
      }
    }

    fetch('/api/dashboard/html-cache')
      .then(response => response.text())
      .then(htmlContent => {
        setHtml(htmlContent)
        setLoadTime(Date.now() - startTime)
        setLoading(false)
      })
      .catch(error => {
        console.error('Erro ao carregar dashboard:', error)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dashboard ultra-rápido...</p>
          <p className="text-sm text-gray-500 mt-1">Primeira carga pode demorar ~45s, depois será instantâneo</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner de Performance */}
      <div className="bg-green-500 text-white p-2 text-center text-sm">
        🚀 Dashboard carregado em {loadTime}ms • Cache HTML Ativo
      </div>

      {/* Injetar HTML */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}