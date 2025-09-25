import { NextRequest, NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'
import { cache } from '@/lib/cache'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100) // Máximo 100 por página
    const search = searchParams.get('search') || ''

    // Cache baseado nos parâmetros da query
    const cacheKey = `produtos-mongodb-${page}-${limit}-${search}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        source: 'MongoDB Cache',
        timestamp: new Date().toISOString()
      })
    }

    // Conectar ao MongoDB
    const db = await connectMongoDB()
    const collection = db.collection('produtos')

    // Construir filtro de busca MongoDB
    let filter = {}
    if (search) {
      filter = {
        $or: [
          { descricao: { $regex: search, $options: 'i' } },
          { codigo: { $regex: search, $options: 'i' } }
        ]
      }
    }

    // Buscar total de registros
    const total = await collection.countDocuments(filter)

    // Buscar produtos paginados
    const skip = (page - 1) * limit
    const produtos = await collection
      .find(filter)
      .sort({ descricao: 1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    const produtosProcessados = produtos.map(produto => ({
      codigo: produto.codigo || '',
      descricao: produto.descricao || 'Produto sem descrição',
      preco: Number(produto.valorVarejo || 0),
      valorVarejo: Number(produto.valorVarejo || 0),
      estoque: Number(produto.estoque || 0),
      estoqueMinimo: Number(produto.estoqueMinimo || 5),
      categoria: produto.categoria || '',
      fornecedor: produto.fornecedor || '',
      ultimaAtualizacao: produto.ultimaAtualizacao,
      estoqueStatus: produto.estoqueStatus || 'ok'
    }))

    const resultado = {
      produtos: produtosProcessados,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      filters: {
        search
      }
    }

    // Cache por 5 minutos (MongoDB ultra-rápido)
    cache.set(cacheKey, resultado, 5)

    return NextResponse.json({
      ...resultado,
      cached: false,
      source: 'MongoDB (Ultra-rápido)',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar produtos otimizados do MongoDB:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor ao buscar produtos',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        fallback: 'Use /api/produtos/mongodb para fallback'
      },
      { status: 500 }
    )
  }
}