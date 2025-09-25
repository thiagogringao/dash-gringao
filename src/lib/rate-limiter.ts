// Sistema de Rate Limiting para múltiplos usuários simultâneos
import { NextResponse } from 'next/server'

interface RateLimitEntry {
  count: number
  resetTime: number
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>()

  // Configurações padrão otimizadas para 5+ usuários simultâneos
  private defaultConfig = {
    windowMs: 60 * 1000, // 1 minuto
    maxRequests: 100,    // 100 requests por minuto por IP
    skipSuccessfulRequests: false
  }

  // Rate limiting por IP com configuração customizável
  checkRateLimit(
    identifier: string,
    config?: Partial<typeof this.defaultConfig>
  ): { allowed: boolean; resetTime: number; remaining: number } {
    const settings = { ...this.defaultConfig, ...config }
    const now = Date.now()

    // Limpar entradas expiradas periodicamente
    this.cleanupExpired(now)

    const entry = this.store.get(identifier)

    if (!entry || now > entry.resetTime) {
      // Primeira requisição ou janela de tempo expirada
      this.store.set(identifier, {
        count: 1,
        resetTime: now + settings.windowMs
      })

      return {
        allowed: true,
        resetTime: now + settings.windowMs,
        remaining: settings.maxRequests - 1
      }
    }

    if (entry.count >= settings.maxRequests) {
      // Limite excedido
      return {
        allowed: false,
        resetTime: entry.resetTime,
        remaining: 0
      }
    }

    // Incrementar contador
    entry.count++

    return {
      allowed: true,
      resetTime: entry.resetTime,
      remaining: settings.maxRequests - entry.count
    }
  }

  // Configurações específicas por tipo de endpoint
  getAPIConfig(endpoint: string) {
    const configs = {
      // APIs críticas com limite mais restrito
      'dashboard': {
        windowMs: 60 * 1000,  // 1 minuto
        maxRequests: 30       // 30 requests/min
      },
      // APIs de listagem com limite moderado
      'produtos': {
        windowMs: 60 * 1000,  // 1 minuto
        maxRequests: 60       // 60 requests/min
      },
      // APIs de dados específicos com limite flexível
      'detalhes': {
        windowMs: 60 * 1000,  // 1 minuto
        maxRequests: 100      // 100 requests/min
      },
      // Cache e health checks
      'system': {
        windowMs: 60 * 1000,  // 1 minuto
        maxRequests: 20       // 20 requests/min
      }
    }

    return configs[endpoint as keyof typeof configs] || this.defaultConfig
  }

  // Limpeza de entradas expiradas
  private cleanupExpired(now: number) {
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key)
      }
    }
  }

  // Estatísticas do rate limiter
  getStats() {
    const now = Date.now()
    const activeEntries = Array.from(this.store.entries())
      .filter(([_, entry]) => now <= entry.resetTime)

    return {
      activeConnections: activeEntries.length,
      totalEntries: this.store.size,
      averageUsage: activeEntries.length > 0
        ? activeEntries.reduce((sum, [_, entry]) => sum + entry.count, 0) / activeEntries.length
        : 0
    }
  }

  // Reset manual para administração
  reset(identifier?: string) {
    if (identifier) {
      this.store.delete(identifier)
    } else {
      this.store.clear()
    }
  }
}

// Instância singleton
export const rateLimiter = new RateLimiter()

// Middleware para Next.js API Routes
export function withRateLimit(config?: { endpoint?: string; custom?: any }) {
  return function(handler: Function) {
    return async function(req: any, res: any) {
      try {
        // Identificar usuário por IP (em produção, considere usar session ID)
        const identifier = req.headers['x-forwarded-for'] ||
                          req.connection?.remoteAddress ||
                          req.socket?.remoteAddress ||
                          'unknown'

        const endpoint = config?.endpoint || 'default'
        const limitConfig = config?.custom || rateLimiter.getAPIConfig(endpoint)

        const rateLimitResult = rateLimiter.checkRateLimit(identifier, limitConfig)

        if (!rateLimitResult.allowed) {
          return NextResponse.json(
            {
              error: 'Rate limit exceeded',
              message: 'Muitas requisições. Tente novamente em alguns segundos.',
              resetTime: new Date(rateLimitResult.resetTime).toISOString()
            },
            {
              status: 429,
              headers: {
                'X-RateLimit-Limit': limitConfig.maxRequests.toString(),
                'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
                'X-RateLimit-Reset': new Date(rateLimitResult.resetTime).toISOString()
              }
            }
          )
        }

        // Executar handler e adicionar headers de rate limiting na resposta
        const response = await handler(req, res)

        // Se a resposta é um NextResponse, adicionar headers
        if (response instanceof NextResponse) {
          response.headers.set('X-RateLimit-Limit', limitConfig.maxRequests.toString())
          response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString())
          response.headers.set('X-RateLimit-Reset', new Date(rateLimitResult.resetTime).toISOString())
        }

        return response
      } catch (error) {
        console.error('Rate limiting error:', error)
        // Em caso de erro no rate limiting, permita a requisição
        return handler(req, res)
      }
    }
  }
}

// Hook para monitoramento de performance
export function useConnectionMonitoring() {
  return {
    getActiveConnections: () => rateLimiter.getStats(),
    resetLimits: (identifier?: string) => rateLimiter.reset(identifier)
  }
}