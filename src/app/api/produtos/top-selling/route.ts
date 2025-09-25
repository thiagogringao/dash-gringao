import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { cache } from '@/lib/cache'
import { connectMongoDB } from '@/lib/mongodb'
import { createSafeJsonResponse, processMysqlResult } from '@/lib/serialization'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const period = searchParams.get('period') || '12' // meses

    // Verificar cache primeiro
    const cacheKey = `produtos-top-selling-${limit}-${period}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return createSafeJsonResponse({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log(`🏆 Buscando top ${limit} produtos mais vendidos nos últimos ${period} meses`)

    let produtosVendidos: any[] = []
    let dataSource = 'MySQL'

    // Tentar MongoDB primeiro
    try {
      const db = await connectMongoDB()
      const vendas = db.collection('vendas')

      const dataLimite = new Date()
      dataLimite.setMonth(dataLimite.getMonth() - parseInt(period))

      const topProdutosMongo = await vendas.aggregate([
        {
          $match: {
            data: { $gte: dataLimite }
          }
        },
        {
          $group: {
            _id: '$codigoProduto',
            total_vendido: { $sum: '$valorFinal' },
            qtd_vendas: { $sum: 1 },
            quantidade_total: { $sum: '$quantidade' },
            primeira_venda: { $min: '$data' },
            ultima_venda: { $max: '$data' },
            valor_medio_venda: { $avg: '$valorFinal' }
          }
        },
        {
          $sort: { total_vendido: -1 }
        },
        {
          $limit: limit
        }
      ]).toArray()

      if (topProdutosMongo.length > 0) {
        produtosVendidos = topProdutosMongo.map(item => ({
          codigo_produto: item._id,
          total_vendido_12m: item.total_vendido,
          qtd_vendas_12m: item.qtd_vendas,
          quantidade_total: item.quantidade_total,
          primeira_venda: item.primeira_venda,
          ultima_venda: item.ultima_venda,
          valor_medio_venda: item.valor_medio_venda
        }))
        dataSource = 'MongoDB'
        console.log(`✅ Top produtos encontrados no MongoDB: ${produtosVendidos.length}`)
      }
    } catch (mongoError) {
      console.warn('⚠️ MongoDB indisponível, usando MySQL:', mongoError)
    }

    // Fallback para MySQL se necessário
    if (produtosVendidos.length === 0) {
      const mysqlResult = await prisma.$queryRaw`
        SELECT
          cv.CODIGO_PRODUTO as codigo_produto,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total_vendido_12m,
          COUNT(DISTINCT cv.BOLETA) as qtd_vendas_12m,
          SUM(cv.QUANTIDADE) as quantidade_total,
          MIN(cv.DATA) as primeira_venda,
          MAX(cv.DATA) as ultima_venda,
          AVG(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as valor_medio_venda
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE cv.DATA >= CURDATE() - INTERVAL ${parseInt(period)} MONTH
          AND cv.CODIGO_PRODUTO IS NOT NULL
          AND cv.CODIGO_PRODUTO != ''
          AND (
            p.DESCRICAO LIKE '%anel%' OR
            p.DESCRICAO LIKE '%colar%' OR
            p.DESCRICAO LIKE '%brinco%' OR
            p.DESCRICAO LIKE '%pulseira%' OR
            p.DESCRICAO LIKE '%corrente%' OR
            p.DESCRICAO LIKE '%ouro%' OR
            p.DESCRICAO LIKE '%prata%' OR
            p.DESCRICAO LIKE '%joia%' OR
            p.DESCRICAO LIKE '%aliança%' OR
            p.DESCRICAO LIKE '%pingente%' OR
            p.DESCRICAO LIKE '%bracelete%' OR
            p.DESCRICAO LIKE '%tornozeleira%'
          )
        GROUP BY cv.CODIGO_PRODUTO
        ORDER BY total_vendido_12m DESC
        LIMIT ${limit}
      ` as Array<{
        codigo_produto: string
        total_vendido_12m: number
        qtd_vendas_12m: number
        quantidade_total: number
        primeira_venda: Date
        ultima_venda: Date
        valor_medio_venda: number
      }>

      produtosVendidos = processMysqlResult(mysqlResult)
      console.log(`⚡ Top produtos do MySQL: ${produtosVendidos.length}`)
    }

    if (produtosVendidos.length === 0) {
      return createSafeJsonResponse({
        produtos: [],
        total: 0,
        period: `${period} meses`,
        message: 'Nenhum produto com vendas encontrado no período',
        data_source: dataSource
      })
    }

    // Buscar dados reais dos produtos da vw_dprodutos
    const codigosProdutos = produtosVendidos.map(v => v.codigo_produto).filter(Boolean)

    if (codigosProdutos.length === 0) {
      return createSafeJsonResponse({
        produtos: [],
        total: 0,
        period: `${period} meses`,
        message: 'Nenhum produto com vendas encontrado no período',
        data_source: dataSource
      })
    }

    console.log(`🔍 Buscando dados reais de ${codigosProdutos.length} produtos...`)

    // Consultar dados reais dos produtos
    const whereClause = codigosProdutos.map(codigo => `'${codigo}'`).join(',')

    const produtosReaisRaw = await prisma.$queryRawUnsafe(`
      SELECT
        p.CODIGO_INTERNO,
        p.DESCRICAO,
        p.VALOR_VAREJO,
        p.VALOR_ATACADO,
        p.VALOR_REVENDA,
        p.CUSTO,
        p.SALDO_ATUAL,
        p.ESTOQUE_MINIMO,
        p.FORNECEDOR,
        p.categoria_nome,
        p.img
      FROM vw_dprodutos p
      WHERE p.CODIGO_INTERNO IN (${whereClause})
    `) as Array<{
      CODIGO_INTERNO: string
      DESCRICAO: string
      VALOR_VAREJO: number
      VALOR_ATACADO: number
      VALOR_REVENDA: number
      CUSTO: number
      SALDO_ATUAL: number
      ESTOQUE_MINIMO: number
      FORNECEDOR: string
      categoria_nome: string
      img?: string
    }>

    const produtosReais = processMysqlResult(produtosReaisRaw)
    console.log(`✅ Encontrados dados reais de ${produtosReais.length} produtos`)

    // Combinar dados de vendas com dados reais dos produtos
    const produtosCombinados = produtosVendidos.map(venda => {
      const produtoReal = produtosReais.find(p =>
        String(p.CODIGO_INTERNO) === String(venda.codigo_produto)
      )

      return {
        CODIGO_PRODUTO: venda.codigo_produto,
        DESCRICAO: produtoReal?.DESCRICAO || `Produto ${venda.codigo_produto}`,
        DESCRICAO_COMPLETA: produtoReal?.DESCRICAO || `Produto ${venda.codigo_produto}`,
        CATEGORIA: produtoReal?.categoria_nome || 'SEM CATEGORIA',
        FORNECEDOR: produtoReal?.FORNECEDOR || 'NÃO INFORMADO',
        PRECO_VENDA: Number(String(produtoReal?.VALOR_VAREJO || 0)),
        PRECO_CUSTO: Number(String(produtoReal?.CUSTO || 0)),
        ESTOQUE_ATUAL: Number(String(produtoReal?.SALDO_ATUAL || 0)),
        UNIDADE: 'UN',
        NCM: '',
        ATIVO: produtoReal ? (Number(produtoReal.SALDO_ATUAL || 0) > 0 ? '1' : '0') : '0',
        IMG: produtoReal?.img || null,
        // Dados de vendas reais
        total_vendido_12m: Number(String(venda.total_vendido_12m || 0)),
        qtd_vendas_12m: Number(String(venda.qtd_vendas_12m || 0)),
        quantidade_total: Number(String(venda.quantidade_total || 0)),
        primeira_venda: venda.primeira_venda,
        ultima_venda: venda.ultima_venda,
        valor_medio_venda: Number(String(venda.valor_medio_venda || 0))
      }
    })

    // Calcular estatísticas adicionais
    const totalVendidoGeral = produtosCombinados.reduce((acc, produto) => acc + produto.total_vendido_12m, 0)
    const totalVendasGeral = produtosCombinados.reduce((acc, produto) => acc + produto.qtd_vendas_12m, 0)

    const resultado = {
      produtos: produtosCombinados,
      total: produtosCombinados.length,
      period: `${period} meses`,
      estatisticas: {
        total_vendido_periodo: totalVendidoGeral,
        total_vendas_periodo: totalVendasGeral,
        ticket_medio_geral: totalVendasGeral > 0 ? totalVendidoGeral / totalVendasGeral : 0,
        produto_mais_vendido: produtosCombinados[0]?.CODIGO_PRODUTO || null,
        maior_faturamento: produtosCombinados[0]?.total_vendido_12m || 0
      },
      data_source: dataSource,
      gerado_em: new Date().toISOString()
    }

    // Cache por 30 minutos
    cache.set(cacheKey, resultado, 30)

    console.log(`✅ Top ${produtosCombinados.length} produtos mais vendidos processados`)

    return createSafeJsonResponse({
      success: true,
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Erro ao buscar produtos mais vendidos:', error)
    return NextResponse.json(
      {
        error: 'Erro interno ao buscar produtos mais vendidos',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}