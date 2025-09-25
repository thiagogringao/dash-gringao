import { NextResponse } from 'next/server'

export async function POST() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:4040'

    // URLs para pré-aquecer o cache
    const urls = [
      `${baseUrl}/api/dashboard/metricas-otimizadas`,
      `${baseUrl}/api/dashboard/html-cache`,
      `${baseUrl}/api/produtos-otimizados?page=1&limit=50`
    ]

    const results = []

    for (const url of urls) {
      try {
        const startTime = Date.now()
        const response = await fetch(url, {
          headers: {
            'Content-Type': 'application/json'
          }
        })
        const loadTime = Date.now() - startTime

        results.push({
          url,
          status: response.status,
          loadTime: `${loadTime}ms`,
          success: response.ok
        })
      } catch (error) {
        results.push({
          url,
          status: 'error',
          loadTime: 'timeout',
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Cache warmup iniciado',
      results,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Erro durante warmup:', error)
    return NextResponse.json(
      {
        error: 'Erro durante warmup do cache',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}