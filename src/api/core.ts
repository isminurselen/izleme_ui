/* Core API servisleri
   GET /api/v1/core/branches
*/

import { get } from './client.ts'
import type { Paged } from './types'

export interface BranchOut {
  id: string
  title: string
}

export const coreApi = {
  /** Şube listesi */
  listBranches(params: { q?: string; page_size?: number } = {}): Promise<Paged<BranchOut>> {
    return get('/core/branches', params as Record<string, unknown>)
  },
}
