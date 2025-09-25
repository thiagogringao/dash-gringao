import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { withRateLimit } from '@/lib/rate-limiter'

// API para estatísticas gerais dos clientes
export async function GET() {
  try {
    // Verificar cache primeiro
    const cacheKey = 'clientes-stats'
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log('🔍 Calculando estatísticas dos clientes...')

    // Buscar todos os clientes para calcular categorias corretamente
    const [todosClientes, vendas] = await Promise.all([
      // Todos os clientes com dados para categorização
      prisma.$queryRaw`
        SELECT
          CODIGO_CLIENTE,
          CLIENTE_FIEL,
          EMAIL,
          CONTATO,
          DATA_CAD,
          PERFIL,
          CREDITO
        FROM clientes
      ` as Promise<Array<{
        CODIGO_CLIENTE: string
        CLIENTE_FIEL: string
        EMAIL: string
        CONTATO: string
        DATA_CAD: Date
        PERFIL: string
        CREDITO: number
      }>>,

      // Estatísticas de vendas (últimos 12 meses)
      prisma.$queryRaw`
        SELECT
          COUNT(DISTINCT cv.CODIGO_CLIENTE) as clientes_compradores,
          SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as valor_total_compras,
          AVG(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)) as ticket_medio
        FROM caixas_venda cv
        WHERE cv.DATA >= CURDATE() - INTERVAL 12 MONTH
      ` as Promise<Array<{
        clientes_compradores: number
        valor_total_compras: number
        ticket_medio: number
      }>>
    ])

    // Top 5 cidades com mais clientes
    const topCidades = await prisma.$queryRaw`
      SELECT
        CIDADE as cidade,
        ESTADO as uf,
        COUNT(*) as quantidade
      FROM clientes
      WHERE CIDADE IS NOT NULL AND ESTADO IS NOT NULL
      GROUP BY CIDADE, ESTADO
      ORDER BY quantidade DESC
      LIMIT 5
    ` as Array<{
      cidade: string
      uf: string
      quantidade: number
    }>

    // Função para mapear categoria (mesma lógica da API principal)
    const mapearCategoria = (perfil: any, credito: any) => {
      const creditoValue = Number(String(credito || 0))

      if (!perfil || perfil === '001' || perfil === 'GERAL' || perfil === '000') {
        if (creditoValue > 4000) {
          return 'VIP'
        } else if (creditoValue >= 2001) {
          return 'REGULAR'
        } else {
          return 'OCASIONAL'
        }
      }

      const perfilUpper = String(perfil).toUpperCase()
      if (perfilUpper.includes('VIP') || perfilUpper.includes('PREMIUM')) {
        return 'VIP'
      } else if (perfilUpper.includes('REGULAR') || perfilUpper.includes('NORMAL')) {
        return 'REGULAR'
      } else if (perfilUpper.includes('OCASIONAL') || perfilUpper.includes('EVENTUAL')) {
        return 'OCASIONAL'
      }

      if (creditoValue > 4000) {
        return 'VIP'
      } else if (creditoValue >= 2001) {
        return 'REGULAR'
      } else {
        return 'OCASIONAL'
      }
    }

    // Processar dados dos clientes
    let totalClientes = 0
    let clientesAtivos = 0
    let clientesInativos = 0
    let clientesVIP = 0
    let clientesRegulares = 0
    let clientesOcasionais = 0

    todosClientes.forEach(cliente => {
      totalClientes++

      // Status ativo/inativo
      if (cliente.CLIENTE_FIEL === '1') {
        clientesAtivos++
      } else {
        clientesInativos++
      }

      // Categoria
      const categoria = mapearCategoria(cliente.PERFIL, cliente.CREDITO)
      if (categoria === 'VIP') {
        clientesVIP++
      } else if (categoria === 'REGULAR') {
        clientesRegulares++
      } else {
        clientesOcasionais++
      }
    })

    // Processar top cidades (já convertidos)
    const cidadesMaisCompradores = topCidades.map((cidade) => ({
      cidade: cidade.cidade,
      uf: cidade.uf,
      quantidade: Number(String(cidade.quantidade))
    }))

    // Dados de vendas
    const dadosVendas = vendas[0] || {
      clientes_compradores: 0,
      valor_total_compras: 0,
      ticket_medio: 0
    }

    const resultado = {
      totalClientes,
      clientesAtivos,
      clientesInativos,
      clientesVIP,
      clientesRegulares,
      clientesOcasionais,
      valorTotalCompras: Number(String(dadosVendas.valor_total_compras)) || 0,
      ticketMedioGeral: Number(String(dadosVendas.ticket_medio)) || 0,
      clientesCompradores: Number(String(dadosVendas.clientes_compradores)) || 0,
      cidadesMaisCompradores,
      dataAtualizacao: new Date().toISOString()
    }

    // Cache por 15 minutos
    cache.set(cacheKey, resultado, 15)

    console.log(`✅ Estatísticas calculadas: ${resultado.totalClientes} clientes total`)

    return NextResponse.json({
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao calcular estatísticas dos clientes:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}