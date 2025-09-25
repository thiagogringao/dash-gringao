import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'

export async function GET() {
  try {
    // Verificar cache primeiro
    const cacheKey = 'vendas-hoje'
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true
      })
    }

    // Query otimizada única para buscar última data e dados de vendas
    const vendaInfo = await prisma.$queryRaw`
      SELECT
        MAX(DATE(DATA)) as ultimaData,
        COUNT(DISTINCT BOLETA) as totalBoletas,
        COUNT(*) as totalItens,
        SUM(VALOR_SUBT - IFNULL(VALOR_DESCONTO, 0)) as totalVendas
      FROM caixas_venda
      WHERE DESCRICAO IS NOT NULL AND DESCRICAO != ''
        AND DATE(DATA) = (SELECT MAX(DATE(DATA)) FROM caixas_venda WHERE DESCRICAO IS NOT NULL)
    ` as Array<{
      ultimaData: Date
      totalBoletas: number
      totalItens: number
      totalVendas: number
    }>

    const dataParaBuscar = vendaInfo[0]?.ultimaData || new Date()
    const estatisticas = {
      totalBoletas: Number(vendaInfo[0]?.totalBoletas || 0),
      totalItens: Number(vendaInfo[0]?.totalItens || 0),
      totalVendas: Number(vendaInfo[0]?.totalVendas || 0)
    }

    // Buscar vendas da data mais recente (ou hoje se existir)
    const vendasHoje = await prisma.$queryRaw`
      SELECT
        SEQUENCIA as id,
        BOLETA as boleta,
        CODIGO_PRODUTO as codigoProduto,
        DESCRICAO as descricao,
        QUANTIDADE as quantidade,
        VALOR_UNITARIO as valorUnitario,
        VALOR_SUBT as valorSubtotal,
        VALOR_DESCONTO as valorDesconto,
        (VALOR_SUBT - IFNULL(VALOR_DESCONTO, 0)) as valorFinal,
        DATA as data,
        HORA as hora,
        VENDEDOR as vendedor,
        OPERADOR as operador,
        CODIGO_CLIENTE as codigoCliente
      FROM caixas_venda
      WHERE DATE(DATA) = DATE(${dataParaBuscar})
        AND DESCRICAO IS NOT NULL
        AND DESCRICAO != ''
      ORDER BY DATA DESC, HORA DESC
      LIMIT 200
    ` as Array<{
      id: number
      boleta: string
      codigoProduto: string
      descricao: string
      quantidade: number
      valorUnitario: number
      valorSubtotal: number
      valorDesconto: number
      valorFinal: number
      data: Date
      hora: string
      vendedor: string
      operador: string
      codigoCliente: string
    }>

    // Processar os dados das vendas
    const vendasProcessadas = vendasHoje.map(venda => ({
      id: venda.id,
      boleta: venda.boleta,
      codigoProduto: venda.codigoProduto,
      descricao: venda.descricao,
      quantidade: Number(venda.quantidade) || 0,
      valorUnitario: Number(venda.valorUnitario) || 0,
      valorSubtotal: Number(venda.valorSubtotal) || 0,
      valorDesconto: Number(venda.valorDesconto) || 0,
      valorFinal: Number(venda.valorFinal) || 0,
      data: venda.data.toISOString(),
      hora: venda.hora,
      vendedor: venda.vendedor,
      operador: venda.operador,
      codigoCliente: venda.codigoCliente
    }))

    // Calcular estatísticas
    const totalVendas = vendasProcessadas.reduce((acc, venda) => acc + venda.valorFinal, 0)
    const totalItens = vendasProcessadas.reduce((acc, venda) => acc + venda.quantidade, 0)

    // Agrupar por boleta para mostrar as boletas individuais
    const boletasAgrupadas = vendasProcessadas.reduce((acc, venda) => {
      const boletaKey = venda.boleta || `venda-${venda.id}`
      if (!acc[boletaKey]) {
        acc[boletaKey] = {
          boleta: venda.boleta,
          data: venda.data,
          hora: venda.hora,
          vendedor: venda.vendedor,
          operador: venda.operador,
          codigoCliente: venda.codigoCliente,
          itens: [],
          totalBoleta: 0
        }
      }
      acc[boletaKey].itens.push(venda)
      acc[boletaKey].totalBoleta += venda.valorFinal
      return acc
    }, {} as Record<string, any>)

    const boletas = Object.values(boletasAgrupadas)

    const resultado = {
      data: dataParaBuscar.toISOString(),
      dataUsada: dataParaBuscar.toISOString().split('T')[0],
      totalVendas: estatisticas.totalVendas,
      totalItens: estatisticas.totalItens,
      totalBoletas: estatisticas.totalBoletas,
      vendas: vendasProcessadas.slice(0, 200), // Limitar vendas individuais
      boletas: boletas.slice(0, 50) // Limitar a 50 boletas para performance
    }

    // Armazenar no cache por 1 minuto (dados de vendas mudam frequentemente)
    cache.set(cacheKey, resultado, 1)

    return NextResponse.json({
      ...resultado,
      cached: false
    })

  } catch (error) {
    console.error('Erro detalhado ao buscar vendas de hoje:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}