import { NextRequest, NextResponse } from 'next/server'
import { MongoQueries } from '@/lib/mongodb-queries'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dataFiltro = searchParams.get('data') || new Date().toISOString().split('T')[0]

    const mongoQueries = new MongoQueries()
    const vendas = await mongoQueries.getVendasPorData(dataFiltro)

    return NextResponse.json({
      success: true,
      data: vendas,
      source: 'MongoDB (Ultra-rápido)',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar vendas do MongoDB:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar vendas',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        fallback: 'Use /api/dashboard/vendas-hoje para fallback MySQL'
      },
      { status: 500 }
    )
  }
}