/* Benzerlik sonuçları, arama payload'ları, raporlar ve inceleme kuyruğu */

// --- Skor ---

export interface ScoreBreakdown {
  text: number
  phonetic: number
  visual: number
  semantic: number
  nice_class: number
}

// --- Sonuçlar ---

export interface SimilarityResultOut {
  id: string
  bulletin_application_id: string
  trademark_id: string
  trademark_name: string
  customer_id: string
  scores: ScoreBreakdown
  total_score: number
  risk_level: string
}

export interface SimilarityResultFilter {
  trademark_id?: string | null
  bulletin_application_id?: string | null
  total_score_min?: number | null
  total_score_max?: number | null
  is_suppressed?: boolean | null
  risk_level?: string[]
  sort?: string | null
  page?: number
  page_size?: number | null
}

export interface BenzerlikArastirmasiTabloVerisi {
  id: string
  bulletin_id: string
  bulletin_number: number
  status: string
  total_trademarks: number
  scanned_trademarks: number
  total_applications: number
  results_created: number
  auto_confirmed: number
  bisk_created: number
  review_created: number
  suppressed: number
  started_at: string | null
  completed_at: string | null
  error_message: string
  created_at: string
}

export interface BulletinScanOut {
  bulletin_id: string
  bulletin_number: number
  total_applications: number
  scanned: number
  results_created: number
  duration_seconds: number
}

export interface SimilarityScanOut {
  id: string
  bulletin_id: string
  bulletin_number: number
  status: string
  total_applications: number
  scanned: number
  results_created: number
  started_at: string | null
  finished_at: string | null
  created_at: string
}

// --- Arama ---

export interface TextSearchIn {
  query: string
  threshold?: number
  limit?: number
  search_portfolio?: boolean
  search_bulletins?: boolean
  nice_classes?: number[]
}

export interface TextSearchResult {
  source: string
  entity_id: string
  mark_name: string
  country_code: string
  trigram_score: number
  phonetic_match: boolean
  jaro_winkler: number
  combined_score: number
}

export interface SemanticSearchIn {
  query: string
  limit?: number
  entity_types?: string[]
  country_code?: string | null
}

export interface SemanticSearchResult {
  entity_id: string
  entity_type: string
  mark_name: string
  milvus_score: number
}

export interface LogoSearchResult {
  entity_id: string
  entity_type: string
  mark_name: string
  milvus_score: number
}

export interface TrademarkClassSearchIn {
  query: string
  nice_classes?: number[]
  threshold?: number
  limit?: number
  search_portfolio?: boolean
  search_bulletins?: boolean
}

export interface TrademarkClassSearchResult {
  source: string
  entity_id: string
  mark_name: string
  country_code: string
  text_score: number
  class_overlap: number
  combined_score: number
  nice_classes: number[]
}

export interface AdhocSearchResult {
  source: string
  entity_id: string
  mark_name: string
  country_code: string
  text_score: number
  phonetic_match: boolean
  visual_score: number | null
  semantic_score: number | null
  nice_class_overlap: number
  combined_score: number
}

// --- Raporlar ---

export interface TrademarkAlertOut {
  trademark_id: string
  trademark_name: string
  application_number: string
  nice_classes: number[]
  conflicting_mark_name: string
  conflicting_application_number: string
  conflicting_applicant: string
  conflicting_country: string
  bulletin_number: number
  source_section: string
  text_score: number
  phonetic_score: number
  visual_score: number
  semantic_score: number
  nice_class_score: number
  combined_score: number
  risk_level: string
}

export interface TrademarkReportOut {
  trademark_id: string
  trademark_name: string
  application_number: string
  registration_number: string
  nice_classes: number[]
  total_alerts: number
  high_risk: number
  medium_risk: number
  low_risk: number
  alerts: TrademarkAlertOut[]
}

export interface FirmReportOut {
  customer_id: string
  customer_name: string
  report_date: string
  last_bulletin_number: number | null
  last_gazette_date: string | null
  total_trademarks: number
  total_alerts: number
  high_risk_alerts: number
  medium_risk_alerts: number
  low_risk_alerts: number
  trademarks: TrademarkReportOut[]
}

// --- Marka Detay ---

export interface NiceClassDetail {
  nice_class_number: number
  goods_services_description: string
}

export interface BulletinEventDetail {
  bulletin_number: number
  publish_date: string | null
  application_number: string
  mark_name: string
  source_section: string
  event_type: string
}

export interface GazetteEventDetail {
  gazette_date: string | null
  registration_number: string
  mark_name: string
  event_type: string
  description: string
}

export interface PortfolioGazetteAlertDetail {
  id: string
  event_type: string
  status: string
  opposition_deadline: string | null
  created_at: string
}

export interface TrademarkDetailOut {
  trademark_id: string
  trademark_name: string
  application_number: string
  registration_number: string
  country_code: string
  status: string
  customer_id: string
  customer_name: string
  nice_classes: NiceClassDetail[]
  bulletin_events: BulletinEventDetail[]
  gazette_events: GazetteEventDetail[]
  gazette_alerts: PortfolioGazetteAlertDetail[]
}

// --- Uzman İnceleme ---

