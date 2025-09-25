import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { createSafeJsonResponse, processMysqlResult } from '@/lib/serialization'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 10000)
    const offset = (page - 1) * limit

    const search = searchParams.get('search')
    const categoria = searchParams.get('categoria')
    const fornecedor = searchParams.get('fornecedor')

    // Cache key
    const cacheKey = `produtos-${page}-${limit}-${search || 'all'}-${categoria || 'all'}-${fornecedor || 'all'}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return createSafeJsonResponse({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log(`🔍 Buscando produtos - página ${page}, limite ${limit}`)

    // Construir condições WHERE dinamicamente
    const whereConditions: string[] = []

    if (search) {
      whereConditions.push(`(p.CODIGO_INTERNO LIKE '%${search.replace(/'/g, "''")}%' OR p.DESCRICAO LIKE '%${search.replace(/'/g, "''")}%')`)
    }

    if (categoria && categoria !== 'TODAS') {
      whereConditions.push(`'Geral' = '${categoria.replace(/'/g, "''")}'`)
    }

    if (fornecedor && fornecedor !== '') {
      whereConditions.push(`f.NOME = '${fornecedor.replace(/'/g, "''")}'`)
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : ''

    // Query para contar total
    const countQuery = `
      SELECT COUNT(*) as total
      FROM produtos p
      LEFT JOIN estoque e ON p.CODIGO_INTERNO = e.CODIGO_INTERNO AND e.COD_LOCAL = '001'
      LEFT JOIN fornecedores f ON p.CODIGO_FORNECEDOR = f.CODIGO_FORNECEDOR
      ${whereClause}
    `

    // Query principal com paginação fazendo JOIN com imagens_produto usando LPAD
    // Ordenação por produtos mais vendidos do mês atual
    const currentMonth = new Date().getMonth() + 1
    const currentYear = new Date().getFullYear()
    
    const mainQuery = `
      SELECT
        p.CODIGO_INTERNO,
        p.DESCRICAO,
        e.VALOR_VENDA as VALOR_VAREJO,
        e.VALOR_VENDA1 as VALOR_ATACADO,
        e.VALOR_VENDA2 as VALOR_REVENDA,
        e.CUSTO,
        e.SALDO_ATUAL,
        e.ESTOQUE_MINIMO,
        f.NOME as FORNECEDOR,
        'Geral' as categoria_nome,
        i.img,
        COALESCE(vendas_mes.quantidade_vendida, 0) as vendas_mes_atual
      FROM produtos p
      LEFT JOIN estoque e ON p.CODIGO_INTERNO = e.CODIGO_INTERNO AND e.COD_LOCAL = '001'
      LEFT JOIN fornecedores f ON p.CODIGO_FORNECEDOR = f.CODIGO_FORNECEDOR
      LEFT JOIN imagens_produto i ON i.codigo_barras = LPAD(p.CODIGO_INTERNO, 13, '0')
      LEFT JOIN (
        SELECT 
          CODIGO_PRODUTO,
          SUM(QUANTIDADE) as quantidade_vendida
        FROM caixas_venda
        WHERE MONTH(DATA) = ${currentMonth} 
          AND YEAR(DATA) = ${currentYear}
        GROUP BY CODIGO_PRODUTO
      ) vendas_mes ON p.CODIGO_INTERNO = vendas_mes.CODIGO_PRODUTO
      ${whereClause}
      ORDER BY vendas_mes_atual DESC, p.CODIGO_INTERNO
      LIMIT ${limit} OFFSET ${offset}
    `

    console.log('🔍 Executando queries:', { countQuery, mainQuery })

    // Executar consultas em paralelo
    const [produtosRaw, totalCountResultRaw] = await Promise.all([
      prisma.$queryRawUnsafe(mainQuery) as Promise<Array<any>>,
      prisma.$queryRawUnsafe(countQuery) as Promise<Array<{total: number}>>
    ])

    // Processar resultados para converter BigInt
    const produtos = processMysqlResult(produtosRaw)
    const totalCountResult = processMysqlResult(totalCountResultRaw)

    // Mapear para estrutura esperada
    const produtosProcessados = produtos.map((produto: any) => ({
      CODIGO_PRODUTO: String(produto.CODIGO_INTERNO),
      DESCRICAO: produto.DESCRICAO,
      DESCRICAO_COMPLETA: produto.DESCRICAO,
      CATEGORIA: produto.categoria_nome,
      FORNECEDOR: produto.FORNECEDOR,
      PRECO_VENDA: Number(String(produto.VALOR_REVENDA || 0)),
      PRECO_CUSTO: Number(String(produto.CUSTO || 0)),
      ESTOQUE_ATUAL: Number(String(produto.SALDO_ATUAL || 0)),
      UNIDADE: 'UN',
      NCM: '',
      ATIVO: Number(produto.SALDO_ATUAL || 0) > 0,
      // Usar imagem real do banco de dados
      img: produto.img || null,
      // Quantidade vendida no mês atual
      vendas_mes_atual: Number(String(produto.vendas_mes_atual || 0))
    }))

    const total = Number(String(totalCountResult[0]?.total || 0))
    const totalPages = Math.ceil(total / limit)

    const resultado = {
      produtos: produtosProcessados,
      total,
      totalPages,
      currentPage: page,
      pageSize: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }

    // Cache por 5 minutos
    cache.set(cacheKey, resultado, 5)

    console.log(`✅ Retornando ${produtosProcessados.length} produtos de ${total} total`)

    return createSafeJsonResponse({
      success: true,
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Erro ao buscar produtos:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}