import { NextResponse } from 'next/server'
import { MongoQueries } from '@/lib/mongodb-queries'

export async function GET() {
  try {
    const mongoQueries = new MongoQueries()
    const metricas = await mongoQueries.getDashboardMetrics()

    return NextResponse.json({
      success: true,
      data: metricas,
      timestamp: new Date().toISOString(),
      source: 'MongoDB (Ultra-rápido)'
    })
  } catch (error) {
    console.error('Erro ao buscar métricas do MongoDB:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        fallback: 'Considere usar /api/dashboard/metricas-otimizadas para fallback MySQL'
      },
      { status: 500 }
    )
  }
}