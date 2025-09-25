// Sistema de cache em memória otimizado para múltiplos usuários simultâneos
interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live em milissegundos
  hits: number // Contador de acessos
  lastAccess: number // Último acesso
}

class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>()
  private maxSize: number = 1000 // Limite de entradas para evitar vazamentos de memória
  private hitCount: number = 0
  private missCount: number = 0

  set<T>(key: string, data: T, ttlMinutes: number = 15): void {
    const ttl = ttlMinutes * 60 * 1000 // Converter para milissegundos

    // Verificar limite de tamanho e fazer limpeza se necessário
    if (this.cache.size >= this.maxSize) {
      this.evictOldest()
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
      hits: 0,
      lastAccess: Date.now()
    })
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key)

    if (!entry) {
      this.missCount++
      return null
    }

    // Verificar se expirou
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.missCount++
      return null
    }

    // Atualizar estatísticas de acesso
    entry.hits++
    entry.lastAccess = Date.now()
    this.hitCount++

    return entry.data as T
  }

  delete(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
    this.hitCount = 0
    this.missCount = 0
  }

  // Limpar entradas expiradas
  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key)
      }
    }
  }

  // Evitar overflow removendo entradas menos usadas
  private evictOldest(): void {
    if (this.cache.size === 0) return

    // Encontrar entrada menos acessada recentemente
    let oldestKey: string | null = null
    let oldestTime = Infinity

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccess < oldestTime) {
        oldestTime = entry.lastAccess
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }

  // Configurar limite máximo de entradas
  setMaxSize(size: number): void {
    this.maxSize = size
  }

  // Obter entrada específica com metadados
  getWithMetadata<T>(key: string): { data: T; metadata: Omit<CacheEntry<T>, 'data'> } | null {
    const entry = this.cache.get(key)
    if (!entry || Date.now() - entry.timestamp > entry.ttl) {
      return null
    }

    entry.hits++
    entry.lastAccess = Date.now()
    this.hitCount++

    const { data, ...metadata } = entry
    return { data, metadata }
  }
}

// Instância singleton do cache
export const cache = new MemoryCache()

// Cache específico para sessões de usuário
class SessionCache {
  private sessions = new Map<string, any>()
  private readonly SESSION_TTL = 30 * 60 * 1000 // 30 minutos

  setSession(sessionId: string, data: any): void {
    this.sessions.set(sessionId, {
      data,
      timestamp: Date.now()
    })
  }

  getSession(sessionId: string): any | null {
    const session = this.sessions.get(sessionId)

    if (!session) return null

    if (Date.now() - session.timestamp > this.SESSION_TTL) {
      this.sessions.delete(sessionId)
      return null
    }

    return session.data
  }

  deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId)
  }

  cleanupSessions(): void {
    const now = Date.now()
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.timestamp > this.SESSION_TTL) {
        this.sessions.delete(sessionId)
      }
    }
  }

  getActiveSessionsCount(): number {
    this.cleanupSessions()
    return this.sessions.size
  }
}

export const sessionCache = new SessionCache()

// Limpeza automática a cada 15 minutos (otimizado para múltiplos usuários)
setInterval(() => {
  cache.cleanup()
  sessionCache.cleanupSessions()
}, 15 * 60 * 1000)

// Estatísticas avançadas do cache
export class MemoryCacheStats {
  getStats() {
    const cacheSize = cache['cache'].size
    const hitRate = cache['hitCount'] + cache['missCount'] > 0
      ? (cache['hitCount'] / (cache['hitCount'] + cache['missCount']) * 100).toFixed(2)
      : '0'

    return {
      size: cacheSize,
      maxSize: cache['maxSize'],
      hitCount: cache['hitCount'],
      missCount: cache['missCount'],
      hitRate: `${hitRate}%`,
      keys: Array.from(cache['cache'].keys()),
      totalMemory: JSON.stringify(Array.from(cache['cache'].values())).length,
      activeSessions: sessionCache.getActiveSessionsCount(),
      oldestEntry: this.getOldestEntry(),
      mostUsedEntries: this.getMostUsedEntries()
    }
  }

  private getOldestEntry() {
    let oldest: { key: string; age: number } | null = null
    const now = Date.now()

    for (const [key, entry] of cache['cache'].entries()) {
      const age = now - entry.timestamp
      if (!oldest || age > oldest.age) {
        oldest = { key, age }
      }
    }

    return oldest ? {
      key: oldest.key,
      ageMinutes: Math.floor(oldest.age / (60 * 1000))
    } : null
  }

  private getMostUsedEntries() {
    return Array.from(cache['cache'].entries())
      .map(([key, entry]) => ({
        key,
        hits: entry.hits,
        lastAccess: new Date(entry.lastAccess).toISOString()
      }))
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 5)
  }

  // Reset estatísticas
  resetStats() {
    cache['hitCount'] = 0
    cache['missCount'] = 0
  }
}

export const cacheStats = new MemoryCacheStats()

// Utilitários para gestão de cache com múltiplos usuários
export const cacheUtils = {
  // Invalidar cache relacionado a um usuário específico
  invalidateUserCache(userId: string) {
    const keysToDelete: string[] = []
    for (const key of cache['cache'].keys()) {
      if (key.includes(userId)) {
        keysToDelete.push(key)
      }
    }
    keysToDelete.forEach(key => cache.delete(key))
  },

  // Warm up do cache com dados essenciais
  async warmUpCache() {
    // Implementar pre-loading de dados críticos
    console.log('Cache warm-up initiated...')
  },

  // Configurar cache por ambiente
  configureForEnvironment(env: 'development' | 'production') {
    if (env === 'production') {
      cache.setMaxSize(2000) // Mais entradas em produção
    } else {
      cache.setMaxSize(500)  // Menos entradas em desenvolvimento
    }
  }
}