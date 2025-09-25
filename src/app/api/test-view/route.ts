import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Fazer query SQL bruta para descobrir estrutura da view
    const result = await prisma.$queryRaw`SELECT * FROM vw_dprodutos LIMIT 1;`
    
    return NextResponse.json({
      success: true,
      data: result,
      columns: result && Array.isArray(result) && result.length > 0 
        ? Object.keys(result[0]) 
        : []
    })
  } catch (error) {
    console.error('Erro ao testar view:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    })
  }
}