import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { bulletinsApi } from '../api'
import type { BulletinOut } from '../api'
import {
  getBulletinCache,
  setBulletinCache,
} from '../utils/bulletinCache.ts'

interface BulletinContextValue {
  bulletins: BulletinOut[]
  selectedId: string | null
  setSelectedId: (id: string | null) => void
}

const BulletinContext = createContext<BulletinContextValue>({
  bulletins: [],
  selectedId: null,
  setSelectedId: () => {},
})

export function BulletinProvider({ children }: { children: ReactNode }) {
  // Cache'i sadece ilk render'da oku (her render'da localStorage hit atılmasın)
  const initialCacheRef = useRef(getBulletinCache())
  const cached = initialCacheRef.current

  const [bulletins, setBulletins] = useState<BulletinOut[]>(cached?.items ?? [])
  const [selectedId, setSelectedIdState] = useState<string | null>(
    cached?.selectedId ?? null,
  )

  /* Mount'ta: cache boşsa fetch; cache var ama selectedId yoksa en güncel bülteni seç */
  useEffect(() => {
    if (cached) {
      if (!cached.selectedId && cached.items.length > 0) {
        setSelectedIdState(cached.items[0].id)
      }
      return
    }
    let cancelled = false
    bulletinsApi
      .list({ sort: '-bulletin_number', page_size: 50 })
      .then((res) => {
        if (cancelled) return
        setBulletins(res.items)
        setSelectedIdState(res.items[0]?.id ?? null)
      })
      .catch(() => {
        /* BulletinContext tüketicileri selectedId == null ise bekler */
      })
    return () => {
      cancelled = true
    }
  }, [cached])

  /* bulletins veya selectedId değiştikçe cache'i senkronize et — tek kaynak */
  useEffect(() => {
    if (bulletins.length === 0) return
    setBulletinCache(bulletins, selectedId)
  }, [bulletins, selectedId])

  const setSelectedId = (id: string | null) => {
    setSelectedIdState(id)
  }

  return (
    <BulletinContext.Provider value={{ bulletins, selectedId, setSelectedId }}>
      {children}
    </BulletinContext.Provider>
  )
}

export function useBulletin() {
  return useContext(BulletinContext)
}
