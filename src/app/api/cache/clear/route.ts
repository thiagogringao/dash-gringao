import { NextResponse } from 'next/server'
import { htmlCache } from '@/lib/html-cache'
import { cache, cacheStats } from '@/lib/cache'

export async function POST() {
  try {
    // Limpar cache HTML
    htmlCache.clear()

    // Limpar cache de dados
    cache.clear()

    return NextResponse.json({
      success: true,
      message: 'Cache limpo com sucesso',
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao limpar cache:', error)
    return NextResponse.json(
      { error: 'Erro ao limpar cache' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const htmlStats = htmlCache.getStats()
    const dataStats = cacheStats.getStats()

    return NextResponse.json({
      html_cache: htmlStats,
      data_cache: dataStats,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro ao obter estatísticas do cache:', error)
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas' },
      { status: 500 }
    )
  }
}