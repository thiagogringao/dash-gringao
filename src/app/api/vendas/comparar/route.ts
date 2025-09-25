import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const data1 = searchParams.get('data1')
    const data2 = searchParams.get('data2')
    
    if (!data1 || !data2) {
      return NextResponse.json(
        { error: 'Parâmetros data1 e data2 são obrigatórios' },
        { status: 400 }
      )
    }

    // Queries em paralelo para melhor performance
    const [vendasData1, vendasData2] = await Promise.all([
      // Vendas da data 1
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT BOLETA) as quantidade_vendas,
          SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas,
          AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio,
          SUM(VALOR_CUSTO_SUBT) as total_custo,
          SUM(VALOR_DESCONTO) as total_descontos,
          SUM(VALOR_SUBT) as vendas_brutas
        FROM caixas_venda 
        WHERE DATE(DATA) = ${data1}
      `,
      
      // Vendas da data 2
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT BOLETA) as quantidade_vendas,
          SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas,
          AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio,
          SUM(VALOR_CUSTO_SUBT) as total_custo,
          SUM(VALOR_DESCONTO) as total_descontos,
          SUM(VALOR_SUBT) as vendas_brutas
        FROM caixas_venda 
        WHERE DATE(DATA) = ${data2}
      `
    ])

    // Processar resultados
    const resultado1 = (vendasData1 as any[])[0] as any
    const resultado2 = (vendasData2 as any[])[0] as any

    const metricas1 = {
      data: data1,
      totalVendas: Number(resultado1.total_vendas || 0),
      vendasBrutas: Number(resultado1.vendas_brutas || 0),
      totalDescontos: Number(resultado1.total_descontos || 0),
      ticketMedio: Number(resultado1.ticket_medio || 0),
      quantidadeVendas: Number(resultado1.quantidade_vendas || 0),
      totalCusto: Number(resultado1.total_custo || 0),
      margemLucro: 0
    }

    const metricas2 = {
      data: data2,
      totalVendas: Number(resultado2.total_vendas || 0),
      vendasBrutas: Number(resultado2.vendas_brutas || 0),
      totalDescontos: Number(resultado2.total_descontos || 0),
      ticketMedio: Number(resultado2.ticket_medio || 0),
      quantidadeVendas: Number(resultado2.quantidade_vendas || 0),
      totalCusto: Number(resultado2.total_custo || 0),
      margemLucro: 0
    }

    // Calcular margem de lucro
    if (metricas1.totalVendas > 0) {
      metricas1.margemLucro = ((metricas1.totalVendas - metricas1.totalCusto) / metricas1.totalVendas) * 100
    }
    
    if (metricas2.totalVendas > 0) {
      metricas2.margemLucro = ((metricas2.totalVendas - metricas2.totalCusto) / metricas2.totalVendas) * 100
    }

    // Calcular comparativos
    const comparativo = {
      totalVendas: metricas2.totalVendas > 0 ? ((metricas1.totalVendas - metricas2.totalVendas) / metricas2.totalVendas) * 100 : 0,
      ticketMedio: metricas2.ticketMedio > 0 ? ((metricas1.ticketMedio - metricas2.ticketMedio) / metricas2.ticketMedio) * 100 : 0,
      quantidadeVendas: metricas2.quantidadeVendas > 0 ? ((metricas1.quantidadeVendas - metricas2.quantidadeVendas) / metricas2.quantidadeVendas) * 100 : 0,
      descontos: metricas2.totalDescontos > 0 ? ((metricas1.totalDescontos - metricas2.totalDescontos) / metricas2.totalDescontos) * 100 : 0
    }

    const resposta = {
      data1: metricas1,
      data2: metricas2,
      comparativo
    }

    return NextResponse.json(resposta)

  } catch (error) {
    console.error('Erro ao comparar datas de vendas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}