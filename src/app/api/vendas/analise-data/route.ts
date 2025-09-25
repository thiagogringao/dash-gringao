import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { processMysqlResult } from '@/lib/serialization'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dataInicial = searchParams.get('dataInicial')
    const dataFinal = searchParams.get('dataFinal')

    if (!dataInicial || !dataFinal) {
      return NextResponse.json(
        { error: 'Parâmetros dataInicial e dataFinal são obrigatórios' },
        { status: 400 }
      )
    }

    console.log(`🔍 Analisando vendas de ${dataInicial} até ${dataFinal}`)

    // Query principal para análise de vendas no período
    const analiseQuery = `
      SELECT
        COUNT(DISTINCT c.BOLETA) as total_boletas,
        SUM(c.QUANTIDADE) as total_quantidade_produtos,
        SUM(c.VALOR_SUBT - COALESCE(c.VALOR_DESCONTO, 0)) as total_vendido_reais,
        SUM(COALESCE(c.VALOR_DESCONTO, 0)) as total_desconto,
        COUNT(DISTINCT c.CODIGO_PRODUTO) as produtos_diferentes,
        AVG(c.VALOR_SUBT - COALESCE(c.VALOR_DESCONTO, 0)) as ticket_medio
      FROM caixas_venda c
      WHERE DATE(c.DATA) BETWEEN '${dataInicial}' AND '${dataFinal}'
    `

    // Query para produto mais vendido
    const produtoMaisVendidoQuery = `
      SELECT
        c.CODIGO_PRODUTO,
        c.DESCRICAO,
        SUM(c.QUANTIDADE) as quantidade_vendida,
        SUM(c.VALOR_SUBT - COALESCE(c.VALOR_DESCONTO, 0)) as valor_total_vendido,
        COUNT(DISTINCT c.BOLETA) as boletas_com_produto
      FROM caixas_venda c
      WHERE DATE(c.DATA) BETWEEN '${dataInicial}' AND '${dataFinal}'
        AND c.CODIGO_PRODUTO IS NOT NULL
      GROUP BY c.CODIGO_PRODUTO, c.DESCRICAO
      ORDER BY quantidade_vendida DESC
      LIMIT 1
    `

    // Query para vendas por data (detalhamento diário)
    const vendasPorDataQuery = `
      SELECT
        DATE(c.DATA) as data_venda,
        COUNT(DISTINCT c.BOLETA) as boletas_do_dia,
        SUM(c.QUANTIDADE) as quantidade_produtos_dia,
        SUM(c.VALOR_SUBT - COALESCE(c.VALOR_DESCONTO, 0)) as total_vendido_dia,
        SUM(COALESCE(c.VALOR_DESCONTO, 0)) as total_desconto_dia,
        COUNT(DISTINCT c.CODIGO_PRODUTO) as produtos_diferentes_dia
      FROM caixas_venda c
      WHERE DATE(c.DATA) BETWEEN '${dataInicial}' AND '${dataFinal}'
      GROUP BY DATE(c.DATA)
      ORDER BY DATE(c.DATA)
    `

    // Query para top 10 produtos mais vendidos
    const top10ProdutosQuery = `
      SELECT
        c.CODIGO_PRODUTO,
        c.DESCRICAO,
        SUM(c.QUANTIDADE) as quantidade_vendida,
        SUM(c.VALOR_SUBT - COALESCE(c.VALOR_DESCONTO, 0)) as valor_total_vendido,
        COUNT(DISTINCT c.BOLETA) as boletas_com_produto,
        ROUND(AVG(c.VALOR_UNITARIO), 2) as preco_medio
      FROM caixas_venda c
      WHERE DATE(c.DATA) BETWEEN '${dataInicial}' AND '${dataFinal}'
        AND c.CODIGO_PRODUTO IS NOT NULL
      GROUP BY c.CODIGO_PRODUTO, c.DESCRICAO
      ORDER BY quantidade_vendida DESC
      LIMIT 10
    `

    console.log('🔍 Executando queries de análise:', {
      analiseQuery,
      produtoMaisVendidoQuery,
      vendasPorDataQuery,
      top10ProdutosQuery
    })

    // Executar todas as consultas em paralelo
    const [
      analiseResult,
      produtoMaisVendidoResult,
      vendasPorDataResult,
      top10ProdutosResult
    ] = await Promise.all([
      prisma.$queryRawUnsafe(analiseQuery) as Promise<Array<any>>,
      prisma.$queryRawUnsafe(produtoMaisVendidoQuery) as Promise<Array<any>>,
      prisma.$queryRawUnsafe(vendasPorDataQuery) as Promise<Array<any>>,
      prisma.$queryRawUnsafe(top10ProdutosQuery) as Promise<Array<any>>
    ])

    // Processar resultados para converter BigInt
    const analise = processMysqlResult(analiseResult)
    const produtoMaisVendido = processMysqlResult(produtoMaisVendidoResult)
    const vendasPorData = processMysqlResult(vendasPorDataResult)
    const top10Produtos = processMysqlResult(top10ProdutosResult)

    // Extrair dados da análise geral
    const dadosGerais = analise[0] || {}
    const produtoDestaque = produtoMaisVendido[0] || null

    // Formatear resultado final
    const resultado = {
      periodo: {
        dataInicial,
        dataFinal,
        totalDias: vendasPorData.length
      },
      metricas: {
        totalVendidoReais: Number(String(dadosGerais.total_vendido_reais || 0)),
        totalBoletas: Number(String(dadosGerais.total_boletas || 0)),
        totalQuantidadeProdutos: Number(String(dadosGerais.total_quantidade_produtos || 0)),
        totalDesconto: Number(String(dadosGerais.total_desconto || 0)),
        produtosDiferentes: Number(String(dadosGerais.produtos_diferentes || 0)),
        ticketMedio: Number(String(dadosGerais.ticket_medio || 0))
      },
      produtoMaisVendido: produtoDestaque ? {
        codigoProduto: String(produtoDestaque.CODIGO_PRODUTO),
        descricao: produtoDestaque.DESCRICAO,
        quantidadeVendida: Number(String(produtoDestaque.quantidade_vendida || 0)),
        valorTotalVendido: Number(String(produtoDestaque.valor_total_vendido || 0)),
        boletasComProduto: Number(String(produtoDestaque.boletas_com_produto || 0))
      } : null,
      vendasPorData: vendasPorData.map((dia: any) => ({
        data: dia.data_venda,
        boletas: Number(String(dia.boletas_do_dia || 0)),
        quantidadeProdutos: Number(String(dia.quantidade_produtos_dia || 0)),
        totalVendido: Number(String(dia.total_vendido_dia || 0)),
        totalDesconto: Number(String(dia.total_desconto_dia || 0)),
        produtosDiferentes: Number(String(dia.produtos_diferentes_dia || 0))
      })),
      top10Produtos: top10Produtos.map((produto: any) => ({
        codigoProduto: String(produto.CODIGO_PRODUTO),
        descricao: produto.DESCRICAO,
        quantidadeVendida: Number(String(produto.quantidade_vendida || 0)),
        valorTotalVendido: Number(String(produto.valor_total_vendido || 0)),
        boletasComProduto: Number(String(produto.boletas_com_produto || 0)),
        precoMedio: Number(String(produto.preco_medio || 0))
      }))
    }

    console.log(`✅ Análise concluída - ${resultado.metricas.totalBoletas} boletas, R$ ${resultado.metricas.totalVendidoReais.toFixed(2)}`)

    return NextResponse.json({
      success: true,
      ...resultado,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('❌ Erro ao analisar vendas por data:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}