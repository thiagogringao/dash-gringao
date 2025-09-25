import { NextRequest, NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'
import { cache } from '@/lib/cache'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const categoria = searchParams.get('categoria') || ''
    const fornecedor = searchParams.get('fornecedor') || ''
    const estoqueMinimo = searchParams.get('estoqueMinimo') === 'true'

    // Chave de cache otimizada
    const cacheKey = `produtos-hybrid-v3-${page}-${limit}-${search}-${categoria}-${fornecedor}-${estoqueMinimo}`

    // 1. Verificar cache MongoDB primeiro
    const cachedData = cache.get(cacheKey)
    if (cachedData) {
      console.log(`[CACHE HIT] Dados servidos do cache MongoDB para: ${cacheKey}`)
      return NextResponse.json({
        ...cachedData,
        cached: true,
        source: 'MongoDB Cache'
      })
    }

    console.log(`[CACHE MISS] Buscando dados da view vw_dprodutos para: ${cacheKey}`)
    const startTime = Date.now()

    // 2. Buscar dados da view vw_dprodutos (MySQL) como fonte principal
    const whereConditions: string[] = []
    const queryParams: any[] = []
    const paramIndex = 1

    // Construir condições WHERE dinamicamente
    if (search) {
      whereConditions.push(`(
        CODIGO_INTERNO LIKE ? OR 
        DESCRICAO LIKE ?
      )`)
      queryParams.push(`%${search}%`, `%${search}%`)
    }

    if (categoria) {
      const categorias = categoria.split(',')
      const categoriaPlaceholders = categorias.map(() => '?').join(',')
      whereConditions.push(`categoria_nome IN (${categoriaPlaceholders})`)
      queryParams.push(...categorias)
    }

    if (fornecedor) {
      const fornecedores = fornecedor.split(',')
      const fornecedorPlaceholders = fornecedores.map(() => '?').join(',')
      whereConditions.push(`FORNECEDOR IN (${fornecedorPlaceholders})`)
      queryParams.push(...fornecedores)
    }

    if (estoqueMinimo) {
      whereConditions.push('SALDO_ATUAL <= ESTOQUE_MINIMO')
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : ''
    const offset = (page - 1) * limit

    // Query para buscar produtos com paginação
    const produtosQuery = `
      SELECT 
        CODIGO_INTERNO,
        DESCRICAO,
        VALOR_VAREJO,
        VALOR_ATACADO,
        VALOR_REVENDA,
        CUSTO,
        SALDO_ATUAL,
        ESTOQUE_MINIMO,
        FORNECEDOR,
        CODIGO_GRUPO,
        categoria_nome,
        img
      FROM vw_dprodutos 
      ${whereClause}
      ORDER BY CODIGO_INTERNO
      LIMIT ? OFFSET ?
    `

    // Query para contar total
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM vw_dprodutos 
      ${whereClause}
    `

    // Executar consultas em paralelo
    const [produtos, totalResult] = await Promise.all([
      prisma.$queryRawUnsafe(produtosQuery, ...queryParams, limit, offset),
      prisma.$queryRawUnsafe(countQuery, ...queryParams)
    ])

    const queryTime = Date.now() - startTime
    const totalCount = Number((totalResult as any)[0]?.total || 0)
    const produtosList = produtos as any[]

    console.log(`[MySQL] Encontrados ${produtosList.length} produtos de ${totalCount} total em ${queryTime}ms`)

    // 3. Preparar resultado
    const resultado = {
      produtos: produtosList.map(produto => ({
        CODIGO_INTERNO: produto.CODIGO_INTERNO,
        DESCRICAO: produto.DESCRICAO,
        VALOR_VAREJO: Number(produto.VALOR_VAREJO) || 0,
        VALOR_ATACADO: Number(produto.VALOR_ATACADO) || 0,
        VALOR_REVENDA: Number(produto.VALOR_REVENDA) || 0,
        CUSTO: Number(produto.CUSTO) || 0,
        SALDO_ATUAL: Number(produto.SALDO_ATUAL) || 0,
        ESTOQUE_MINIMO: Number(produto.ESTOQUE_MINIMO) || 0,
        FORNECEDOR: produto.FORNECEDOR,
        CODIGO_GRUPO: produto.CODIGO_GRUPO,
        categoria_nome: produto.categoria_nome,
        img: produto.img
      })),
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page < Math.ceil(totalCount / limit),
        hasPrev: page > 1
      },
      performance: {
        queryTime: `${queryTime}ms`,
        source: 'MySQL vw_dprodutos',
        cached: false
      }
    }

    // 4. Sincronizar dados no MongoDB para cache (async, não bloquear resposta)
    if (produtosList.length > 0) {
      syncToMongoDB(produtosList).catch(error => {
        console.error('[SYNC ERROR] Erro ao sincronizar com MongoDB:', error)
      })
    }

    // 5. Armazenar resultado no cache por 10 minutos
    cache.set(cacheKey, resultado, 10)
    console.log(`[CACHE SET] Resultado armazenado no cache: ${cacheKey}`)

    return NextResponse.json(resultado)

  } catch (error) {
    console.error('Erro na consulta híbrida de produtos:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

// Função para sincronizar dados do MySQL para MongoDB (cache)
async function syncToMongoDB(produtos: any[]) {
  try {
    const db = await connectMongoDB()
    const collection = db.collection('produtos')
    
    const operations = produtos.map(produto => ({
      updateOne: {
        filter: { CODIGO_INTERNO: produto.CODIGO_INTERNO },
        update: {
          $set: {
            ...produto,
            _updatedAt: new Date(),
            _searchText: `${produto.CODIGO_INTERNO} ${produto.DESCRICAO} ${produto.FORNECEDOR} ${produto.categoria_nome}`.toLowerCase()
          }
        },
        upsert: true
      }
    }))

    if (operations.length > 0) {
      const result = await collection.bulkWrite(operations)
      console.log(`[SYNC SUCCESS] MongoDB atualizado: ${result.upsertedCount} inseridos, ${result.modifiedCount} modificados`)
    }
  } catch (error) {
    console.error('[SYNC ERROR] Falha na sincronização MongoDB:', error)
    throw error
  }
}

// Endpoint para obter categorias únicas (otimizado) - Fonte: vw_dprodutos
export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json()

    const cacheKey = `produtos-metadata-hybrid-${type}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      console.log(`[METADATA CACHE HIT] Dados servidos do cache para: ${type}`)
      return NextResponse.json({
        ...cachedData,
        cached: true,
        source: 'Cache'
      })
    }

    console.log(`[METADATA] Buscando ${type} da view vw_dprodutos`)
    const startTime = Date.now()
    let resultado: any = {}

    if (type === 'categorias') {
      const categorias = await prisma.$queryRaw`
        SELECT DISTINCT categoria_nome 
        FROM vw_dprodutos 
        WHERE categoria_nome IS NOT NULL 
        ORDER BY categoria_nome
      ` as any[]
      resultado = { 
        categorias: categorias.map(c => c.categoria_nome).filter(Boolean)
      }
    } else if (type === 'fornecedores') {
      const fornecedores = await prisma.$queryRaw`
        SELECT DISTINCT FORNECEDOR 
        FROM vw_dprodutos 
        WHERE FORNECEDOR IS NOT NULL 
        ORDER BY FORNECEDOR
      ` as any[]
      resultado = { 
        fornecedores: fornecedores.map(f => f.FORNECEDOR).filter(Boolean)
      }
    } else if (type === 'stats') {
      const stats = await prisma.$queryRaw`
        SELECT 
          COUNT(*) as totalProdutos,
          SUM(SALDO_ATUAL * VALOR_VAREJO) as valorTotalEstoque,
          SUM(CASE WHEN SALDO_ATUAL <= 0 THEN 1 ELSE 0 END) as produtosSemEstoque,
          SUM(CASE WHEN SALDO_ATUAL <= ESTOQUE_MINIMO THEN 1 ELSE 0 END) as produtosEstoqueBaixo
        FROM vw_dprodutos
      ` as any[]
      
      const statsData = stats[0] || {}
      resultado = {
        totalProdutos: Number(statsData.totalProdutos) || 0,
        valorTotalEstoque: Number(statsData.valorTotalEstoque) || 0,
        produtosSemEstoque: Number(statsData.produtosSemEstoque) || 0,
        produtosEstoqueBaixo: Number(statsData.produtosEstoqueBaixo) || 0
      }
    }

    const queryTime = Date.now() - startTime
    console.log(`[METADATA] ${type} obtido da view vw_dprodutos em ${queryTime}ms`)

    // Cache por 30 minutos (dados menos voláteis)
    cache.set(cacheKey, resultado, 30)

    return NextResponse.json({
      ...resultado,
      cached: false,
      source: 'MySQL vw_dprodutos',
      performance: {
        queryTime: `${queryTime}ms`
      }
    })

  } catch (error) {
    console.error('Erro na consulta de metadados híbrida:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}