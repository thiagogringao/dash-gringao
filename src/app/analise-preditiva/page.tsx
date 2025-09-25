'use client'

import PredictiveAnalyticsDashboard from '@/components/analytics/PredictiveAnalyticsDashboard'

export default function AnalysePredictivePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Análise Preditiva de Joias
          </h1>
          <p className="text-gray-600">
            Sistema avançado de análise preditiva com previsão de demanda, tendências de mercado e recomendações personalizadas
          </p>
        </div>
        
        <PredictiveAnalyticsDashboard />
      </div>
    </div>
  )
}