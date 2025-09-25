import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { withRateLimit } from '@/lib/rate-limiter'

export const GET = withRateLimit({
  endpoint: 'dashboard',
  custom: {
    windowMs: 60 * 1000,  // 1 minuto
    maxRequests: 30       // 30 requests por minuto
  }
})(async function(req: Request) {
  try {
    // Verificar cache primeiro
    const cacheKey = 'dashboard-metricas'
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    // Query otimizada única que busca todos os dados necessários
    const metricas = await prisma.$queryRaw`
      SELECT
        -- Contadores básicos
        (SELECT COUNT(*) FROM clientes) as totalClientes,
        (SELECT COUNT(*) FROM clientes WHERE YEAR(DATA_CAD) = YEAR(CURDATE()) AND MONTH(DATA_CAD) = MONTH(CURDATE())) as clientesNovos,
        (SELECT COUNT(*) FROM vw_dprodutos WHERE COALESCE(VALOR_VAREJO, 0) < 10) as produtosEstoqueBaixo,

        -- Faturamentos com uma única passada na tabela principal
        (SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) FROM caixas_venda WHERE YEAR(DATA) = YEAR(CURDATE())) as faturamentoTotal,
        (SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) FROM caixas_venda WHERE YEAR(DATA) = YEAR(CURDATE()) AND MONTH(DATA) = MONTH(CURDATE())) as faturamentoMensal,
        (SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) FROM caixas_venda WHERE DATE(DATA) = CURDATE()) as vendaHoje,

        -- Faturamento mês anterior para crescimento
        (SELECT SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) FROM caixas_venda WHERE YEAR(DATA) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND MONTH(DATA) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))) as faturamentoMesAnterior,

        -- Ticket médio
        (SELECT AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) FROM caixas_venda WHERE YEAR(DATA) = YEAR(CURDATE()) AND MONTH(DATA) = MONTH(CURDATE())) as ticketMedio,

        -- Data da última compra
        (SELECT MAX(DATA) FROM caixas_venda) as ultimaCompra
    ` as Array<{
      totalClientes: number
      clientesNovos: number
      produtosEstoqueBaixo: number
      faturamentoTotal: number
      faturamentoMensal: number
      vendaHoje: number
      faturamentoMesAnterior: number
      ticketMedio: number
      ultimaCompra: Date
    }>

    const dados = metricas[0] || {}

    // Buscar top 5 produtos (query separada e otimizada)
    const top5Produtos = await prisma.$queryRaw`
      SELECT
        cv.CODIGO_PRODUTO as codigo,
        COALESCE(cv.DESCRICAO, 'Produto sem nome') as produto,
        SUM(cv.QUANTIDADE) as quantidadeVendida,
        SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as totalVendas
      FROM caixas_venda cv
      WHERE YEAR(cv.DATA) = YEAR(CURDATE()) AND MONTH(cv.DATA) = MONTH(CURDATE())
        AND cv.CODIGO_PRODUTO IS NOT NULL
      GROUP BY cv.CODIGO_PRODUTO, cv.DESCRICAO
      ORDER BY totalVendas DESC
      LIMIT 5
    ` as Array<{
      codigo: string
      produto: string
      quantidadeVendida: number
      totalVendas: number
    }>

    // Buscar evolução dos últimos 6 meses (query otimizada)
    const evolucaoVendas = await prisma.$queryRaw`
      SELECT
        YEAR(DATA) as ano,
        MONTH(DATA) as mes,
        SUM(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as total
      FROM caixas_venda
      WHERE DATA >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY YEAR(DATA), MONTH(DATA)
      ORDER BY ano DESC, mes DESC
      LIMIT 6
    ` as Array<{
      ano: number
      mes: number
      total: number
    }>

    // Processar dados
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]

    const evolucaoProcessada = evolucaoVendas.map(item => {
      const mesNum = Number(item.mes)
      return {
        mes: mesNum,
        ano: Number(item.ano),
        mesNome: meses[mesNum - 1] || 'Mês inválido',
        total: Number(item.total || 0)
      }
    }).reverse()

    const top5Processado = top5Produtos.map(item => ({
      codigo: String(item.codigo || ''),
      produto: String(item.produto || 'Produto sem nome'),
      quantidadeVendida: Number(item.quantidadeVendida || 0),
      totalVendas: Number(item.totalVendas || 0),
      imagem: null
    }))

    // Calcular crescimento mensal
    const faturamentoAtual = Number(dados.faturamentoMensal || 0)
    const faturamentoAnterior = Number(dados.faturamentoMesAnterior || 0)
    const crescimentoMensal = faturamentoAnterior > 0
      ? ((faturamentoAtual - faturamentoAnterior) / faturamentoAnterior) * 100
      : 0

    const resultado = {
      totalClientes: Number(dados.totalClientes || 0),
      faturamentoTotal: Number(dados.faturamentoTotal || 0),
      faturamentoMensal: Number(dados.faturamentoMensal || 0),
      ticketMedio: Number(dados.ticketMedio || 0),
      produtosEstoqueBaixo: Number(dados.produtosEstoqueBaixo || 0),
      vendaHoje: Number(dados.vendaHoje || 0),
      clientesNovos: Number(dados.clientesNovos || 0),
      crescimentoMensal: Number(crescimentoMensal.toFixed(2)),
      mesAtual: meses[new Date().getMonth()],
      ultimaCompra: dados.ultimaCompra
        ? new Date(dados.ultimaCompra).toLocaleDateString('pt-BR')
        : null,
      top5Produtos: top5Processado,
      evolucaoVendas: evolucaoProcessada
    }

    // Armazenar no cache por 15 minutos
    cache.set(cacheKey, resultado, 15)

    return NextResponse.json({
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar métricas otimizadas:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
})