import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { createSafeJsonResponse, processMysqlResult } from '@/lib/serialization'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)
    const periodo = searchParams.get('periodo') || '30' // dias

    // Cache key
    const cacheKey = `top-sellers-${limit}-${periodo}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return createSafeJsonResponse({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log(`🔍 Buscando top sellers - limite ${limit}, período ${periodo} dias`)

    // Query otimizada para MySQL com JOIN
    const query = `
      SELECT 
        p.CODIGO_INTERNO,
        p.DESCRICAO,
        COALESCE(e.VALOR_VENDA, 0) as PRECO_VENDA,
        p.CODIGO_CATEGORIA as CATEGORIA,
        p.CODIGO_MARCA as MARCA,
        SUM(cv.QUANTIDADE) as total_vendido,
        SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as receita_total,
        COUNT(DISTINCT cv.BOLETA) as num_vendas,
        COALESCE(e.SALDO_ATUAL, 0) as estoque_atual,
        p.CODIGO_FORNECEDOR as fornecedor
      FROM caixas_venda cv
      INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
      LEFT JOIN estoque e ON p.CODIGO_INTERNO = e.CODIGO_INTERNO AND e.COD_LOCAL = '001'
      WHERE cv.DATA >= DATE_SUB(CURDATE(), INTERVAL ${parseInt(periodo)} DAY)
        AND p.SITUACAO = 'A'
      GROUP BY p.CODIGO_INTERNO, p.DESCRICAO, e.VALOR_VENDA, p.CODIGO_CATEGORIA, p.CODIGO_MARCA, e.SALDO_ATUAL, p.CODIGO_FORNECEDOR
      ORDER BY total_vendido DESC
      LIMIT ${limit}
    `

    console.log('🔍 Executando query top sellers:', query)

    const resultadoRaw = await prisma.$queryRawUnsafe(query) as Array<any>
    const resultado = processMysqlResult(resultadoRaw)

    // Mapear para estrutura esperada
    const topSellers = resultado.map((item: any, index: number) => {
      const totalVendido = Number(String(item.total_vendido || 0))
      const receitaTotal = Number(String(item.receita_total || 0))
      const numVendas = Number(String(item.num_vendas || 0))
      const estoqueAtual = Number(String(item.estoque_atual || 0))
      
      return {
        ranking: index + 1,
        codigo_produto: String(item.CODIGO_INTERNO),
        descricao: item.DESCRICAO,
        preco_venda: Number(String(item.PRECO_VENDA || 0)),
        categoria: item.CATEGORIA || '',
        marca: item.MARCA || '',
        total_vendido: totalVendido,
        receita_total: receitaTotal,
        preco_medio: totalVendido > 0 ? receitaTotal / totalVendido : 0,
        num_vendas: numVendas,
        estoque_atual: estoqueAtual,
        codigo_fornecedor: item.fornecedor || '',
        img: item.img || null,
        // Calcular métricas adicionais
        ticket_medio: numVendas > 0 ? receitaTotal / numVendas : 0,
        giro_estoque: estoqueAtual > 0 ? totalVendido / estoqueAtual : totalVendido
      }
    })

    const response = {
      success: true,
      topSellers,
      periodo: parseInt(periodo),
      total: topSellers.length,
      cached: false,
      timestamp: new Date().toISOString()
    }

    // Cache por 10 minutos
    cache.set(cacheKey, response, 10)

    console.log(`✅ Retornando ${topSellers.length} top sellers`)

    return createSafeJsonResponse(response)

  } catch (error) {
    console.error('❌ Erro ao buscar top sellers:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}