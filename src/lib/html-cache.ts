interface HtmlCacheEntry {
  html: string
  timestamp: number
  ttl: number
}

class HtmlCache {
  private cache = new Map<string, HtmlCacheEntry>()

  set(key: string, html: string, ttlMinutes: number = 10): void {
    const ttl = ttlMinutes * 60 * 1000
    this.cache.set(key, {
      html,
      timestamp: Date.now(),
      ttl
    })

    // Limpeza automática após TTL
    setTimeout(() => {
      this.cache.delete(key)
    }, ttl)
  }

  get(key: string): string | null {
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    const now = Date.now()
    const isExpired = (now - entry.timestamp) > entry.ttl

    if (isExpired) {
      this.cache.delete(key)
      return null
    }

    return entry.html
  }

  clear(): void {
    this.cache.clear()
  }

  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      totalMemory: JSON.stringify(Array.from(this.cache.values())).length
    }
  }
}

// Singleton para garantir uma única instância
export const htmlCache = new HtmlCache()