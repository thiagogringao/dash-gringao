import { NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'

export async function GET() {
  try {
    const db = await connectMongoDB()

    // Buscar estatísticas do dashboard usando MongoDB
    const [
      totalProdutos,
      produtosEstoqueBaixo,
      valorTotalEstoque,
      estatisticasPorCategoria,
      estatisticasPorMarca,
      produtos10MaisCaros,
      produtos10MaisBaratos
    ] = await Promise.all([
      // Total de produtos
      db.collection('produtos').countDocuments(),

      // Produtos com estoque baixo (saldo <= 10)
      db.collection('produtos').countDocuments({ saldoAtual: { $lte: 10 } }),

      // Valor total em estoque
      db.collection('produtos').aggregate([
        {
          $group: {
            _id: null,
            totalValor: { $sum: { $multiply: ['$valorVarejo', '$saldoAtual'] } }
          }
        }
      ]).toArray(),

      // Estatísticas por categoria
      db.collection('produtos').aggregate([
        {
          $match: { categoriaNome: { $ne: null } }
        },
        {
          $group: {
            _id: '$categoriaNome',
            count: { $sum: 1 },
            avgValorVarejo: { $avg: '$valorVarejo' },
            avgSaldoAtual: { $avg: '$saldoAtual' }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        },
        {
          $project: {
            categoria_nome: '$_id',
            _count: { categoria_nome: '$count' },
            _avg: {
              VALOR_VAREJO: '$avgValorVarejo',
              SALDO_ATUAL: '$avgSaldoAtual'
            }
          }
        }
      ]).toArray(),

      // Estatísticas por marca
      db.collection('produtos').aggregate([
        {
          $match: { marca: { $ne: null } }
        },
        {
          $group: {
            _id: '$marca',
            count: { $sum: 1 },
            avgValorVarejo: { $avg: '$valorVarejo' }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        },
        {
          $project: {
            MARCA: '$_id',
            _count: { MARCA: '$count' },
            _avg: { VALOR_VAREJO: '$avgValorVarejo' }
          }
        }
      ]).toArray(),

      // 10 produtos mais caros
      db.collection('produtos').find(
        { valorVarejo: { $ne: null, $gt: 0 } },
        { projection: { codigoInterno: 1, descricao: 1, valorVarejo: 1 } }
      ).sort({ valorVarejo: -1 }).limit(10).toArray(),

      // 10 produtos mais baratos
      db.collection('produtos').find(
        { valorVarejo: { $ne: null, $gt: 0 } },
        { projection: { codigoInterno: 1, descricao: 1, valorVarejo: 1 } }
      ).sort({ valorVarejo: 1 }).limit(10).toArray()
    ])

    // Transformar dados para o formato esperado
    const dashboard = {
      totalProdutos,
      produtosEstoqueBaixo,
      valorTotalEstoque: valorTotalEstoque[0]?.totalValor || 0,
      estatisticasPorCategoria,
      estatisticasPorMarca,
      produtos10MaisCaros: produtos10MaisCaros.map(p => ({
        CODIGO_INTERNO: p.codigoInterno,
        DESCRICAO: p.descricao,
        VALOR_VAREJO: p.valorVarejo
      })),
      produtos10MaisBaratos: produtos10MaisBaratos.map(p => ({
        CODIGO_INTERNO: p.codigoInterno,
        DESCRICAO: p.descricao,
        VALOR_VAREJO: p.valorVarejo
      }))
    }

    return NextResponse.json(dashboard)

  } catch (error) {
    console.error('Erro ao buscar dados do dashboard MongoDB:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}