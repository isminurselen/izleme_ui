/* Müşteri (Customer) API servisleri
   GET    /api/v1/customers/
   POST   /api/v1/customers/
   GET    /api/v1/customers/{customer_id}
   PATCH  /api/v1/customers/{customer_id}
   DELETE /api/v1/customers/{customer_id}
*/

import { get, post, patch, del } from './client.ts'
import type {
  CustomerOut,
  CustomerIn,
  CustomerPatchIn,
  CustomerFilter,
  Paged,
} from './types'

export const customersApi = {
  /** Müşteri listesi — filtre + sayfalama */
  list(filters: CustomerFilter = {}): Promise<Paged<CustomerOut>> {
    return get('/customers/', filters as Record<string, unknown>)
  },

  /** Tek müşteri */
  get(customerId: string): Promise<CustomerOut> {
    return get(`/customers/${customerId}`)
  },

  /** Yeni müşteri oluştur */
  create(payload: CustomerIn): Promise<CustomerOut> {
    return post('/customers/', payload)
  },

  /** Kısmi güncelleme */
  update(customerId: string, payload: CustomerPatchIn): Promise<CustomerOut> {
    return patch(`/customers/${customerId}`, payload)
  },

  /** Soft delete */
  delete(customerId: string): Promise<void> {
    return del(`/customers/${customerId}`)
  },
}
