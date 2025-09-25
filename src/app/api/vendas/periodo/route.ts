import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createSafeJsonResponse, processMysqlResult } from '@/lib/serialization'

async function calcularComparativos(tipo: string, ano: number, mes?: number) {
  try {
    let crescimentoMensal = 0
    let crescimentoAnual = 0
    let valorMesPassado = 0
    let valorAnoPassado = 0

    if (tipo === 'mes' && mes) {
      // Para mês: comparar com mês anterior
      const mesAnterior = mes === 1 ? 12 : mes - 1
      const anoMesAnterior = mes === 1 ? ano - 1 : ano

      const queryMesAnterior = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${anoMesAnterior} AND MONTH(DATA) = ${mesAnterior}
      `

      const resultMesAnterior = await prisma.$queryRawUnsafe(queryMesAnterior) as any[]
      const processedMesAnterior = processMysqlResult(resultMesAnterior)
      valorMesPassado = Number(processedMesAnterior[0]?.total_vendas || 0)

      // Para ano: comparar com mesmo mês do ano anterior
      const queryAnoAnterior = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${ano - 1} AND MONTH(DATA) = ${mes}
      `

      const resultAnoAnterior = await prisma.$queryRawUnsafe(queryAnoAnterior) as any[]
      const processedAnoAnterior = processMysqlResult(resultAnoAnterior)
      valorAnoPassado = Number(processedAnoAnterior[0]?.total_vendas || 0)

    } else if (tipo === 'ano') {
      // Para ano: comparar com ano anterior
      const queryAnoAnterior = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${ano - 1}
      `

      const resultAnoAnterior = await prisma.$queryRawUnsafe(queryAnoAnterior) as any[]
      const processedAnoAnterior2 = processMysqlResult(resultAnoAnterior)
      valorAnoPassado = Number(processedAnoAnterior2[0]?.total_vendas || 0)

      // Para mês: pegar o mesmo período do ano anterior (ex: Jan-Set 2024 vs Jan-Set 2025)
      const mesAtual = new Date().getMonth() + 1
      const queryMesmoPeríodo = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${ano - 1} AND MONTH(DATA) <= ${mesAtual}
      `

      const resultMesmoPeríodo = await prisma.$queryRawUnsafe(queryMesmoPeríodo) as any[]
      const processedMesmoPeríodo = processMysqlResult(resultMesmoPeríodo)
      valorMesPassado = Number(processedMesmoPeríodo[0]?.total_vendas || 0)
    }

    // Calcular percentuais
    const calcularCrescimento = (atual: number, anterior: number): number => {
      if (anterior === 0) return atual > 0 ? 100 : 0
      return ((atual - anterior) / anterior) * 100
    }

    // Obter dados atuais para cálculo
    let queryAtual = ''
    if (tipo === 'mes' && mes) {
      queryAtual = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${ano} AND MONTH(DATA) = ${mes}
      `
    } else {
      queryAtual = `
        SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda
        WHERE YEAR(DATA) = ${ano}
      `
    }

    const resultAtual = await prisma.$queryRawUnsafe(queryAtual) as any[]
    const processedAtual = processMysqlResult(resultAtual)
    const valorAtual = Number(processedAtual[0]?.total_vendas || 0)

    crescimentoMensal = calcularCrescimento(valorAtual, valorMesPassado)
    crescimentoAnual = calcularCrescimento(valorAtual, valorAnoPassado)

    return {
      crescimentoMensal,
      crescimentoAnual,
      comparativoAnoAnterior: {
        mesmodia: valorAnoPassado,
        crescimento: crescimentoAnual
      },
      valorMesPassado,
      valorAnoPassado
    }

  } catch (error) {
    console.error('Erro ao calcular comparativos:', error)
    return {
      crescimentoMensal: 0,
      crescimentoAnual: 0,
      comparativoAnoAnterior: {
        mesmodia: 0,
        crescimento: 0
      },
      valorMesPassado: 0,
      valorAnoPassado: 0
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const tipo = searchParams.get('tipo') // 'mes' ou 'ano'
    const mes = searchParams.get('mes') // 1-12
    const ano = searchParams.get('ano') // ex: 2025
    
    if (!tipo || !ano) {
      return NextResponse.json(
        { error: 'Parâmetros tipo e ano são obrigatórios' },
        { status: 400 }
      )
    }

    if (tipo === 'mes' && !mes) {
      return NextResponse.json(
        { error: 'Parâmetro mes é obrigatório para tipo "mes"' },
        { status: 400 }
      )
    }

    let whereClause = ''
    
    if (tipo === 'mes') {
      whereClause = `WHERE YEAR(DATA) = ${ano} AND MONTH(DATA) = ${mes}`
    } else if (tipo === 'ano') {
      whereClause = `WHERE YEAR(DATA) = ${ano}`
    } else {
      return NextResponse.json(
        { error: 'Tipo deve ser "mes" ou "ano"' },
        { status: 400 }
      )
    }

    const query = `
      SELECT 
        COUNT(DISTINCT BOLETA) as quantidade_vendas,
        SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total_vendas,
        AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio,
        SUM(VALOR_CUSTO_SUBT) as total_custo,
        SUM(VALOR_DESCONTO) as total_descontos,
        SUM(VALOR_SUBT) as vendas_brutas,
        COUNT(*) as total_itens
      FROM caixas_venda 
      ${whereClause}
    `

    const result = await prisma.$queryRawUnsafe(query)
    const processedResult = processMysqlResult(result as unknown[])

    const dados = processedResult[0] as any

    const metricas = {
      periodo: tipo === 'mes' ? `${mes}/${ano}` : ano,
      tipo,
      totalVendas: Number(dados.total_vendas || 0),
      vendasBrutas: Number(dados.vendas_brutas || 0),
      totalDescontos: Number(dados.total_descontos || 0),
      ticketMedio: Number(dados.ticket_medio || 0),
      quantidadeVendas: Number(dados.quantidade_vendas || 0),
      totalCusto: Number(dados.total_custo || 0),
      totalItens: Number(dados.total_itens || 0),
      margemLucro: 0
    }

    // Calcular margem de lucro
    if (metricas.totalVendas > 0) {
      metricas.margemLucro = ((metricas.totalVendas - metricas.totalCusto) / metricas.totalVendas) * 100
    }

    // Calcular comparativos
    const comparativos = await calcularComparativos(tipo, Number(ano), mes ? Number(mes) : undefined)

    return createSafeJsonResponse({
      ...metricas,
      comparativos
    })

  } catch (error) {
    console.error('Erro ao buscar métricas de período:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}