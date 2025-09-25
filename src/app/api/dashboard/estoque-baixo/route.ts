import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Buscar produtos com estoque baixo usando as colunas corretas
    const produtosEstoqueBaixo = await prisma.$queryRaw`
      SELECT 
        CODIGO_INTERNO,
        DESCRICAO,
        SALDO_ATUAL,
        ESTOQUE_MINIMO,
        VALOR_VAREJO,
        CUSTO,
        img
      FROM vw_dprodutos
      WHERE SALDO_ATUAL <= ESTOQUE_MINIMO
      AND SALDO_ATUAL >= 0
      AND ESTOQUE_MINIMO > 0
      ORDER BY SALDO_ATUAL ASC
      LIMIT 50
    `

    const produtos = (produtosEstoqueBaixo as any[]).map(produto => ({
      codigo: produto.CODIGO_INTERNO || 'N/A',
      descricao: produto.DESCRICAO || 'Produto sem descrição',
      estoqueAtual: Number(produto.SALDO_ATUAL || 0),
      estoqueMinimo: Number(produto.ESTOQUE_MINIMO || 0),
      valorCusto: Number(produto.CUSTO || 0),
      valorVarejo: Number(produto.VALOR_VAREJO || 0),
      codigoBarras: null,
      imagem: produto.img || null
    }))

    return NextResponse.json({
      total: produtos.length,
      produtos
    })

  } catch (error) {
    console.error('Erro ao buscar produtos com estoque baixo:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}