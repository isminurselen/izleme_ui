/* Gazete (Gazette) API servisleri
   GET /api/v1/gazette/timeline
   GET /api/v1/gazette/entries
   GET /api/v1/gazette/entry/{entry_id}
   GET /api/v1/gazette/applicant/{tp_id}
   GET /api/v1/gazette/customer/{customer_id}/files
   GET /api/v1/gazette/customer/{customer_id}/tp-ids
*/

import { get } from './client.ts'
import type {
  TimelineOut,
  GazetteEntryOut,
  GazetteEntryFilter,
  ApplicantProfileOut,
  CustomerFilesOut,
  CustomerTpIdOut,
  Paged,
} from './types'

export const gazetteApi = {
  /**
   * Marka timeline — bülten + gazete olayları.
   * trademark_id veya application_number ile sorgu yapılabilir.
   */
  getTimeline(params: {
    trademark_id?: string
    application_number?: string
  }): Promise<TimelineOut> {
    return get('/gazette/timeline', params as Record<string, unknown>)
  },

  /** Gazete kayıt listesi */
  listEntries(filters: GazetteEntryFilter = {}): Promise<Paged<GazetteEntryOut>> {
    return get('/gazette/entries', filters as Record<string, unknown>)
  },

  /** Tek gazete kaydı */
  getEntry(entryId: string): Promise<GazetteEntryOut> {
    return get(`/gazette/entry/${entryId}`)
  },

  /**
   * Başvuran profili (TÜRKPATENT tp_id'ye göre).
   * İsim, adres, ülke, dosyalar.
   */
  getApplicantProfile(tpId: string): Promise<ApplicantProfileOut> {
    return get(`/gazette/applicant/${tpId}`)
  },

  /** Müşteriye ait tüm dosyalar */
  getCustomerFiles(customerId: string): Promise<CustomerFilesOut> {
    return get(`/gazette/customer/${customerId}/files`)
  },

  /** Müşteriye bağlı TÜRKPATENT ID'leri */
  getCustomerTpIds(customerId: string): Promise<CustomerTpIdOut[]> {
    return get(`/gazette/customer/${customerId}/tp-ids`)
  },
}
