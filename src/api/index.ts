/* API katmanı — barrel export
   Kullanım:
     import { trademarksApi, similarityApi } from '../api'
     import type { TrademarkOut, TrademarkConflictOut } from '../api'
*/

export { coreApi }       from './core.ts'
export type { BranchOut } from './core.ts'
export { customersApi }  from './customers.ts'
export { trademarksApi } from './trademarks.ts'
export { bulletinsApi }  from './bulletins.ts'
export { similarityApi } from './similarity.ts'
export { monitoringApi } from './monitoring.ts'
export { gazetteApi }    from './gazette.ts'
export { reportingApi }  from './reporting.ts'

export { API_BASE, ApiError, logoUrl, trademarkLogoUrl } from './client.ts'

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
  ExpertQueueV2Group,
  ExpertQueueV2Review,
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
} from './types/reporting.ts'
