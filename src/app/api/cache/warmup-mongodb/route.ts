import { NextRequest, NextResponse } from 'next/server'
import { cache } from '@/lib/cache'
import { connectMongoDB } from '@/lib/mongodb'

export async function POST(request: NextRequest) {
  try {
    const startTime = Date.now()
    let warmedEndpoints = 0
    const results: any[] = []

    const log = (message: string) => {
      console.log(`[WARMUP] ${message}`)
      results.push({
        timestamp: new Date().toISOString(),
        message
      })
    }

    log('🚀 Iniciando warm-up do cache MongoDB...')

    const db = await connectMongoDB()

    // 1. Warm-up dados de produtos mais acessados
    try {
      log('📦 Pré-carregando produtos populares...')

      const produtosPopulares = await db.collection('produtos')
        .find({})
        .sort({ SALDO_ATUAL: -1 })
        .limit(100)
        .toArray()

      cache.set('produtos-populares', produtosPopulares, 60)

      // Categorias mais comuns
      const categorias = await db.collection('produtos')
        .distinct('categoria_nome', { categoria_nome: { $ne: null } })

      cache.set('produtos-categorias', categorias, 120)

      // Fornecedores
      const fornecedores = await db.collection('produtos')
        .distinct('FORNECEDOR', { FORNECEDOR: { $ne: null } })

      cache.set('produtos-fornecedores', fornecedores, 120)

      warmedEndpoints += 3
      log(`✅ Produtos: ${produtosPopulares.length} produtos, ${categorias.length} categorias, ${fornecedores.length} fornecedores`)
    } catch (error) {
      log(`❌ Erro no warm-up de produtos: ${error}`)
    }

    // 2. Warm-up estatísticas do dashboard
    try {
      log('📊 Pré-carregando estatísticas do dashboard...')

      const statsAgregacao = await db.collection('produtos').aggregate([
        {
          $group: {
            _id: null,
            totalProdutos: { $sum: 1 },
            valorTotalEstoque: {
              $sum: {
                $multiply: [
                  { $ifNull: ['$SALDO_ATUAL', 0] },
                  { $ifNull: ['$VALOR_VAREJO', 0] }
                ]
              }
            },
            produtosSemEstoque: {
              $sum: {
                $cond: [{ $lte: [{ $ifNull: ['$SALDO_ATUAL', 0] }, 0] }, 1, 0]
              }
            },
            produtosEstoqueBaixo: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: [{ $ifNull: ['$ESTOQUE_MINIMO', 0] }, 0] },
                      { $lte: [{ $ifNull: ['$SALDO_ATUAL', 0] }, { $ifNull: ['$ESTOQUE_MINIMO', 0] }] }
                    ]
                  },
                  1,
                  0
                ]
              }
            },
            categoriaStats: {
              $push: {
                categoria: '$categoria_nome',
                valor: { $ifNull: ['$VALOR_VAREJO', 0] }
              }
            }
          }
        }
      ]).toArray()

      const dashboardStats = statsAgregacao[0] || {}
      cache.set('dashboard-stats-mongodb', dashboardStats, 30)

      warmedEndpoints++
      log(`✅ Dashboard: ${dashboardStats.totalProdutos} produtos, R$ ${(dashboardStats.valorTotalEstoque || 0).toFixed(2)} em estoque`)
    } catch (error) {
      log(`❌ Erro no warm-up do dashboard: ${error}`)
    }

    // 3. Warm-up dados de clientes
    try {
      log('👥 Pré-carregando dados de clientes...')

      const clientesStats = await db.collection('clientes').aggregate([
        {
          $group: {
            _id: null,
            totalClientes: { $sum: 1 },
            clientesAtivos: {
              $sum: { $cond: [{ $ne: ['$ATIVO', false] }, 1, 0] }
            },
            cidadesUnicas: { $addToSet: '$CIDADE' },
            estadosUnicos: { $addToSet: '$UF' }
          }
        }
      ]).toArray()

      const clientesSummary = clientesStats[0] || {}
      cache.set('clientes-stats-mongodb', clientesSummary, 45)

      // Top cidades
      const topCidades = await db.collection('clientes').aggregate([
        { $match: { CIDADE: { $ne: null }, UF: { $ne: null } } },
        {
          $group: {
            _id: { cidade: '$CIDADE', uf: '$UF' },
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]).toArray()

      cache.set('clientes-top-cidades', topCidades, 60)

      warmedEndpoints += 2
      log(`✅ Clientes: ${clientesSummary.totalClientes} total, ${topCidades.length} cidades principais`)
    } catch (error) {
      log(`❌ Erro no warm-up de clientes: ${error}`)
    }

    // 4. Warm-up dados de vendas recentes
    try {
      log('💰 Pré-carregando vendas recentes...')

      const hoje = new Date()
      const ontem = new Date(hoje)
      ontem.setDate(ontem.getDate() - 1)

      const vendasHoje = await db.collection('vendas')
        .find({
          DATA_HORA: { $gte: hoje.toISOString().slice(0, 10) }
        })
        .sort({ DATA_HORA: -1 })
        .limit(100)
        .toArray()

      cache.set('vendas-hoje-mongodb', vendasHoje, 5)

      // Vendas do mês
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
      const vendasMes = await db.collection('vendas').aggregate([
        {
          $match: {
            DATA_HORA: { $gte: inicioMes }
          }
        },
        {
          $group: {
            _id: null,
            totalVendas: { $sum: 1 },
            valorTotal: { $sum: { $ifNull: ['$VALOR_TOTAL', 0] } },
            ticketMedio: { $avg: { $ifNull: ['$VALOR_TOTAL', 0] } }
          }
        }
      ]).toArray()

      const vendasMesSummary = vendasMes[0] || {}
      cache.set('vendas-mes-mongodb', vendasMesSummary, 15)

      warmedEndpoints += 2
      log(`✅ Vendas: ${vendasHoje.length} hoje, R$ ${(vendasMesSummary.valorTotal || 0).toFixed(2)} no mês`)
    } catch (error) {
      log(`❌ Erro no warm-up de vendas: ${error}`)
    }

    // 5. Warm-up consultas comuns de produtos
    try {
      log('🔍 Pré-carregando consultas comuns...')

      const consultasComuns = [
        { categoria: 'BRINCO' },
        { categoria: 'ANEL' },
        { categoria: 'COLAR' },
        { fornecedor: 'ROMMANEL' },
        { estoqueMinimo: true }
      ]

      for (const filtro of consultasComuns) {
        const produtos = await db.collection('produtos')
          .find(filtro.categoria ? { categoria_nome: filtro.categoria } :
                filtro.fornecedor ? { FORNECEDOR: filtro.fornecedor } :
                filtro.estoqueMinimo ? { $expr: { $lte: ['$SALDO_ATUAL', '$ESTOQUE_MINIMO'] } } : {})
          .limit(50)
          .toArray()

        const cacheKey = `produtos-filtro-${JSON.stringify(filtro)}`
        cache.set(cacheKey, produtos, 20)
      }

      warmedEndpoints += consultasComuns.length
      log(`✅ Consultas: ${consultasComuns.length} filtros pré-carregados`)
    } catch (error) {
      log(`❌ Erro no warm-up de consultas: ${error}`)
    }

    const totalTime = Date.now() - startTime
    log(`🎉 Warm-up concluído em ${totalTime}ms - ${warmedEndpoints} endpoints aquecidos`)

    return NextResponse.json({
      success: true,
      warmedEndpoints,
      totalTime: `${totalTime}ms`,
      results,
      cacheStats: {
        size: cache['cache']?.size || 0,
        hitRate: cache['hitCount'] + cache['missCount'] > 0
          ? ((cache['hitCount'] / (cache['hitCount'] + cache['missCount'])) * 100).toFixed(2) + '%'
          : '0%'
      }
    })

  } catch (error) {
    console.error('Erro no warm-up do cache:', error)
    return NextResponse.json(
      { error: 'Erro no warm-up do cache', details: error },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Status do warm-up atual
    const cacheKeys = Array.from(cache['cache']?.keys() || [])
    const mongodbKeys = cacheKeys.filter(key => key.includes('mongodb'))

    return NextResponse.json({
      cacheSize: cache['cache']?.size || 0,
      mongodbCachedItems: mongodbKeys.length,
      mongodbKeys,
      hitRate: cache['hitCount'] + cache['missCount'] > 0
        ? ((cache['hitCount'] / (cache['hitCount'] + cache['missCount'])) * 100).toFixed(2) + '%'
        : '0%',
      lastWarmup: 'N/A' // TODO: implementar timestamp do último warmup
    })

  } catch (error) {
    console.error('Erro ao obter status do warm-up:', error)
    return NextResponse.json(
      { error: 'Erro ao obter status' },
      { status: 500 }
    )
  }
}