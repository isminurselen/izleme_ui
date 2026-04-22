import type { BulletinOut } from '../api'

const CACHE_KEY    = 'dp_bulletins'
const SELECTED_KEY = 'bulletin_id'

interface BulletinCache {
  items: BulletinOut[]
  selectedId: string | null
  cachedAt: string
}

function isCacheExpired(cachedAt: string): boolean {
  const now = new Date()
  const today8AM = new Date(now)
  today8AM.setHours(8, 0, 0, 0)

  const cachedDate = new Date(cachedAt)

  if (now >= today8AM) {
    return cachedDate < today8AM
  } else {
    const yesterday8AM = new Date(today8AM)
    yesterday8AM.setDate(yesterday8AM.getDate() - 1)
    return cachedDate < yesterday8AM
  }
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

export function setBulletinCache(items: BulletinOut[], selectedId: string | null): void {
  localStorage.setItem(
    CACHE_KEY,
    JSON.stringify({ items, selectedId, cachedAt: new Date().toISOString() } satisfies BulletinCache),
  )
  if (selectedId) localStorage.setItem(SELECTED_KEY, selectedId)
}

export function getStoredBulletinId(): string | null {
  return localStorage.getItem(SELECTED_KEY)
}

export function setStoredBulletinId(id: string): void {
  localStorage.setItem(SELECTED_KEY, id)
}

export function clearBulletinCache(): void {
  localStorage.removeItem(CACHE_KEY)
  localStorage.removeItem(SELECTED_KEY)
}
