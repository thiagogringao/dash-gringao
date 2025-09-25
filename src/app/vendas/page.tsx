'use client'

import { VendasDashboard } from '@/components/vendas/vendas-dashboard'
import { AnalisePorData } from '@/components/vendas/analise-por-data'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TrendingUp, Calendar, BarChart3 } from 'lucide-react'

export default function VendasPage() {
  return (
    <div className="p-6">
      <div className="min-h-screen bg-slate-50">
        <div className="border-b bg-white">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-slate-600" />
              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  Análise de Vendas
                </h1>
                <p className="text-slate-600 mt-2">
                  Métricas detalhadas, comparativos e tendências de vendas
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full max-w-lg grid-cols-2">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Dashboard Geral
              </TabsTrigger>
              <TabsTrigger value="analise-data" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Análise por Data
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <VendasDashboard />
            </TabsContent>

            <TabsContent value="analise-data">
              <AnalisePorData />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}