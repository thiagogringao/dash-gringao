import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const data = searchParams.get('data') || '2025-09-12'

    // Buscar vendas da data específica
    const vendasData = await prisma.$queryRaw`
      SELECT
        COUNT(DISTINCT BOLETA) as totalBoletas,
        COUNT(*) as totalItens,
        SUM(VALOR_SUBT - IFNULL(VALOR_DESCONTO, 0)) as totalVendas
      FROM caixas_venda
      WHERE DATE(DATA) = DATE(${data})
        AND DESCRICAO IS NOT NULL
        AND DESCRICAO != ''
        AND BOLETA IS NOT NULL
        AND BOLETA != ''
    ` as Array<{
      totalBoletas: number
      totalItens: number
      totalVendas: number
    }>

    // Buscar detalhes das boletas
    const detalheBoletas = await prisma.$queryRaw`
      SELECT
        BOLETA as boleta,
        COUNT(*) as itens,
        SUM(VALOR_SUBT - IFNULL(VALOR_DESCONTO, 0)) as total
      FROM caixas_venda
      WHERE DATE(DATA) = DATE(${data})
        AND DESCRICAO IS NOT NULL
        AND DESCRICAO != ''
        AND BOLETA IS NOT NULL
        AND BOLETA != ''
      GROUP BY BOLETA
      ORDER BY total DESC
    ` as Array<{
      boleta: string
      itens: number
      total: number
    }>

    const resultado = vendasData[0] || {
      totalBoletas: 0,
      totalItens: 0,
      totalVendas: 0
    }

    return NextResponse.json({
      success: true,
      data,
      totalBoletas: Number(resultado.totalBoletas),
      totalItens: Number(resultado.totalItens),
      totalVendas: Number(resultado.totalVendas),
      boletas: detalheBoletas.map(b => ({
        boleta: b.boleta,
        itens: Number(b.itens),
        total: Number(b.total)
      }))
    })

  } catch (error) {
    console.error('Erro ao buscar vendas por data:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}