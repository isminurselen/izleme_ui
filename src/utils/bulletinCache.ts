import type { BulletinOut } from '../api'

const CACHE_KEY = 'dp_bulletins'

interface BulletinCache {
  items: BulletinOut[]
  selectedId: string | null
  cachedAt: string
}

/**
 * Cache günlük 8 AM'de geçersiz sayılır.
 * Not: Tarayıcı lokal saati kullanılır; farklı saat dilimindeki kullanıcı
 *      backend yayın saatine karşı erken/geç invalidate olabilir.
 */
function isCacheExpired(cachedAt: string): boolean {
  const now = new Date()
  const today8AM = new Date(now)
  today8AM.setHours(8, 0, 0, 0)

  const cachedDate = new Date(cachedAt)

  if (now >= today8AM) {
    return cachedDate < today8AM
  }
  const yesterday8AM = new Date(today8AM)
  yesterday8AM.setDate(yesterday8AM.getDate() - 1)
  return cachedDate < yesterday8AM
}

export function getBulletinCache(): BulletinCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const cache = JSON.parse(raw) as BulletinCache
    if (isCacheExpired(cache.cachedAt)) {
      localStorage.removeItem(CACHE_KEY)
      return null
    }
    return cache
  } catch {
    return null
  }
}

export function setBulletinCache(
  items: BulletinOut[],
  selectedId: string | null,
): void {
  localStorage.setItem(
    CACHE_KEY,
    JSON.stringify({
      items,
      selectedId,
      cachedAt: new Date().toISOString(),
    } satisfies BulletinCache),
  )
}

export function clearBulletinCache(): void {
  localStorage.removeItem(CACHE_KEY)
}
