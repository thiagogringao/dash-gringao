import { NextRequest, NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const categoria = searchParams.get('categoria') || ''
    const fornecedor = searchParams.get('fornecedor') || ''

    // Conectar ao MongoDB
    const db = await connectMongoDB()
    const collection = db.collection('produtos')

    // Construir filtro de busca MongoDB
    const filter: any = {}

    // Filtro de texto (busca)
    if (search) {
      filter.$or = [
        { descricao: { $regex: search, $options: 'i' } },
        { codigo: { $regex: search, $options: 'i' } }
      ]
    }

    // Filtro de categoria (suporte a múltiplas categorias)
    if (categoria) {
      const categorias = categoria.split(',').map(cat => cat.trim()).filter(cat => cat.length > 0)
      if (categorias.length > 0) {
        filter.categoria = { $in: categorias }
      }
    }

    // Filtro de fornecedor (suporte a múltiplos fornecedores)
    if (fornecedor) {
      const fornecedores = fornecedor.split(',').map(forn => forn.trim()).filter(forn => forn.length > 0)
      if (fornecedores.length > 0) {
        filter.fornecedor = { $in: fornecedores }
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

    // Mapear para o formato esperado pela tabela (interface Produto)
    const produtosMapeados = produtos.map(produto => ({
      CODIGO_INTERNO: produto.codigo || '',
      DESCRICAO: produto.descricao || null,
      VALOR_VAREJO: Number(produto.valorVarejo || 0),
      VALOR_ATACADO: Number(produto.valorAtacado || 0),
      VALOR_REVENDA: Number(produto.valorRevenda || 0),
      CUSTO: Number(produto.custo || 0),
      SALDO_ATUAL: Number(produto.estoque || 0),
      ESTOQUE_MINIMO: Number(produto.estoqueMinimo || 5),
      FORNECEDOR: produto.fornecedor || null,
      CODIGO_GRUPO: null, // Não disponível no backup MongoDB
      categoria_nome: produto.categoria || null,
      img: produto.img || null
    }))

    return NextResponse.json({
      success: true,
      data: produtosMapeados,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      source: 'MongoDB (Ultra-rápido)',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar produtos do MongoDB:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar produtos',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        fallback: 'Use /api/produtos para fallback MySQL'
      },
      { status: 500 }
    )
  }
}