import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const periodo = searchParams.get('periodo') || 'mes'

    // Determinar a data de corte baseada no período
    let dataCorte: Date
    const hoje = new Date()

    switch (periodo) {
      case 'hoje':
        dataCorte = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
        break
      case 'semana':
        dataCorte = new Date(hoje.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'mes':
      default:
        dataCorte = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
        break
    }

    // Buscar novos clientes usando a query SQL otimizada
    const novosClientes = await prisma.$queryRaw`
      SELECT
        CODIGO_CLIENTE as codigo,
        NOME as nome,
        CIDADE as cidade,
        ESTADO as uf,
        CONTATO as telefone,
        EMAIL as email,
        DATA_CAD as dataCadastro,
        DATEDIFF(NOW(), DATA_CAD) as diasCadastrado
      FROM clientes
      WHERE DATA_CAD >= ${dataCorte}
        AND NOME IS NOT NULL
        AND NOME != ''
      ORDER BY DATA_CAD DESC
      LIMIT 50
    ` as Array<{
      codigo: string
      nome: string
      cidade?: string
      uf?: string
      telefone?: string
      email?: string
      dataCadastro: Date
      diasCadastrado: number
    }>

    // Processar os dados dos clientes
    const clientesProcessados = novosClientes.map(cliente => ({
      codigo: cliente.codigo,
      nome: cliente.nome,
      cidade: cliente.cidade,
      uf: cliente.uf,
      telefone: cliente.telefone,
      email: cliente.email,
      dataCadastro: cliente.dataCadastro.toISOString(),
      diasCadastrado: Number(cliente.diasCadastrado)
    }))

    // Estatísticas do período
    const totalClientes = clientesProcessados.length
    const clientesHoje = clientesProcessados.filter(c => c.diasCadastrado === 0).length
    const clientesSemana = clientesProcessados.filter(c => c.diasCadastrado <= 7).length

    return NextResponse.json({
      success: true,
      periodo,
      clientes: clientesProcessados,
      estatisticas: {
        total: totalClientes,
        hoje: clientesHoje,
        semana: clientesSemana,
        mes: totalClientes
      },
      dataCorte: dataCorte.toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar novos clientes:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar novos clientes',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}