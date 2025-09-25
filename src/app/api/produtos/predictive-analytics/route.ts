import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { connectMongoDB } from '@/lib/mongodb'
import { createSafeJsonResponse } from '@/lib/serialization'
import {
  EnhancedLinearRegression,
  DemandForecaster,
  SeasonalityDetector,
  TrendAnalyzer,
  RecommendationEngine,
  DataPoint
} from '@/lib/ml-algorithms'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const codigoProduto = searchParams.get('codigo')
    const daysAhead = parseInt(searchParams.get('daysAhead') || '7')
    const analysisType = searchParams.get('type') || 'full' // full, forecast, trends, seasonality, recommendations

    if (!codigoProduto) {
      return NextResponse.json(
        { error: 'Código do produto é obrigatório' },
        { status: 400 }
      )
    }

    // Normalizar código do produto
    const codigoNormalizado = codigoProduto.replace(/^0+/, '').padStart(6, '0')

    // Verificar cache primeiro
    const cacheKey = `produto-analytics-${codigoNormalizado}-${analysisType}-${daysAhead}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return createSafeJsonResponse({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log(`🤖 Iniciando análise preditiva para produto ${codigoNormalizado}`)

    // Verificar se o produto é uma joia antes de continuar
    const produtoInfo = await prisma.$queryRaw`
      SELECT p.CODIGO_INTERNO, p.DESCRICAO
      FROM produtos p
      WHERE p.CODIGO_INTERNO = ${codigoNormalizado}
        AND (
          p.DESCRICAO LIKE '%anel%' OR
          p.DESCRICAO LIKE '%colar%' OR
          p.DESCRICAO LIKE '%brinco%' OR
          p.DESCRICAO LIKE '%pulseira%' OR
          p.DESCRICAO LIKE '%corrente%' OR
          p.DESCRICAO LIKE '%cordao%' OR
          p.DESCRICAO LIKE '%ouro%' OR
          p.DESCRICAO LIKE '%prata%' OR
          p.DESCRICAO LIKE '%joia%' OR
          p.DESCRICAO LIKE '%aliança%' OR
          p.DESCRICAO LIKE '%pingente%' OR
          p.DESCRICAO LIKE '%bracelete%' OR
          p.DESCRICAO LIKE '%tornozeleira%'
        )
    ` as Array<{CODIGO_INTERNO: string, DESCRICAO: string}>

    if (produtoInfo.length === 0) {
      return NextResponse.json(
        { error: 'Produto não encontrado ou não é uma joia' },
        { status: 404 }
      )
    }

    // Buscar dados históricos dos últimos 12 meses apenas para joias
    const dataLimite = new Date()
    dataLimite.setFullYear(dataLimite.getFullYear() - 1)

    let dadosHistoricos: DataPoint[] = []
    let dataSource = 'MySQL'

    try {
      // Tentar MongoDB primeiro (com filtro de joias)
      const db = await connectMongoDB()
      const vendas = db.collection('vendas')

      const vendasMongoDB = await vendas.aggregate([
        {
          $match: {
            codigoProduto: codigoNormalizado,
            data: { $gte: dataLimite },
            categoria: 'Joias' // Assumindo que MongoDB tem categoria
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$data" }
            },
            vendas_dia: { $sum: 1 },
            quantidade_dia: { $sum: '$quantidade' },
            faturamento_dia: { $sum: '$valorFinal' }
          }
        },
        {
          $sort: { '_id': 1 }
        }
      ]).toArray()

      if (vendasMongoDB.length > 0) {
        // Converter para DataPoint[]
        dadosHistoricos = vendasMongoDB.map((item, index) => ({
          x: index + 1, // Usar índice sequencial
          y: item.faturamento_dia || 0
        }))
        dataSource = 'MongoDB'
        console.log(`✅ Dados históricos do MongoDB: ${dadosHistoricos.length} pontos`)
      }
    } catch (mongoError) {
      console.warn('⚠️ MongoDB indisponível, usando MySQL:', mongoError)
    }

    // Fallback para MySQL se necessário (com filtro de joias)
    if (dadosHistoricos.length === 0) {
      const mysqlResult = await prisma.$queryRaw`
        SELECT
          DATE(cv.DATA) as data_venda,
          COUNT(DISTINCT cv.BOLETA) as vendas_dia,
          SUM(cv.QUANTIDADE) as quantidade_dia,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as faturamento_dia
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE cv.CODIGO_PRODUTO = ${codigoNormalizado}
          AND cv.DATA >= CURDATE() - INTERVAL 12 MONTH
          AND (
            p.DESCRICAO LIKE '%anel%' OR
            p.DESCRICAO LIKE '%colar%' OR
            p.DESCRICAO LIKE '%brinco%' OR
            p.DESCRICAO LIKE '%pulseira%' OR
            p.DESCRICAO LIKE '%corrente%' OR
            p.DESCRICAO LIKE '%cordao%' OR
            p.DESCRICAO LIKE '%ouro%' OR
            p.DESCRICAO LIKE '%prata%' OR
            p.DESCRICAO LIKE '%joia%' OR
            p.DESCRICAO LIKE '%aliança%' OR
            p.DESCRICAO LIKE '%pingente%' OR
            p.DESCRICAO LIKE '%bracelete%' OR
            p.DESCRICAO LIKE '%tornozeleira%'
          )
        GROUP BY DATE(cv.DATA)
        ORDER BY DATE(cv.DATA)
      ` as Array<{
        data_venda: Date
        vendas_dia: number
        quantidade_dia: number
        faturamento_dia: number
      }>

      dadosHistoricos = mysqlResult.map((item, index) => ({
        x: index + 1,
        y: Number(String(item.faturamento_dia || 0))
      }))
      console.log(`⚡ Dados históricos do MySQL: ${dadosHistoricos.length} pontos`)
    }

    if (dadosHistoricos.length < 5) {
      return createSafeJsonResponse({
        error: 'Dados históricos insuficientes para análise preditiva',
        minimum_required: 5,
        found: dadosHistoricos.length,
        codigo_produto: codigoProduto
      })
    }

    // Executar análises baseadas no tipo solicitado
    const resultado: any = {
      codigoProduto,
      periodo_analise: '12 meses',
      total_pontos_dados: dadosHistoricos.length,
      data_source: dataSource
    }

    if (analysisType === 'full' || analysisType === 'forecast') {
      console.log('📈 Executando previsão de demanda...')
      const previsao = DemandForecaster.forecast(dadosHistoricos, daysAhead)
      resultado.previsao_demanda = previsao
    }

    if (analysisType === 'full' || analysisType === 'trends') {
      console.log('📊 Executando análise de tendências...')
      const tendencias = TrendAnalyzer.analyze(dadosHistoricos)
      resultado.analise_tendencias = tendencias
    }

    if (analysisType === 'full' || analysisType === 'seasonality') {
      console.log('🔄 Executando análise de sazonalidade...')
      const sazonalidade = SeasonalityDetector.analyze(dadosHistoricos, 7) // Padrão semanal
      resultado.analise_sazonalidade = sazonalidade
    }

    if (analysisType === 'full' || analysisType === 'recommendations') {
      console.log('🎯 Executando sistema de recomendações...')

      // Buscar dados de outros produtos para comparação
      const outrosProdutos = new Map<string, DataPoint[]>()

      try {
        if (dataSource === 'MongoDB') {
          const db = await connectMongoDB()
          const vendas = db.collection('vendas')

          // Buscar os 20 produtos mais vendidos para comparação
          const produtosPopulares = await vendas.aggregate([
            {
              $match: {
                data: { $gte: dataLimite }
              }
            },
            {
              $group: {
                _id: '$codigoProduto',
                total_vendas: { $sum: '$valorFinal' }
              }
            },
            {
              $sort: { total_vendas: -1 }
            },
            {
              $limit: 20
            }
          ]).toArray()

          // Para cada produto popular, buscar dados históricos
          for (const produto of produtosPopulares) {
            if (produto._id !== codigoNormalizado) {
              const vendasProduto = await vendas.aggregate([
                {
                  $match: {
                    codigoProduto: produto._id,
                    data: { $gte: dataLimite }
                  }
                },
                {
                  $group: {
                    _id: {
                      $dateToString: { format: "%Y-%m-%d", date: "$data" }
                    },
                    faturamento_dia: { $sum: '$valorFinal' }
                  }
                },
                {
                  $sort: { '_id': 1 }
                }
              ]).toArray()

              const dadosProduto = vendasProduto.map((item, index) => ({
                x: index + 1,
                y: item.faturamento_dia || 0
              }))

              if (dadosProduto.length >= 5) {
                outrosProdutos.set(produto._id, dadosProduto)
              }
            }
          }
        }

        const recomendacoes = RecommendationEngine.generateRecommendations(
          codigoNormalizado,
          outrosProdutos,
          5
        )
        resultado.recomendacoes_produtos = recomendacoes
      } catch (error) {
        console.warn('⚠️ Erro ao gerar recomendações:', error)
        resultado.recomendacoes_produtos = []
      }
    }

    // Adicionar métricas de confiabilidade geral
    if (analysisType === 'full') {
      const regression = new EnhancedLinearRegression()
      regression.fit(dadosHistoricos)

      resultado.metricas_confiabilidade = {
        r_squared: regression.getAccuracy(),
        slope: regression.getSlope(),
        qualidade_dados: dadosHistoricos.length >= 30 ? 'excelente' :
                        dadosHistoricos.length >= 15 ? 'boa' : 'limitada',
        periodo_dados: `${dadosHistoricos.length} dias de histórico`,
        recomendacao_uso: regression.getAccuracy() > 0.7 ?
          'Alta confiança - use para planejamento estratégico' :
          regression.getAccuracy() > 0.4 ?
          'Confiança moderada - use como referência' :
          'Baixa confiança - colete mais dados históricos'
      }
    }

    // Adicionar insights automáticos
    resultado.insights_automaticos = []

    if (resultado.previsao_demanda) {
      const avgConfidence = resultado.previsao_demanda.confidence
      if (avgConfidence > 0.8) {
        resultado.insights_automaticos.push('🎯 Previsões muito confiáveis - ideal para planejamento de estoque')
      } else if (avgConfidence < 0.4) {
        resultado.insights_automaticos.push('⚠️ Previsões com baixa confiança - monitore de perto')
      }
    }

    if (resultado.analise_tendencias) {
      const trend = resultado.analise_tendencias
      if (trend.direction === 'crescente' && trend.strength > 0.6) {
        resultado.insights_automaticos.push('📈 Forte tendência de crescimento detectada - considere aumentar estoque')
      } else if (trend.direction === 'decrescente' && trend.strength > 0.6) {
        resultado.insights_automaticos.push('📉 Tendência de queda detectada - revisar estratégia de vendas')
      }
    }

    if (resultado.analise_sazonalidade) {
      const season = resultado.analise_sazonalidade
      if (season.strength > 0.5) {
        resultado.insights_automaticos.push(`🔄 Padrão ${season.pattern} forte identificado - planeje considerando sazonalidade`)
      }
    }

    // Cache por 1 hora (análises preditivas são computacionalmente pesadas)
    cache.set(cacheKey, resultado, 60)

    console.log(`✅ Análise preditiva concluída para produto ${codigoProduto}`)

    return createSafeJsonResponse({
      success: true,
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString(),
      tempo_processamento: 'Análise ML completa'
    })

  } catch (error) {
    console.error('❌ Erro na análise preditiva:', error)
    return NextResponse.json(
      {
        error: 'Erro interno na análise preditiva',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}