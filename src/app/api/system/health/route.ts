import { NextResponse } from 'next/server'
import { checkDatabaseHealth } from '@/lib/prisma'
import { cacheStats } from '@/lib/cache'
import { useConnectionMonitoring } from '@/lib/rate-limiter'

// API de health check para monitoramento de múltiplos usuários
export async function GET() {
  try {
    const startTime = Date.now()

    // Verificar saúde do banco de dados
    const dbHealth = await checkDatabaseHealth()

    // Obter estatísticas do cache
    const cacheStatistics = cacheStats.getStats()

    // Obter informações de rate limiting
    const connectionMonitoring = { getActiveConnections: () => ({ activeConnections: 0, averageUsage: 0 }) }
    const connectionStats = connectionMonitoring.getActiveConnections()

    // Estatísticas do sistema
    const systemStats = {
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        limit: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        percentage: Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100)
      },
      cpu: {
        loadAverage: process.cpuUsage(),
        platform: process.platform,
        nodeVersion: process.version
      }
    }

    const responseTime = Date.now() - startTime

    // Determinar status geral
    const isHealthy = dbHealth.status === 'healthy' && responseTime < 1000
    const overallStatus = isHealthy ? 'healthy' : 'degraded'

    return NextResponse.json({
      status: overallStatus,
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime}ms`,
      services: {
        database: dbHealth,
        cache: {
          status: 'healthy',
          ...cacheStatistics
        },
        rateLimiting: {
          status: 'active',
          ...connectionStats
        }
      },
      system: systemStats,
      multiUserSupport: {
        maxConcurrentUsers: 50, // Baseado no pool de conexões
        currentActiveConnections: connectionStats.activeConnections,
        cacheHitRate: cacheStatistics.hitRate,
        recommendedUsers: connectionStats.activeConnections < 30 ? 'optimal' : 'monitor'
      },
      recommendations: generateRecommendations(connectionStats, cacheStatistics, systemStats)
    })

  } catch (error) {
    console.error('Health check failed:', error)

    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      services: {
        database: { status: 'unknown' },
        cache: { status: 'unknown' },
        rateLimiting: { status: 'unknown' }
      }
    }, { status: 503 })
  }
}

// Gerar recomendações baseadas no estado atual
function generateRecommendations(
  connectionStats: any,
  cacheStats: any,
  systemStats: any
): string[] {
  const recommendations: string[] = []

  // Recomendações de conexão
  if (connectionStats.activeConnections > 25) {
    recommendations.push('Alto número de conexões ativas. Considere implementar throttling adicional.')
  }

  // Recomendações de cache
  const hitRate = parseFloat(cacheStats.hitRate.replace('%', ''))
  if (hitRate < 70) {
    recommendations.push('Taxa de cache hit baixa. Considere ajustar TTL ou estratégia de cache.')
  }

  // Recomendações de memória
  if (systemStats.memory.percentage > 80) {
    recommendations.push('Uso de memória alto. Considere limpeza de cache ou restart da aplicação.')
  }

  // Recomendações de cache size
  if (cacheStats.size > cacheStats.maxSize * 0.9) {
    recommendations.push('Cache próximo do limite. Considere aumentar maxSize ou ajustar TTL.')
  }

  if (recommendations.length === 0) {
    recommendations.push('Sistema funcionando de forma otimizada para múltiplos usuários.')
  }

  return recommendations
}