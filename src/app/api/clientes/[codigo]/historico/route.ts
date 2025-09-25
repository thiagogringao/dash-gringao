import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'

// API para histórico de compras de um cliente específico
export async function GET(req: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  try {
    const { codigo } = await params
    const { searchParams } = new URL(req.url)

    // Parâmetros opcionais
    const limite = parseInt(searchParams.get('limite') || '50')
    const periodo = parseInt(searchParams.get('periodo') || '12') // meses

    console.log(`🔍 Buscando histórico de compras do cliente ${codigo}`)

    // Verificar cache primeiro
    const cacheKey = `cliente-historico-${codigo}-${limite}-${periodo}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    // Executar consultas em paralelo (versão simplificada)
    const [
      comprasRecentes,
      estatisticas
    ] = await Promise.all([
      // Compras recentes do cliente (consulta simples)
      prisma.$queryRaw`
        SELECT
          cv.DATA as data,
          cv.BOLETA as boleta,
          cv.DESCRICAO as produto,
          cv.CODIGO_PRODUTO as codigoProduto,
          cv.QUANTIDADE as quantidade,
          cv.VALOR_UNITARIO as valorUnitario,
          cv.VALOR_SUBT as valorSubtotal,
          COALESCE(cv.VALOR_DESCONTO, 0) as valorDesconto,
          (cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as valorTotal,
          cv.OPERADOR as operador
        FROM caixas_venda cv
        WHERE cv.CODIGO_CLIENTE = ${codigo}
          AND cv.DATA >= CURDATE() - INTERVAL ${periodo} MONTH
        ORDER BY cv.DATA DESC, cv.BOLETA DESC
        LIMIT ${limite}
      ` as Promise<Array<{
        data: Date
        boleta: string
        produto: string
        codigoProduto: string
        quantidade: number
        valorUnitario: number
        valorSubtotal: number
        valorDesconto: number
        valorTotal: number
        operador: string
      }>>,

      // Estatísticas gerais do cliente (consulta simples)
      prisma.$queryRaw`
        SELECT
          COUNT(DISTINCT cv.BOLETA) as totalCompras,
          COUNT(*) as totalItens,
          SUM(cv.QUANTIDADE) as quantidadeTotal,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as valorTotalCompras,
          AVG(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as ticketMedio,
          MIN(cv.DATA) as primeiraCompra,
          MAX(cv.DATA) as ultimaCompra
        FROM caixas_venda cv
        WHERE cv.CODIGO_CLIENTE = ${codigo}
          AND cv.DATA >= CURDATE() - INTERVAL ${periodo} MONTH
      ` as Promise<Array<{
        totalCompras: number
        totalItens: number
        quantidadeTotal: number
        valorTotalCompras: number
        ticketMedio: number
        primeiraCompra: Date
        ultimaCompra: Date
      }>>
    ])

    // Processar dados
    const stats = estatisticas[0] || {
      totalCompras: 0,
      totalItens: 0,
      quantidadeTotal: 0,
      valorTotalCompras: 0,
      ticketMedio: 0,
      primeiraCompra: null,
      ultimaCompra: null
    }

    // Converter BigInt para number e processar datas
    const comprasProcessadas = comprasRecentes.map((compra) => ({
      data: compra.data,
      boleta: compra.boleta,
      produto: compra.produto,
      codigoProduto: compra.codigoProduto,
      quantidade: Number(String(compra.quantidade)),
      valorUnitario: Number(String(compra.valorUnitario)),
      valorSubtotal: Number(String(compra.valorSubtotal)),
      valorDesconto: Number(String(compra.valorDesconto)),
      valorTotal: Number(String(compra.valorTotal)),
      operador: compra.operador
    }))

    // Processar produtos mais comprados baseado nos dados reais
    const produtosMaisComprados = comprasProcessadas.reduce((acc, compra) => {
      const existing = acc.find(p => p.codigoProduto === compra.codigoProduto)
      if (existing) {
        existing.quantidadeTotal += compra.quantidade
        existing.vezesComprado += 1
        existing.valorTotal += compra.valorTotal
      } else {
        acc.push({
          codigoProduto: compra.codigoProduto,
          produto: compra.produto,
          quantidadeTotal: compra.quantidade,
          vezesComprado: 1,
          valorTotal: compra.valorTotal,
          precoMedio: compra.valorUnitario
        })
      }
      return acc
    }, [] as Array<{
      codigoProduto: string
      produto: string
      quantidadeTotal: number
      vezesComprado: number
      valorTotal: number
      precoMedio: number
    }>).sort((a, b) => b.quantidadeTotal - a.quantidadeTotal).slice(0, 10)

    // Processar evolução mensal baseado nos dados reais
    const evolucaoMensal = []
    for (let i = 11; i >= 0; i--) {
      const data = new Date()
      data.setMonth(data.getMonth() - i)
      const comprasDoMes = comprasProcessadas.filter(c => {
        const compraData = new Date(c.data)
        return compraData.getMonth() === data.getMonth() && compraData.getFullYear() === data.getFullYear()
      })

      if (comprasDoMes.length > 0) {
        evolucaoMensal.push({
          ano: data.getFullYear(),
          mes: data.getMonth() + 1,
          periodo: `${data.getFullYear()}-${(data.getMonth() + 1).toString().padStart(2, '0')}`,
          totalCompras: new Set(comprasDoMes.map(c => c.boleta)).size,
          totalItens: comprasDoMes.length,
          quantidadeTotal: comprasDoMes.reduce((acc, c) => acc + c.quantidade, 0),
          valorTotal: comprasDoMes.reduce((acc, c) => acc + c.valorTotal, 0)
        })
      }
    }

    const resultado = {
      codigoCliente: codigo,
      periodo,
      estatisticas: {
        totalCompras: Number(String(stats.totalCompras)),
        totalItens: Number(String(stats.totalItens)),
        quantidadeTotal: Number(String(stats.quantidadeTotal)),
        valorTotalCompras: Number(String(stats.valorTotalCompras)),
        ticketMedio: Number(String(stats.ticketMedio)),
        primeiraCompra: stats.primeiraCompra,
        ultimaCompra: stats.ultimaCompra,
        diasComCompra: evolucaoMensal.length
      },
      comprasRecentes: comprasProcessadas,
      produtosMaisComprados: produtosMaisComprados,
      compraPorMes: evolucaoMensal
    }

    // Cache por 10 minutos
    cache.set(cacheKey, resultado, 10)

    console.log(`✅ Histórico carregado: ${comprasProcessadas.length} compras recentes, ${produtosMaisComprados.length} produtos únicos`)

    return NextResponse.json({
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    const { codigo } = await params
    console.error(`Erro ao buscar histórico do cliente ${codigo}:`, error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}