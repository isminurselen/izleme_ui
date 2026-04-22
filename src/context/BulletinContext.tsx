import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { bulletinsApi } from '../api'
import type { BulletinOut } from '../api'
import { getBulletinCache, setBulletinCache, getStoredBulletinId, setStoredBulletinId } from '../utils/bulletinCache.ts'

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
  const cached = getBulletinCache()

  // bulletin_id key'i varsa onu kullan, yoksa cache'deki selectedId'yi kullan
  const storedBulletinId = getStoredBulletinId()
  const [bulletins, setBulletins] = useState<BulletinOut[]>(cached?.items ?? [])
  const [selectedId, setSelectedIdState] = useState<string | null>(
    storedBulletinId ?? cached?.selectedId ?? null,
  )

  const setSelectedId = (id: string | null) => {
    setSelectedIdState(id)
    setBulletinCache(bulletins, id)
    if (id) setStoredBulletinId(id)
  }

  useEffect(() => {
    if (getBulletinCache()) {
      // Cache var ama bulletin_id key'i yoksa en güncel bülteni seç
      if (!getStoredBulletinId() && cached?.items?.length) {
        const firstId = cached.items[0].id
        setSelectedIdState(firstId)
        setBulletinCache(cached.items, firstId)
      }
      return
    }
    bulletinsApi
      .list({ sort: '-bulletin_number', page_size: 50 })
      .then((res) => {
        const storedId = getStoredBulletinId()
        const firstId  = res.items[0]?.id ?? null
        // bulletin_id key'i yoksa en güncel bülteni otomatik seç
        const resolvedId = storedId ?? firstId
        setBulletins(res.items)
        setSelectedIdState(resolvedId)
        setBulletinCache(res.items, resolvedId)
      })
      .catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <BulletinContext.Provider value={{ bulletins, selectedId, setSelectedId }}>
      {children}
    </BulletinContext.Provider>
  )
}

export function useBulletin() {
  return useContext(BulletinContext)
}
