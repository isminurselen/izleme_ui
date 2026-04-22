/* Benzerlik (Similarity) API servisleri
   POST GET /api/v1/similarity/search/text
   POST     /api/v1/similarity/search/logo
   POST     /api/v1/similarity/search/logo-full
   POST     /api/v1/similarity/search/semantic
   POST     /api/v1/similarity/search/by-class
   POST     /api/v1/similarity/search/adhoc
   POST     /api/v1/similarity/scan/application/{application_id}
   POST     /api/v1/similarity/scan/bulletin/{bulletin_id}
   GET      /api/v1/similarity/results
   GET      /api/v1/similarity/results/{result_id}
   GET      /api/v1/similarity/scans
   GET      /api/v1/similarity/report/firm/{customer_id}
   GET      /api/v1/similarity/report/trademark/{trademark_id}/detail
   GET      /api/v1/similarity/review/expert-queue
   GET      /api/v1/similarity/review/expert-grouped
   POST     /api/v1/similarity/review/expert/{review_id}/approve
   POST     /api/v1/similarity/review/expert/{review_id}/reject
   POST     /api/v1/similarity/review/expert/{review_id}/revert
   GET      /api/v1/similarity/review/bisk-queue
   POST     /api/v1/similarity/review/bisk/{review_id}/approve
   POST     /api/v1/similarity/review/bisk/{review_id}/reject
   GET      /api/v1/similarity/review/confirmed
*/

import { get, post, postForm } from './client.ts'
import type {
  TextSearchIn,
  TextSearchResult,
  SemanticSearchIn,
  SemanticSearchResult,
  LogoSearchResult,
  TrademarkClassSearchIn,
  TrademarkClassSearchResult,
  AdhocSearchResult,
  SimilarityResultOut,
  SimilarityResultFilter,
  BulletinScanOut,
  SimilarityScanOut,
  BenzerlikArastirmasiTabloVerisi,
  FirmReportOut,
  TrademarkDetailOut,
  ExpertReviewOut,
  TrademarkExpertGroup,
  ExpertQueueV2Group,
  ReviewActionIn,
  BiskReviewOut,
  BiskQueueOut,
  ConfirmedOut,
  Paged,
} from './types'

