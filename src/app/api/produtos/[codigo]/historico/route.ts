import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { connectMongoDB } from '@/lib/mongodb'

// API para histórico de vendas de 12 meses de um produto específico (atualizada)
export async function GET(req: Request, { params }: { params: Promise<{ codigo: string }> }) {
  try {
    const { codigo } = await params

    if (!codigo) {
      return NextResponse.json(
        { error: 'Código do produto é obrigatório' },
        { status: 400 }
      )
    }

    // Normalizar código do produto para 6 dígitos (remover zeros à esquerda)
    const codigoNormalizado = codigo.replace(/^0+/, '').padStart(6, '0')
    console.log(`🔍 Código original: ${codigo} → normalizado: ${codigoNormalizado}`)

    // Verificar cache primeiro
    const cacheKey = `produto-historico-${codigo}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    // Tentar buscar dados do MongoDB primeiro (mais rápido)
    let historicoVendas: any[] = []
    let dataSource = 'MySQL'

    try {
      const db = await connectMongoDB()
      const vendas = db.collection('vendas')

      // Data de 12 meses atrás
      const dataLimite = new Date()
      dataLimite.setFullYear(dataLimite.getFullYear() - 1)

      const vendasMongoDB = await vendas.aggregate([
        {
          $match: {
            codigoProduto: codigoNormalizado,
            data: { $gte: dataLimite }
          }
        },
        {
          $group: {
            _id: {
              ano: { $year: '$data' },
              mes: { $month: '$data' }
            },
            total_vendas: { $sum: 1 },
            quantidade_total: { $sum: '$quantidade' },
            faturamento_total: { $sum: '$valorFinal' },
            preco_medio: { $avg: '$valorUnitario' },
            primeira_venda_mes: { $min: '$data' },
            ultima_venda_mes: { $max: '$data' }
          }
        },
        {
          $sort: { '_id.ano': -1, '_id.mes': -1 }
        },
        {
          $project: {
            ano: '$_id.ano',
            mes: '$_id.mes',
            total_vendas: 1,
            quantidade_total: 1,
            faturamento_total: 1,
            preco_medio: 1,
            primeira_venda_mes: 1,
            ultima_venda_mes: 1
          }
        }
      ]).toArray()

      if (vendasMongoDB.length > 0) {
        historicoVendas = vendasMongoDB
        dataSource = 'MongoDB'
        console.log(`✅ Histórico encontrado no MongoDB: ${vendasMongoDB.length} registros`)
      }
    } catch (mongoError) {
      console.warn('⚠️ MongoDB indisponível, usando MySQL como fallback:', mongoError)
    }

    // Se não encontrou dados no MongoDB, usar MySQL otimizado
    if (historicoVendas.length === 0) {
      console.log('🔄 Buscando dados do MySQL (otimizado)...')

      // Query otimizada compatível com only_full_group_by
      const mysqlResult = await prisma.$queryRaw`
      SELECT
        YEAR(cv.DATA) as ano,
        MONTH(cv.DATA) as mes,
        COUNT(DISTINCT cv.BOLETA) as total_vendas,
        SUM(cv.QUANTIDADE) as quantidade_total,
        SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as faturamento_total,
        AVG(cv.VALOR_UNITARIO) as preco_medio,
        MIN(cv.DATA) as primeira_venda_mes,
        MAX(cv.DATA) as ultima_venda_mes
      FROM caixas_venda cv
      WHERE cv.CODIGO_PRODUTO = ${codigoNormalizado}
        AND cv.DATA >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        AND cv.DATA <= CURDATE()
      GROUP BY YEAR(cv.DATA), MONTH(cv.DATA)
      ORDER BY ano DESC, mes DESC
      LIMIT 12
    ` as Array<{
      ano: number
      mes: number
      total_vendas: number
      quantidade_total: number
      faturamento_total: number
      preco_medio: number
      primeira_venda_mes: Date
      ultima_venda_mes: Date
    }>

    historicoVendas = mysqlResult
    console.log(`⚡ MySQL otimizado retornou ${mysqlResult.length} registros em tempo reduzido`)
    }
    dataSource = 'MySQL'

    // Buscar apenas estatísticas gerais otimizadas
    const estatisticasGerais = await prisma.$queryRaw`
      SELECT
        COUNT(DISTINCT cv.BOLETA) as total_vendas_12m,
        SUM(cv.QUANTIDADE) as quantidade_total_12m,
        SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as faturamento_total_12m,
        AVG(cv.VALOR_UNITARIO) as preco_medio_12m,
        MIN(cv.DATA) as primeira_venda,
        MAX(cv.DATA) as ultima_venda,
        COUNT(DISTINCT DATE(cv.DATA)) as dias_com_venda
      FROM caixas_venda cv
      WHERE cv.CODIGO_PRODUTO = ${codigoNormalizado}
        AND cv.DATA >= CURDATE() - INTERVAL 12 MONTH
    ` as Array<{
      total_vendas_12m: number
      quantidade_total_12m: number
      faturamento_total_12m: number
      preco_medio_12m: number
      primeira_venda: Date
      ultima_venda: Date
      dias_com_venda: number
    }>

    // Processar dados para o frontend
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]

    // Criar array completo dos últimos 12 meses (incluindo meses sem venda)
    const ultimosDozesMeses = []
    const hoje = new Date()

    for (let i = 11; i >= 0; i--) {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1)
      const ano = data.getFullYear()
      const mes = data.getMonth() + 1
      const mesAno = `${ano}-${mes.toString().padStart(2, '0')}`

      const vendaDoMes = historicoVendas.find(v =>
        Number(v.ano) === ano && Number(v.mes) === mes
      )

      ultimosDozesMeses.push({
        ano,
        mes,
        mesNome: meses[mes - 1],
        mesAno,
        totalVendas: vendaDoMes ? Number(String(vendaDoMes.total_vendas)) : 0,
        quantidadeTotal: vendaDoMes ? Number(String(vendaDoMes.quantidade_total)) : 0,
        faturamentoTotal: vendaDoMes ? Number(String(vendaDoMes.faturamento_total)) : 0,
        precoMedio: vendaDoMes ? Number(String(vendaDoMes.preco_medio)) : 0,
        primeiraVenda: vendaDoMes?.primeira_venda || null,
        ultimaVenda: vendaDoMes?.ultima_venda || null
      })
    }

    const estatisticas = estatisticasGerais[0] || {}

    const resultado = {
      codigoProduto: codigo,
      periodo: '12 meses',
      historicoMensal: ultimosDozesMeses,
      estatisticasGerais: {
        totalVendas: Number(String(estatisticas.total_vendas_12m || 0)),
        quantidadeTotal: Number(String(estatisticas.quantidade_total_12m || 0)),
        faturamentoTotal: Number(String(estatisticas.faturamento_total_12m || 0)),
        precoMedio: Number(String(estatisticas.preco_medio_12m || 0)),
        primeiraVenda: estatisticas.primeira_venda
          ? new Date(estatisticas.primeira_venda).toLocaleDateString('pt-BR')
          : null,
        ultimaVenda: estatisticas.ultima_venda
          ? new Date(estatisticas.ultima_venda).toLocaleDateString('pt-BR')
          : null,
        diasComVenda: Number(String(estatisticas.dias_com_venda || 0))
      },
      dataSource,
      performance: dataSource === 'MongoDB' ? 'Ultra-rápido' : 'Normal',
      geradoEm: new Date().toISOString()
    }

    // Armazenar no cache por 30 minutos (mais tempo para MongoDB)
    const cacheTime = dataSource === 'MongoDB' ? 60 : 30
    cache.set(cacheKey, resultado, cacheTime)

    return NextResponse.json({
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar histórico de vendas:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}