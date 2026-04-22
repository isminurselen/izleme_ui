/* Bülten (Bulletin) API servisleri
   GET  /api/v1/bulletins/
   POST /api/v1/bulletins/pipeline
   POST /api/v1/bulletins/fetch
   GET  /api/v1/bulletins/{bulletin_id}
   GET  /api/v1/bulletins/{bulletin_id}/applications
   GET  /api/v1/bulletins/applications/{application_id}
   GET  /api/v1/bulletins/search/applications
   GET  /api/v1/bulletins/{bulletin_id}/annotations
   GET  /api/v1/bulletins/{bulletin_id}/notifications
   GET  /api/v1/bulletins/{bulletin_id}/corrections
   GET  /api/v1/bulletins/logo/{application_id}   → URL üreteci
*/

import { get, post, buildParams, logoUrl, API_BASE } from './client.ts'
import type {
  BulletinOut,
  BulletinFilter,
  PipelineTriggerOut,
  FetchTriggerOut,
  BulletinApplicationOut,
  BulletinApplicationDetailOut,
  BulletinApplicationFilter,
  BulletinApplicationSearchFilter,
  BulletinAnnotationOut,
  MadridNotificationOut,
  BulletinCorrectionOut,
  Paged,
} from './types'

export const bulletinsApi = {
  /** Bülten listesi */
  list(filters: BulletinFilter = {}): Promise<Paged<BulletinOut>> {
    return get('/bulletins/', filters as Record<string, unknown>)
  },

  /** Tek bülten */
  get(bulletinId: string): Promise<BulletinOut> {
    return get(`/bulletins/${bulletinId}`)
  },

  /**
   * Bülten pipeline başlat (Temporal BulletinScanWorkflow).
   * Idempotent — aynı bulletin_number için aynı workflow_id döner.
   */
  triggerPipeline(bulletinNumber: number): Promise<PipelineTriggerOut> {
    const qs = buildParams({ bulletin_number: bulletinNumber }).toString()
    return post(`/bulletins/pipeline?${qs}`)
  },

  /**
   * Bülteni TÜRKPATENT'ten indir, Ceph'e kaydet.
   * Zaten indirilmişse mevcut kaydı döner.
   */
  fetchBulletin(bulletinNumber: number): Promise<FetchTriggerOut> {
    const qs = buildParams({ bulletin_number: bulletinNumber }).toString()
    return post(`/bulletins/fetch?${qs}`)
  },

  /* --- Bülten Başvuruları --- */

  /** Bülentteki başvuruları listele */
  listApplications(
    bulletinId: string,
    filters: BulletinApplicationFilter = {},
  ): Promise<Paged<BulletinApplicationOut>> {
    return get(`/bulletins/${bulletinId}/applications`, filters as Record<string, unknown>)
  },

  /** Tek başvuru — tam detay (holders, mal/hizmet listesi, logo yolu dahil) */
  getApplication(applicationId: string): Promise<BulletinApplicationDetailOut> {
    return get(`/bulletins/applications/${applicationId}`)
  },

  /** Tüm bültenlerde başvuru arama */
  searchApplications(
    filters: BulletinApplicationSearchFilter = {},
  ): Promise<Paged<BulletinApplicationOut>> {
    return get('/bulletins/search/applications', filters as Record<string, unknown>)
  },

  /* --- Şerhler / Bildirimler / Düzeltmeler --- */

  /** Bülentteki şerh kayıtları */
  listAnnotations(
    bulletinId: string,
    params: { annotation_type?: string; page?: number; page_size?: number } = {},
  ): Promise<Paged<BulletinAnnotationOut>> {
    return get(`/bulletins/${bulletinId}/annotations`, params as Record<string, unknown>)
  },

  /** Bülentteki WIPO Madrid bildirimleri */
  listNotifications(
    bulletinId: string,
    params: { notification_type?: string; page?: number; page_size?: number } = {},
  ): Promise<Paged<MadridNotificationOut>> {
    return get(`/bulletins/${bulletinId}/notifications`, params as Record<string, unknown>)
  },

  /** Bülentteki düzeltme (errata) kayıtları */
  listCorrections(
    bulletinId: string,
    params: { correction_type?: string; page?: number; page_size?: number } = {},
  ): Promise<Paged<BulletinCorrectionOut>> {
    return get(`/bulletins/${bulletinId}/corrections`, params as Record<string, unknown>)
  },

  /* --- Logo --- */

  /**
   * Başvuru logo URL'si (Ceph proxy).
   * Önce GazetteEntry logosu, yoksa BulletinApplication logosu döner.
   * Doğrudan <img src={...} /> içinde kullanılabilir.
   */
  logoUrl(applicationId: string): string {
    return logoUrl(applicationId)
  },

  /** Başvuru logo tam URL'si (API_BASE dahil) */
  applicationLogoUrl(applicationId: string): string {
    return `${API_BASE}/bulletins/logo/${applicationId}`
  },
}