export const similarityApi = {
  /* --- Arama --- */

  /**
   * Metin benzerlik araması.
   * Trigram + Soundex/Metaphone + Jaro-Winkler kombinasyonu.
   * Portföy + bülten başvurularında birlikte arar.
   */
  searchByText(payload: TextSearchIn): Promise<TextSearchResult[]> {
    return post('/similarity/search/text', payload)
  },

  /**
   * Logo benzerlik araması (bülten başvuruları).
   * Multipart form — PNG/JPG/WEBP dosyası.
   */
  searchByLogo(file: File, limit = 10): Promise<LogoSearchResult[]> {
    const form = new FormData()
    form.append('file', file)
    return postForm('/similarity/search/logo', form, { limit })
  },

  /**
   * Tam logo benzerlik araması (portföy + bülten).
   * Hem trademark_logo hem bulletin_application logolarında arar.
   */
  searchLogoFull(file: File, limit = 10): Promise<LogoSearchResult[]> {
    const form = new FormData()
    form.append('file', file)
    return postForm('/similarity/search/logo-full', form, { limit })
  },

  /**
   * Semantik (embedding) benzerlik araması.
   * multilingual-e5-large ile embed eder, Milvus'ta en yakın markalar.
   */
  searchBySemantic(payload: SemanticSearchIn): Promise<SemanticSearchResult[]> {
    return post('/similarity/search/semantic', payload)
  },

  /**
   * Marka adı + Nice sınıf kombinasyonu ile arama.
   * combined_score = text_score × 0.70 + class_overlap × 0.30
   */
  searchByClass(payload: TrademarkClassSearchIn): Promise<TrademarkClassSearchResult[]> {
    return post('/similarity/search/by-class', payload)
  },

  /**
   * Ad-hoc marka/logo araştırması.
   * Metin + fonetik + görsel + semantik + Nice sınıf skorlarını birleştirir.
   */
  searchAdhoc(payload: TextSearchIn): Promise<AdhocSearchResult[]> {
    return post('/similarity/search/adhoc', payload)
  },

  /* --- Tarama --- */

  /**
   * Tek bülten başvurusunu aktif portföy markalarıyla karşılaştır.
   * (text×0.30 + phonetic×0.25 + visual×0.20 + semantic×0.10 + nice_class×0.15)
   */
  scanApplication(applicationId: string): Promise<SimilarityResultOut[]> {
    return post(`/similarity/scan/application/${applicationId}`)
  },

  /**
   * Bülentteki tüm başvuruları aktif portföy markalarıyla karşılaştır.
   * Büyük bültenler için uzun sürebilir.
   */
  scanBulletin(bulletinId: string): Promise<BulletinScanOut> {
    return post(`/similarity/scan/bulletin/${bulletinId}`)
  },

  /* --- Sonuçlar --- */

  /** Benzerlik sonuçlarını filtrele ve listele */
  listResults(filters: SimilarityResultFilter = {}): Promise<Paged<SimilarityResultOut>> {
    return get('/similarity/results', filters as Record<string, unknown>)
  },

  /** Tek benzerlik sonucu */
  getResult(resultId: string): Promise<SimilarityResultOut> {
    return get(`/similarity/results/${resultId}`)
  },

  /** Tarama geçmişi */
  listScans(params: { page?: number; page_size?: number } = {}): Promise<Paged<SimilarityScanOut>> {
    return get('/similarity/scans', params as Record<string, unknown>)
  },

  /** Benzerlik Araştırması tablosu — tam alan seti */
  listScanTable(params: { page?: number; page_size?: number } = {}): Promise<Paged<BenzerlikArastirmasiTabloVerisi>> {
    return get('/similarity/scans', params as Record<string, unknown>)
  },

  /* --- Raporlar --- */

  /**
   * Firma izleme raporu.
   * Müşterinin tüm aktif markalarını tarar,
   * benzer bülten başvurularını ve risk seviyelerini döner.
   */
  firmReport(
    customerId: string,
    params: { min_score?: number; limit_per_trademark?: number } = {},
  ): Promise<FirmReportOut> {
    return get(`/similarity/report/firm/${customerId}`, params as Record<string, unknown>)
  },

  /**
   * Marka tam detay — sınıflar + bülten + gazete timeline.
   * Nice sınıflar, bülten olayları, gazete olayları, portföy gazete alarmları.
   */
  trademarkDetail(trademarkId: string): Promise<TrademarkDetailOut> {
    return get(`/similarity/report/trademark/${trademarkId}/detail`)
  },

  /* --- Uzman İnceleme --- */

  /** Uzman inceleme kuyruğu */
  listExpertQueue(
    params: { page?: number; page_size?: number; bulletin_id?: string; branch_id?: string; customer_id?: string; trademark_id?: string; score_type?: string; sort?: string } = {},
  ): Promise<Paged<ExpertReviewOut>> {
    return get('/similarity/review/expert-queue', params as Record<string, unknown>)
  },

  /** Uzman inceleme kuyruğu — marka bazlı gruplama */
  listExpertGrouped(
    params: { page?: number; page_size?: number } = {},
  ): Promise<Paged<TrademarkExpertGroup>> {
    return get('/similarity/review/expert-grouped', params as Record<string, unknown>)
  },

  /** Uzman inceleme kuyruğu — v2 (marka bazlı gruplu yanıt).
   *  bulletin_id ve branch_id ZORUNLU (useBulletin().selectedId + Şube seçimi). */
  listExpertQueueV2(
    params: {
      bulletin_id: string
      branch_id: string
      customer_id?: string
      trademark_id?: string
      status?: 'pending' | 'approved' | 'rejected'
      sort?: string
      page?: number
      page_size?: number
    },
  ): Promise<Paged<ExpertQueueV2Group>> {
    return get('/similarity/review/expert-queue-v2', params as Record<string, unknown>)
  },

  /** Uzman inceleme onayla */
  approveExpert(reviewId: string, payload: ReviewActionIn = {}): Promise<ExpertReviewOut> {
    return post(`/similarity/review/expert/${reviewId}/approve`, payload)
  },

  /** Uzman inceleme reddet */
  rejectExpert(reviewId: string, payload: ReviewActionIn = {}): Promise<ExpertReviewOut> {
    return post(`/similarity/review/expert/${reviewId}/reject`, payload)
  },

  /** Uzman inceleme geri çek — onaylanmış kararı uzman kuyruğuna geri döndürür */
  revertExpert(reviewId: string, payload: ReviewActionIn = {}): Promise<ExpertReviewOut> {
    return post(`/similarity/review/expert/${reviewId}/revert`, payload)
  },

  /* --- BISK İnceleme --- */

  /** BISK inceleme kuyruğu — bulletin_id ZORUNLU (useBulletin().selectedId'den gelmeli) */
  listBiskQueue(
    params: {
      bulletin_id: string
      page?: number
      page_size?: number
      status?: 'pending' | 'approved' | 'rejected'
      branch_id?: string
      customer_id?: string
      sort?: string
      ascending?: boolean
    },
  ): Promise<Paged<BiskQueueOut>> {
    return get('/similarity/review/bisk-queue', params as Record<string, unknown>)
  },

  /** BISK inceleme onayla */
  approveBisk(reviewId: string, payload: ReviewActionIn = {}): Promise<BiskReviewOut> {
    return post(`/similarity/review/bisk/${reviewId}/approve`, payload)
  },

  /** BISK inceleme reddet */
  rejectBisk(reviewId: string, payload: ReviewActionIn = {}): Promise<BiskReviewOut> {
    return post(`/similarity/review/bisk/${reviewId}/reject`, payload)
  },

  /* --- Onaylananlar --- */

  /** Onaylanmış benzer marka kararları — bulletin_id ZORUNLU (useBulletin().selectedId'den gelmeli) */
  listConfirmed(
    params: {
      bulletin_id: string
      source?: 'auto' | 'expert' | 'bisk_approved'
      customer_id?: string
      branch_id?: string
      sort?: string
      ascending?: boolean
      page?: number
      page_size?: number
    },
  ): Promise<Paged<ConfirmedOut>> {
    return get('/similarity/review/confirmed', params as Record<string, unknown>)
  },
}
