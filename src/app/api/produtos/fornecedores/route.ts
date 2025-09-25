import { NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'
import { processMysqlResult } from '@/lib/serialization'

export async function GET() {
  try {
    // Verificar cache primeiro
    const cacheKey = 'fornecedores-produtos'
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    let fornecedores: string[] = []
    let source = 'MySQL'

    try {
      // Tentar MongoDB primeiro
      const db = await connectMongoDB()
      const collection = db.collection('produtos')
      const mongoFornecedores = await collection.distinct('fornecedor', {
        fornecedor: { $nin: [null, ''], $exists: true }
      })
      
      if (mongoFornecedores.length > 0) {
        fornecedores = mongoFornecedores
          .filter(f => f && f.trim().length > 0)
          .sort((a, b) => a.localeCompare(b, 'pt-BR'))
        source = 'MongoDB'
      }
    } catch (mongoError) {
      console.warn('MongoDB indisponível, usando MySQL:', mongoError)
    }

    // Fallback para MySQL se MongoDB falhar
    if (fornecedores.length === 0) {
      const mysqlResult = await prisma.$queryRaw`
        SELECT DISTINCT f.NOME as fornecedor
        FROM fornecedores f
        INNER JOIN produtos p ON f.CODIGO_FORNECEDOR = p.CODIGO_FORNECEDOR
        WHERE f.NOME IS NOT NULL 
          AND f.NOME != ''
          AND f.NOME != 'NULL'
        ORDER BY f.NOME
        LIMIT 100
      ` as Array<{fornecedor: string}>

      const processedResult = processMysqlResult(mysqlResult as unknown[]) as Array<{fornecedor: string}>
      fornecedores = processedResult
        .map(item => item.fornecedor)
        .filter(f => f && f.trim().length > 0)
      source = 'MySQL'
    }

    const resultado = {
      success: true,
      data: fornecedores,
      count: fornecedores.length,
      source,
      timestamp: new Date().toISOString()
    }

    // Cache por 30 minutos
    cache.set(cacheKey, resultado, 30)

    return NextResponse.json(resultado)

  } catch (error) {
    console.error('Erro ao buscar fornecedores:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar fornecedores',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}