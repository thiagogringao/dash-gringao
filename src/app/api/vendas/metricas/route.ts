import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dataFiltro = searchParams.get('data') || new Date().toISOString().split('T')[0]
    
    // Converter data para formato MySQL
    const hoje = new Date(dataFiltro)
    const ontem = new Date(hoje)
    ontem.setDate(ontem.getDate() - 1)
    
    const mesPassado = new Date(hoje)
    mesPassado.setMonth(mesPassado.getMonth() - 1)
    
    const anoPassado = new Date(hoje)
    anoPassado.setFullYear(anoPassado.getFullYear() - 1)

    // Queries em paralelo para melhor performance
    const [
      vendasHoje,
      vendasOntem, 
      vendasMesPassado,
      vendasAnoPassado
    ] = await Promise.all([
      // Vendas de hoje (apenas joias)
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT cv.BOLETA) as quantidade_vendas,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total_vendas,
          AVG(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as ticket_medio,
          SUM(cv.VALOR_CUSTO_SUBT) as total_custo,
          SUM(cv.VALOR_DESCONTO) as total_descontos
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE DATE(cv.DATA) = ${dataFiltro}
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
      `,
      
      // Vendas de ontem (apenas joias)
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT cv.BOLETA) as quantidade_vendas,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE DATE(cv.DATA) = ${ontem.toISOString().split('T')[0]}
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
      `,
      
      // Vendas do mês passado (mesmo dia) (apenas joias)
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT cv.BOLETA) as quantidade_vendas,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE DATE(cv.DATA) = ${mesPassado.toISOString().split('T')[0]}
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
      `,
      
      // Vendas do ano passado (mesmo dia) (apenas joias)
      prisma.$queryRaw`
        SELECT 
          COUNT(DISTINCT cv.BOLETA) as quantidade_vendas,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total_vendas
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE DATE(cv.DATA) = ${anoPassado.toISOString().split('T')[0]}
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
      `
    ])

    // Processar resultados
    const hojeData = (vendasHoje as any[])[0] as any
    const ontemData = (vendasOntem as any[])[0] as any
    const mesPassadoData = (vendasMesPassado as any[])[0] as any
    const anoPassadoData = (vendasAnoPassado as any[])[0] as any

    const totalVendas = Number(hojeData.total_vendas || 0)
    const totalCusto = Number(hojeData.total_custo || 0)
    const totalDescontos = Number(hojeData.total_descontos || 0)
    const quantidadeVendas = Number(hojeData.quantidade_vendas || 0)
    const ticketMedio = Number(hojeData.ticket_medio || 0)
    
    const vendasOntemTotal = Number(ontemData.total_vendas || 0)
    const vendasMesPassadoTotal = Number(mesPassadoData.total_vendas || 0)
    const vendasAnoPassadoTotal = Number(anoPassadoData.total_vendas || 0)

    // Calcular métricas
    const margemLucro = totalVendas > 0 ? ((totalVendas - totalCusto) / totalVendas) * 100 : 0
    const crescimentoDiario = vendasOntemTotal > 0 ? ((totalVendas - vendasOntemTotal) / vendasOntemTotal) * 100 : 0
    const crescimentoMensal = vendasMesPassadoTotal > 0 ? ((totalVendas - vendasMesPassadoTotal) / vendasMesPassadoTotal) * 100 : 0
    const crescimentoAnual = vendasAnoPassadoTotal > 0 ? ((totalVendas - vendasAnoPassadoTotal) / vendasAnoPassadoTotal) * 100 : 0

    const metricas = {
      totalVendas,
      ticketMedio,
      quantidadeVendas,
      margemLucro,
      crescimentoDiario,
      crescimentoMensal,
      totalDescontos,
      comparativoAnoAnterior: {
        mesmodia: vendasAnoPassadoTotal,
        crescimento: crescimentoAnual
      }
    }

    return NextResponse.json(metricas)

  } catch (error) {
    console.error('Erro ao buscar métricas de vendas:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}