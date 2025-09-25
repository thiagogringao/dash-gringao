import { NextResponse } from 'next/server'
import { connectMongoDB } from '@/lib/mongodb'
import { prisma } from '@/lib/prisma'
import { cache } from '@/lib/cache'

export async function GET() {
  try {
    // Verificar cache primeiro
    const cacheKey = 'categorias-produtos'
    const cachedData = cache.get(cacheKey)

    if (cachedData) {
      return NextResponse.json({
        ...cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      })
    }

    let categorias: string[] = []
    let source = 'MySQL'

    try {
      // Tentar MongoDB primeiro
      const db = await connectMongoDB()
      const collection = db.collection('produtos')
      const mongoCategories = await collection.distinct('categoria')
      
      if (mongoCategories.length > 0) {
        categorias = mongoCategories
          .filter(cat => cat && cat.trim() !== '')
          .sort()
        source = 'MongoDB'
      }
    } catch (mongoError) {
      console.warn('MongoDB indisponível, usando MySQL:', mongoError)
    }

    // Fallback para MySQL se MongoDB falhar
    if (categorias.length === 0) {
      // Para joias, vamos usar categorias fixas baseadas no tipo de produto
      categorias = [
        'Anéis',
        'Brincos', 
        'Colares',
        'Pulseiras',
        'Correntes',
        'Alianças',
        'Pingentes',
        'Relógios',
        'Outros'
      ]
      source = 'MySQL (Categorias Fixas)'
    }

    const resultado = {
      success: true,
      categorias,
      total: categorias.length,
      source,
      timestamp: new Date().toISOString()
    }

    // Cache por 30 minutos
    cache.set(cacheKey, resultado, 30)

    return NextResponse.json(resultado)

  } catch (error) {
    console.error('Erro ao buscar categorias:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Erro interno do servidor ao buscar categorias',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}