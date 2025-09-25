import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Período 1
    const tipo1 = searchParams.get('tipo1') // 'dia', 'mes' ou 'ano'
    const data1 = searchParams.get('data1') // Para dia
    const mes1 = searchParams.get('mes1') // Para mês
    const ano1 = searchParams.get('ano1') // Para mês/ano
    
    // Período 2
    const tipo2 = searchParams.get('tipo2') // 'dia', 'mes' ou 'ano'
    const data2 = searchParams.get('data2') // Para dia
    const mes2 = searchParams.get('mes2') // Para mês
    const ano2 = searchParams.get('ano2') // Para mês/ano
    
    if (!tipo1 || !tipo2) {
      return NextResponse.json(
        { error: 'Parâmetros tipo1 e tipo2 são obrigatórios' },
        { status: 400 }
      )
    }

    // Função para gerar WHERE clause
    const getWhereClause = (tipo: string, data?: string, mes?: string, ano?: string) => {
      if (tipo === 'dia' && data) {
        return `WHERE DATE(DATA) = '${data}'`
      } else if (tipo === 'mes' && mes && ano) {
        return `WHERE YEAR(DATA) = ${ano} AND MONTH(DATA) = ${mes}`
      } else if (tipo === 'ano' && ano) {
        return `WHERE YEAR(DATA) = ${ano}`
      }
      throw new Error('Parâmetros insuficientes para o tipo especificado')
    }

    const whereClause1 = getWhereClause(tipo1, data1 || undefined, mes1 || undefined, ano1 || undefined)
    const whereClause2 = getWhereClause(tipo2, data2 || undefined, mes2 || undefined, ano2 || undefined)

    // Queries em paralelo para melhor performance
    const [dadosPeriodo1, dadosPeriodo2] = await Promise.all([
      // Período 1
      prisma.$queryRawUnsafe(`
        SELECT 
          COUNT(DISTINCT BOLETA) as quantidade_vendas,
          SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas,
          AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio,
          SUM(VALOR_CUSTO_SUBT) as total_custo,
          SUM(VALOR_DESCONTO) as total_descontos,
          SUM(VALOR_SUBT) as vendas_brutas
        FROM caixas_venda 
        ${whereClause1}
      `),
      
      // Período 2
      prisma.$queryRawUnsafe(`
        SELECT 
          COUNT(DISTINCT BOLETA) as quantidade_vendas,
          SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas,
          AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio,
          SUM(VALOR_CUSTO_SUBT) as total_custo,
          SUM(VALOR_DESCONTO) as total_descontos,
          SUM(VALOR_SUBT) as vendas_brutas
        FROM caixas_venda 
        ${whereClause2}
      `)
    ])

    // Processar resultados
    const resultado1 = (dadosPeriodo1 as any[])[0] as any
    const resultado2 = (dadosPeriodo2 as any[])[0] as any

    const metricas1 = {
      tipo: tipo1,
      periodo: tipo1 === 'dia' ? data1 : tipo1 === 'mes' ? `${mes1}/${ano1}` : ano1,
      totalVendas: Number(resultado1.total_vendas || 0),
      vendasBrutas: Number(resultado1.vendas_brutas || 0),
      totalDescontos: Number(resultado1.total_descontos || 0),
      ticketMedio: Number(resultado1.ticket_medio || 0),
      quantidadeVendas: Number(resultado1.quantidade_vendas || 0),
      totalCusto: Number(resultado1.total_custo || 0),
      margemLucro: 0
    }

    const metricas2 = {
      tipo: tipo2,
      periodo: tipo2 === 'dia' ? data2 : tipo2 === 'mes' ? `${mes2}/${ano2}` : ano2,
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
    console.error('Erro ao comparar períodos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}