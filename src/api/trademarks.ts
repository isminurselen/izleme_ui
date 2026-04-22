/* Marka (Trademark) API servisleri
   GET    /api/v1/trademarks/
   POST   /api/v1/trademarks/
   GET    /api/v1/trademarks/{trademark_id}
   PATCH  /api/v1/trademarks/{trademark_id}
   DELETE /api/v1/trademarks/{trademark_id}
   GET    /api/v1/trademarks/{trademark_id}/logo
   GET    /api/v1/trademarks/{trademark_id}/conflicts
*/

import { get, post, patch, del, trademarkLogoUrl } from './client.ts'
import type {
  TrademarkOut,
  TrademarkIn,
  TrademarkPatchIn,
  TrademarkFilter,
  TrademarkConflictOut,
  TrademarkConflictFilter,
  Paged,
} from './types'

export const trademarksApi = {
  /** Portföy marka listesi */
  list(filters: TrademarkFilter = {}): Promise<Paged<TrademarkOut>> {
    return get('/trademarks/', filters as Record<string, unknown>)
  },

  /** Tek marka */
  get(trademarkId: string): Promise<TrademarkOut> {
    return get(`/trademarks/${trademarkId}`)
  },

  /** Yeni marka ekle */
  create(payload: TrademarkIn): Promise<TrademarkOut> {
    return post('/trademarks/', payload)
  },

  /** Kısmi güncelleme */
  update(trademarkId: string, payload: TrademarkPatchIn): Promise<TrademarkOut> {
    return patch(`/trademarks/${trademarkId}`, payload)
  },

  /** Soft delete */
  delete(trademarkId: string): Promise<void> {
    return del(`/trademarks/${trademarkId}`)
  },

  /**
   * Marka logo URL'si (Ceph proxy).
   * Resmi tescil logosunu döner — <img src={...} /> için kullanılır.
   */
  logoUrl(trademarkId: string): string {
    return trademarkLogoUrl(trademarkId)
  },

  /** Portföy markasıyla çakışan bülten başvurularını listele */
  listConflicts(
    trademarkId: string,
    filters: TrademarkConflictFilter = {},
  ): Promise<Paged<TrademarkConflictOut>> {
    return get(`/trademarks/${trademarkId}/conflicts`, filters as Record<string, unknown>)
  },
}
