/* API katmanı — barrel export
   Kullanım:
     import { trademarksApi, similarityApi } from '../api'
     import type { TrademarkOut, TrademarkConflictOut } from '../api'
*/

export { coreApi }       from './core'
export type { BranchOut } from './core'
export { customersApi }  from './customers'
export { trademarksApi } from './trademarks'
export { bulletinsApi }  from './bulletins'
export { similarityApi } from './similarity'
export { monitoringApi } from './monitoring'
export { gazetteApi }    from './gazette'
export { reportingApi }  from './reporting'

export { API_BASE, ApiError, logoUrl, trademarkLogoUrl } from './client'

export type {
  /* Sayfalama */
  Paged,

  /* Müşteri */
  CustomerOut,
  CustomerIn,
  CustomerPatchIn,
  CustomerFilter,

  /* Marka */
  TrademarkClassOut,
  TrademarkOut,
  TrademarkIn,
  TrademarkPatchIn,
  TrademarkFilter,

  /* Çakışma */
  TrademarkConflictOut,
  TrademarkConflictFilter,

  /* Bülten */
  BulletinOut,
  BulletinFilter,
  PipelineTriggerOut,
  FetchTriggerOut,

  /* Bülten Başvurusu */
  BulletinApplicationOut,
  BulletinApplicationDetailOut,
  ApplicationHolderOut,
  BulletinApplicationFilter,
  BulletinApplicationSearchFilter,
  BulletinAnnotationOut,
  MadridNotificationOut,
  BulletinCorrectionOut,

  /* Benzerlik */
  ScoreBreakdown,
  SimilarityResultOut,
  SimilarityResultFilter,
  BulletinScanOut,
  SimilarityScanOut,
  BenzerlikArastirmasiTabloVerisi,

  /* Arama */
  TextSearchIn,
  TextSearchResult,
  SemanticSearchIn,
  SemanticSearchResult,
  LogoSearchResult,
  TrademarkClassSearchIn,
  TrademarkClassSearchResult,
  AdhocSearchResult,

  /* Raporlar */
  FirmReportOut,
  TrademarkAlertOut,
  TrademarkReportOut,
  TrademarkDetailOut,
  NiceClassDetail,
  BulletinEventDetail,
  GazetteEventDetail,
  PortfolioGazetteAlertDetail,

  /* Uzman / BISK İnceleme */
  ExpertReviewOut,
  ExpertSimilarity,
  ExpertReviewItem,
  TrademarkExpertGroup,
  ReviewActionIn,
  BiskReviewOut,
  BiskQueueOut,
  ConfirmedOut,
  ConfirmedSimilarity,

  /* Final Rapor */
  FinalReportOut,
  FinalReportMonitoredTrademark,
  FinalReportTrademark,
  FinalReportSimilarMark,

  /* İzleme Sözleşmeleri */
  MonitoringContractOut,
  MonitoringContractIn,
  MonitoringContractPatchIn,
  MonitoringContractFilter,
  MonitoringSubscriptionOut,

  /* Gazete Alarmları */
  PortfolioGazetteAlertOut,
  PortfolioGazetteAlertPatchIn,
  PortfolioGazetteAlertFilter,

  /* Portföy */
  PortfolioItemOut,
  PortfolioFirmOut,
  PortfolioFilter,

  /* Gazete */
  GazetteEntryOut,
  GazetteEntryFilter,
  TimelineOut,
  BulletinEventOut,
  GazetteEventOut,
  ApplicantProfileOut,
  ApplicantFileOut,
  CustomerFilesOut,
  CustomerTpIdOut,
} from './types'

export type {
  OverviewStats,
  BulletinStat,
  NiceClassStat,
  CountryStat,
  GazetteStat,
  GazetteEntryTypeStat,
  GazetteTrendItem,
  AgentPivotRow,
  AgentPivotOut,
} from './types/reporting'