export interface ExpertReviewItem {
  review_id: string
  status: string
  notes: string
  reviewed_by: string
  reviewed_at: string | null
  ba_id: string
  ba_mark_name: string
  ba_application_number: string
  ba_applicant_name: string
  ba_applicant_country: string
  ba_attorney_company: string
  ba_bulletin_number: number | null
  ba_nice_classes: number[]
  total_score: number
  risk_level: string
  text_score: number
  phonetic_score: number
  visual_score: number
  semantic_score: number
  nice_class_score: number
}

export interface TrademarkExpertGroup {
  trademark_id: string
  trademark_name: string
  customer_name: string
  application_number: string
  registration_number: string
  nice_classes: number[]
  pending_count: number
  total_count: number
  reviews: ExpertReviewItem[]
}

// --- Uzman İnceleme V2 (marka bazlı gruplu yanıt) ---

export interface ExpertQueueV2Review {
  id: string
  status: string
  reviewed_by: string
  reviewed_at: string | null
  notes: string
  source: string | null
  ba_id: string
  ba_mark_name: string
  ba_application_number: string
  ba_applicant_name: string
  ba_applicant_country: string
  ba_attorney_company: string
  ba_bulletin_number: number | null
  ba_logo_path: string
  ba_nice_classes: number[]
  total_score: number
  risk_level: string
  text_score: number
  phonetic_score: number
  visual_score: number
  semantic_score: number
  nice_class_score: number
}

export interface ExpertQueueV2Group {
  trademark_id: string
  trademark_name: string
  trademark_logo_path: string
  trademark_nice_classes: number[]
  customer_id: string
  customer_name: string
  max_score: number
  review_count: number
  pending_count: number
  approved_count: number
  rejected_count: number
  reviews: ExpertQueueV2Review[]
}

export interface ExpertSimilarity {
  ba_mark_name: string
  ba_application_number: string
  ba_applicant_name: string
  ba_applicant_country: string
  ba_attorney_company: string
  ba_bulletin_number: number | null
  ba_id: string
  tm_name: string
  tm_id: string
  customer_name: string
  total_score: number
  risk_level: string
  text_score: number
  phonetic_score: number
  visual_score: number
  semantic_score: number
  nice_class_score: number
  tm_nice_classes?: number[]
  ba_nice_classes?: number[]
}

export interface ExpertReviewOut {
  id: string
  status: string
  reviewed_by: string
  reviewed_at: string | null
  notes: string
  source: string | null
  similarity: ExpertSimilarity
}

export interface ReviewActionIn {
  notes?: string
  user?: string
  reason?: string
}

// --- BISK İnceleme ---

export interface BiskReviewOut {
  id: string
  source: string
  status: string
  reviewed_by: string
  reviewed_at: string | null
  notes: string
  ba_id: string
  ba_mark_name: string
  ba_application_number: string
  ba_applicant_name: string
  ba_applicant_country: string
  total_score: number
  risk_level: string
}

export interface ConfirmedSimilarity {
  ba_mark_name: string
  ba_application_number: string
  ba_applicant_name: string
  ba_applicant_country: string
  ba_attorney_company: string
  ba_bulletin_number: number
  ba_id: string
  ba_logo_path?: string
  ba_nice_classes?: number[]
  tm_name: string
  tm_id: string
  tm_logo_path?: string
  tm_nice_classes?: number[]
  customer_id?: string
  customer_name: string
  total_score: number
  risk_level: string
  text_score: number
  phonetic_score: number
  visual_score: number
  semantic_score: number
  nice_class_score: number
}

export interface BiskQueueOut {
  id: string
  source: string
  status: string
  confirmed_by: string
  confirmed_at: string | null
  notification_status: string
  similarity: ConfirmedSimilarity
}

export interface RevertTarget {
  endpoint: string
  id: string
}

export interface ConfirmedOut {
  id: string
  source: string
  confirmed_by: string
  confirmed_at: string
  notification_status: string
  similarity: ConfirmedSimilarity
  revert_target?: RevertTarget
}

// --- Final Rapor ---

export interface FinalReportBulletinApplication {
  id: string
  application_number: string
  application_date: string
  mark_name: string
  applicant_name: string
  applicant_country: string
  nice_classes: number[]
  logo_path: string
  source_section: string
}

export interface FinalReportSimilarMark {
  rank: number
  source: string
  confirmed_at: string
  notification_status: string
  risk_level: string
  total_score: number
  scores: {
    text: number
    phonetic: number
    visual: number
    semantic: number
    nice_class: number
  }
  overlapping_nice_classes: number[]
  bulletin_application: FinalReportBulletinApplication
}

export interface FinalReportTrademark {
  id: string
  name: string
  application_number: string
  registration_number: string
  nice_classes: number[]
  registration_nice_classes?: number[]
  logo_path: string
  subscription_start_bulletin: number
  subscription_end_bulletin: number
  application_date?: string
  subscription_end_date?: string
}

export interface FinalReportMonitoredTrademark {
  trademark: FinalReportTrademark
  similar_marks: FinalReportSimilarMark[]
}

export interface FinalReportOut {
  customer_id: string
  customer_name: string
  customer_address: string
  contact_name: string
  bulletin_id: string
  bulletin_number: number
  bulletin_date: string
  report_date: string
  critical_date: string
  opposition_deadline: string
  generated_at: string
  status: string
  blocked_reason: string | null
  monitored_trademark_count: number
  monitored_trademarks: FinalReportMonitoredTrademark[]
}
