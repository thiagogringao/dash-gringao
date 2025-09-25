import { NextRequest, NextResponse } from 'next/server'
import { MongoQueries } from '@/lib/mongodb-queries'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const periodo = searchParams.get('periodo') || 'mes'

    const mongoQueries = new MongoQueries()
    const clientes = await mongoQueries.getNovosClientes(periodo)

    // Estatísticas básicas
    const totalClientes = clientes.length
    const clientesHoje = clientes.filter((c: any) => c.diasCadastrado === 0).length
    const clientesSemana = clientes.filter((c: any) => c.diasCadastrado <= 7).length

    return NextResponse.json({
      success: true,
      periodo,
      clientes,
      estatisticas: {
        total: totalClientes,
        hoje: clientesHoje,
        semana: clientesSemana,
        mes: totalClientes
      },
      source: 'MongoDB (Ultra-rápido)',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar novos clientes do MongoDB:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar novos clientes',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        fallback: 'Use /api/clientes/novos para fallback MySQL'
      },
      { status: 500 }
    )
  }
}