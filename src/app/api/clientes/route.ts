import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { withRateLimit } from '@/lib/rate-limiter'
import { createSafeJsonResponse, processMysqlResult } from '@/lib/serialization'

// API principal de clientes com filtros e paginação
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)

    // Parâmetros de paginação
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 50000) // Aumentado para 50k
    const offset = (page - 1) * limit

    // Filtros
    const nome = searchParams.get('nome')
    const cidade = searchParams.get('cidade')
    const uf = searchParams.get('uf')
    const ativo = searchParams.get('ativo')
    const categoria = searchParams.get('categoria')
    const valorMinimo = searchParams.get('valorMinimo')
    const valorMaximo = searchParams.get('valorMaximo')
    const temContato = searchParams.get('temContato')
    const temEmail = searchParams.get('temEmail')
    const ordenarPor = searchParams.get('orderBy') || 'nome' // nome, total_comprado, categoria

    // Filtros por coluna específica
    const cpfCnpj = searchParams.get('cpfCnpj')
    const telefone = searchParams.get('telefone')
    const email = searchParams.get('email')
    const bairro = searchParams.get('bairro')
    const statusAtivo = searchParams.get('statusAtivo')

    // Verificar cache primeiro
    const cacheKey = `clientes-lista-${JSON.stringify(Object.fromEntries(searchParams))}`
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    console.log(`🔍 Buscando clientes - página ${page}, limite ${limit}`)
    console.log(`🎯 Filtros aplicados:`, { nome, cidade, uf, ativo, categoria, valorMinimo, valorMaximo, temContato, temEmail, cpfCnpj, telefone, email, bairro, statusAtivo, ordenarPor })

    // Construir condições WHERE dinamicamente
    const whereConditions: string[] = []
    const havingConditions: string[] = []

    if (nome) {
      whereConditions.push(`c.NOME LIKE '%${nome.replace(/'/g, "''")}%'`)
    }
    if (cidade) {
      whereConditions.push(`c.CIDADE = '${cidade.replace(/'/g, "''")}'`)
    }
    if (uf) {
      whereConditions.push(`c.ESTADO = '${uf.replace(/'/g, "''")}'`)
    }
    if (ativo !== null && ativo !== undefined) {
      whereConditions.push(`c.CLIENTE_FIEL = '${ativo === 'true' ? '1' : '0'}'`)
    }
    if (temContato === 'true') {
      whereConditions.push(`c.CONTATO IS NOT NULL AND c.CONTATO != ''`)
    }
    if (temEmail === 'true') {
      whereConditions.push(`c.EMAIL IS NOT NULL AND c.EMAIL != ''`)
    }

    // Filtros por coluna específica
    if (cpfCnpj) {
      whereConditions.push(`c.CPF_CGC LIKE '%${cpfCnpj.replace(/'/g, "''")}%'`)
    }
    if (telefone) {
      whereConditions.push(`c.CONTATO LIKE '%${telefone.replace(/'/g, "''")}%'`)
    }
    if (email) {
      whereConditions.push(`c.EMAIL LIKE '%${email.replace(/'/g, "''")}%'`)
    }
    if (bairro) {
      whereConditions.push(`c.BAIRRO LIKE '%${bairro.replace(/'/g, "''")}%'`)
    }
    if (statusAtivo !== null && statusAtivo !== undefined) {
      whereConditions.push(`c.CLIENTE_FIEL = '${statusAtivo === 'true' ? '1' : '0'}'`)
    }
    if (valorMinimo) {
      havingConditions.push(`TOTAL_COMPRADO >= ${parseFloat(valorMinimo)}`)
    }
    if (valorMaximo) {
      havingConditions.push(`TOTAL_COMPRADO <= ${parseFloat(valorMaximo)}`)
    }

    // Aplicar filtro de categoria no HAVING
    if (categoria) {
      if (categoria === 'VIP') {
        havingConditions.push(`COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) > 4000`)
      } else if (categoria === 'REGULAR') {
        havingConditions.push(`COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) >= 2001 AND COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) <= 4000`)
      } else if (categoria === 'OCASIONAL') {
        havingConditions.push(`COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) <= 2000`)
      }
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : ''
    const havingClause = havingConditions.length > 0 ? `HAVING ${havingConditions.join(' AND ')}` : ''

    // Determinar ORDER BY
    let orderByClause = 'ORDER BY c.NOME ASC'
    if (ordenarPor === 'total_comprado') {
      orderByClause = 'ORDER BY TOTAL_COMPRADO DESC, c.NOME ASC'
    } else if (ordenarPor === 'categoria') {
      orderByClause = 'ORDER BY CASE WHEN COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) > 4000 THEN 1 WHEN COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) >= 2001 THEN 2 ELSE 3 END, c.NOME ASC'
    }

    // Query para contar total (sem LIMIT)
    const countQuery = `
      SELECT COUNT(*) as total FROM (
        SELECT c.CODIGO_CLIENTE
        FROM clientes c
        LEFT JOIN caixas_venda cv ON c.CODIGO_CLIENTE = cv.CODIGO_CLIENTE
        ${whereClause}
        GROUP BY c.CODIGO_CLIENTE
        ${havingClause}
      ) as subquery
    `

    // Query principal com paginação
    const mainQuery = `
      SELECT
        c.CODIGO_CLIENTE,
        c.NOME,
        c.FANTASIA,
        c.CPF_CGC,
        c.INSC,
        c.RUA,
        c.NUMERO,
        c.BAIRRO,
        c.CIDADE,
        c.ESTADO,
        c.CEP,
        c.CONTATO,
        c.EMAIL,
        c.DATA,
        c.DATA_CAD,
        c.CLIENTE_FIEL,
        c.PERFIL,
        c.DEBITO,
        c.CREDITO,
        c.SALDO,
        COALESCE(SUM(cv.VALOR_SUBT - COALESCE(cv.VALOR_DESCONTO, 0)), 0) as TOTAL_COMPRADO
      FROM clientes c
      LEFT JOIN caixas_venda cv ON c.CODIGO_CLIENTE = cv.CODIGO_CLIENTE
      ${whereClause}
      GROUP BY c.CODIGO_CLIENTE, c.NOME, c.FANTASIA, c.CPF_CGC, c.INSC, c.RUA, c.NUMERO, c.BAIRRO, c.CIDADE, c.ESTADO, c.CEP, c.CONTATO, c.EMAIL, c.DATA, c.DATA_CAD, c.CLIENTE_FIEL, c.PERFIL, c.DEBITO, c.CREDITO, c.SALDO
      ${havingClause}
      ${orderByClause}
      LIMIT ${limit} OFFSET ${offset}
    `

    console.log('🔍 Query SQL:', mainQuery)
    console.log('📊 Count Query:', countQuery)

    // Executar consultas em paralelo
    const [clientesRaw, totalCountResultRaw] = await Promise.all([
      prisma.$queryRawUnsafe(mainQuery) as Promise<Array<any>>,
      prisma.$queryRawUnsafe(countQuery) as Promise<Array<{total: number}>>
    ])

    // Processar resultados para converter BigInt para number
    const clientes = processMysqlResult(clientesRaw)
    const totalCountResult = processMysqlResult(totalCountResultRaw)

    // Função para mapear categoria do banco para as categorias do sistema
    const mapearCategoria = (perfil: any, totalComprado: any) => {
      const totalCompradoValue = Number(String(totalComprado || 0))

      // Se o perfil for um código numérico, mapear baseado no total comprado
      if (!perfil || perfil === '001' || perfil === 'GERAL' || perfil === '000') {
        if (totalCompradoValue > 4000) {
          return 'VIP'
        } else if (totalCompradoValue >= 2001) {
          return 'REGULAR'
        } else {
          return 'OCASIONAL'
        }
      }

      // Mapear strings diretas
      const perfilUpper = String(perfil).toUpperCase()
      if (perfilUpper.includes('VIP') || perfilUpper.includes('PREMIUM')) {
        return 'VIP'
      } else if (perfilUpper.includes('REGULAR') || perfilUpper.includes('NORMAL')) {
        return 'REGULAR'
      } else if (perfilUpper.includes('OCASIONAL') || perfilUpper.includes('EVENTUAL')) {
        return 'OCASIONAL'
      }

      // Fallback baseado no total comprado
      if (totalCompradoValue > 4000) {
        return 'VIP'
      } else if (totalCompradoValue >= 2001) {
        return 'REGULAR'
      } else {
        return 'OCASIONAL'
      }
    }

    // Processar resultados e mapear para a interface esperada
    const clientesProcessados = clientes.map((cliente: any, index: number) => ({
      CODIGO_CLIENTE: String(cliente.CODIGO_CLIENTE),
      NOME: cliente.NOME,
      NOME_FANTASIA: cliente.FANTASIA,
      CPF_CNPJ: cliente.CPF_CGC,
      RG_IE: cliente.INSC,
      ENDERECO: cliente.RUA,
      NUMERO: cliente.NUMERO,
      BAIRRO: cliente.BAIRRO,
      CIDADE: cliente.CIDADE,
      UF: cliente.ESTADO,
      CEP: cliente.CEP,
      TELEFONE: cliente.CONTATO,
      CELULAR: null, // Não há campo separado
      EMAIL: cliente.EMAIL,
      DATA_NASCIMENTO: cliente.DATA,
      DATA_CADASTRO: cliente.DATA_CAD,
      ATIVO: cliente.CLIENTE_FIEL === '1',
      CATEGORIA: mapearCategoria(cliente.PERFIL, cliente.TOTAL_COMPRADO),
      TOTAL_COMPRADO: Number(String(cliente.TOTAL_COMPRADO || 0)),
      DESCONTO_PADRAO: 0 // Não há campo correspondente
    }))

    // Debug: Verificar categorias processadas
    const categoriasCounts = clientesProcessados.reduce((acc, cliente) => {
      acc[cliente.CATEGORIA] = (acc[cliente.CATEGORIA] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    console.log('📊 Categorias encontradas:', categoriasCounts)
    console.log('🔍 Filtro solicitado - categoria:', categoria)
    console.log(`✅ Query retornou ${clientesProcessados.length} clientes desta página`)

    // Usar o total da query de contagem
    const totalFiltrados = Number(String(totalCountResult[0]?.total || 0))
    const totalPages = Math.ceil(totalFiltrados / limit)
    const hasNextPage = page < totalPages
    const hasPrevPage = page > 1

    // Os resultados já vêm paginados do SQL
    const clientesPaginados = clientesProcessados

    const resultado = {
      clientes: clientesPaginados,
      total: totalFiltrados,
      totalPages,
      currentPage: page,
      hasNextPage,
      hasPrevPage,
      pageSize: limit
    }

    // Cache por 5 minutos
    cache.set(cacheKey, resultado, 5)

    console.log(`✅ Retornando ${clientesPaginados.length} clientes de ${totalFiltrados} total (filtros aplicados no SQL)`)

    return createSafeJsonResponse({
      ...resultado,
      cached: false,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao buscar clientes:', error)
    return NextResponse.json(
      {
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}