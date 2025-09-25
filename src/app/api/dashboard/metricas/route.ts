import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Primeiro, buscar a data mais recente no banco
    const [ultimaDataResult] = await Promise.all([
      prisma.$queryRaw`SELECT MAX(DATA) as ultima_data FROM caixas_venda`
    ])
    
    const ultimaData = (ultimaDataResult as any[])[0]?.ultima_data
    if (!ultimaData) {
      throw new Error('Nenhuma venda encontrada no banco de dados')
    }

    // Executar queries básicas primeiro
    const [
      totalClientes,
      faturamentoTotal,
      faturamentoMensal,
      crescimentoMensal
    ] = await Promise.all([
      // Total de clientes cadastrados
      prisma.$queryRaw`SELECT COUNT(*) as total FROM clientes`,
      
      // Faturamento total do ano atual (apenas joias)
      prisma.$queryRaw`
        SELECT SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total 
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE YEAR(cv.DATA) = YEAR(${ultimaData})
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
      
      // Faturamento do mês atual (apenas joias)
      prisma.$queryRaw`
        SELECT SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total 
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE MONTH(cv.DATA) = MONTH(${ultimaData}) 
        AND YEAR(cv.DATA) = YEAR(${ultimaData})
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
      
      // Ticket médio (apenas joias)
      prisma.$queryRaw`
        SELECT AVG(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as ticket_medio 
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE (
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
      
      // Produtos com estoque baixo (assumindo estoque mínimo de 10)
      prisma.$queryRaw`
        SELECT COUNT(*) as total 
        FROM vw_dprodutos 
        WHERE COALESCE(VALOR_VAREJO, 0) < 10
      `,
      
      // Faturamento do mês anterior para comparação (apenas joias)
      prisma.$queryRaw`
        SELECT SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total 
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE MONTH(cv.DATA) = MONTH(DATE_SUB(${ultimaData}, INTERVAL 1 MONTH))
        AND YEAR(cv.DATA) = YEAR(DATE_SUB(${ultimaData}, INTERVAL 1 MONTH))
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

    // Executar queries adicionais com dados básicos disponíveis
    const [
      ticketMedio,
      produtosEstoqueBaixo,
      vendaHoje,
      clientesNovos,
      ultimaCompra,
      top5Produtos,
      evolucaoVendas
    ] = await Promise.all([
      // Ticket médio
      prisma.$queryRaw`
        SELECT AVG(VALOR_SUBT - COALESCE(VALOR_DESCONTO, 0)) as ticket_medio 
        FROM caixas_venda
      `,
      
      // Produtos com estoque baixo (assumindo estoque mínimo de 10)
      prisma.$queryRaw`
        SELECT COUNT(*) as total 
        FROM vw_dprodutos 
        WHERE COALESCE(VALOR_VAREJO, 0) < 10
      `,
      
      // Vendas de hoje (apenas joias)
      prisma.$queryRaw`
        SELECT SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total 
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE DATE(cv.DATA) = DATE(${ultimaData})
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
      
      // Clientes novos do mês  
      prisma.$queryRaw`
        SELECT COUNT(*) as total 
        FROM clientes 
        WHERE MONTH(DATA_CAD) = MONTH(${ultimaData}) 
        AND YEAR(DATA_CAD) = YEAR(${ultimaData})
      `,

      // Data da última compra
      prisma.$queryRaw`
        SELECT MAX(DATA) as ultima_compra
        FROM caixas_venda
      `,

      // Top 5 joias mais vendidas do mês
      prisma.$queryRaw`
        SELECT 
          cv.CODIGO_PRODUTO as codigo,
          COALESCE(cv.DESCRICAO, 'Joia sem nome') as produto,
          SUM(cv.QUANTIDADE) as quantidadeVendida,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as totalVendas
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE MONTH(cv.DATA) = MONTH(${ultimaData}) 
        AND YEAR(cv.DATA) = YEAR(${ultimaData})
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
        GROUP BY cv.CODIGO_PRODUTO, cv.DESCRICAO
        ORDER BY totalVendas DESC
        LIMIT 5
      `,

      // Evolução de vendas dos últimos 30 dias (apenas joias)
      prisma.$queryRaw`
        SELECT 
          DATE(cv.DATA) as data,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as total
        FROM caixas_venda cv
        INNER JOIN produtos p ON cv.CODIGO_PRODUTO = p.CODIGO_INTERNO
        WHERE cv.DATA >= DATE_SUB(${ultimaData}, INTERVAL 30 DAY)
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
        GROUP BY DATE(cv.DATA)
        ORDER BY DATE(cv.DATA)
      `
    ])

    // Processar dados dos top 5 produtos
    const top5ProdutosData = (top5Produtos as any[]).map((item: any) => ({
      codigo: String(item.codigo || 'N/A'),
      produto: String(item.produto || 'Produto sem nome'),
      quantidadeVendida: Number(item.quantidadeVendida || 0),
      totalVendas: Number(item.totalVendas || 0),
      codigoBarras: null,
      imagem: null
    }))

    // Processar dados de evolução das vendas
    const meses = [
      'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
    ]
    
    const evolucaoVendasData = (evolucaoVendas as any[]).map((item: any) => {
      const mesIndex = Number(item.mes) - 1
      const mesNome = meses[mesIndex] || 'mês'
      return {
        mes: Number(item.mes || 0),
        ano: Number(item.ano || 0),
        total: Number(item.total || 0),
        mesNome: `${mesNome} de ${item.ano}`
      }
    })

    // Processar data da última compra e mês atual
    const ultimaCompraData = (ultimaCompra as any[])[0]?.ultima_compra
    const dataReferencia = new Date(ultimaData)
    const mesAtual = dataReferencia.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

    const dados = {
      totalClientes: Number((totalClientes as any[])[0]?.total || 0),
      faturamentoTotal: Number((faturamentoTotal as any[])[0]?.total || 0),
      faturamentoMensal: Number((faturamentoMensal as any[])[0]?.total || 0),
      ticketMedio: Number((ticketMedio as any[])[0]?.ticket_medio || 0),
      produtosEstoqueBaixo: Number((produtosEstoqueBaixo as any[])[0]?.total || 0),
      vendaHoje: Number((vendaHoje as any[])[0]?.total || 0),
      clientesNovos: Number((clientesNovos as any[])[0]?.total || 0),
      top5Produtos: top5ProdutosData,
      evolucaoVendas: evolucaoVendasData,
      crescimentoMensal: 0,
      mesAtual: mesAtual,
      ultimaCompra: ultimaCompraData ? new Date(ultimaCompraData).toLocaleDateString('pt-BR') : null
    }

    // Calcular crescimento mensal
    const faturamentoMesAnterior = Number((crescimentoMensal as any[])[0]?.total || 0)
    if (faturamentoMesAnterior > 0) {
      dados.crescimentoMensal = ((dados.faturamentoMensal - faturamentoMesAnterior) / faturamentoMesAnterior) * 100
    }

    return NextResponse.json(dados)

  } catch (error) {
    console.error('Erro ao buscar métricas do dashboard:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}