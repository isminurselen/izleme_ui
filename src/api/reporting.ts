/* Reporting API servisleri
   GET /api/v1/reporting/overview
   GET /api/v1/reporting/bulletins
   GET /api/v1/reporting/nice-classes
   GET /api/v1/reporting/countries
   GET /api/v1/reporting/gazettes
   GET /api/v1/reporting/gazettes/entry-types
   GET /api/v1/reporting/gazettes/trend
   GET /api/v1/reporting/agents/pivot
*/

import { get } from './client.ts'
import type {
  OverviewStats,
  BulletinStat,
  NiceClassStat,
  CountryStat,
  GazetteStat,
  GazetteEntryTypeStat,
  GazetteTrendItem,
  AgentPivotOut,
} from './types/reporting.ts'
import type { FinalReportOut } from './types/similarity.ts'

export const reportingApi = {
  /** Platform geneli özet metrikler */
  overview(): Promise<OverviewStats> {
    return get('/reporting/overview')
  },

  /** Bülten bazında istatistikler */
  bulletins(): Promise<BulletinStat[]> {
    return get('/reporting/bulletins')
  },

  /** Nice sınıf başvuru dağılımı */
  niceClasses(params: { bulletin_number?: number } = {}): Promise<NiceClassStat[]> {
    return get('/reporting/nice-classes', params as Record<string, unknown>)
  },

  /** Başvurucu ülke dağılımı */
  countries(params: { bulletin_number?: number } = {}): Promise<CountryStat[]> {
    return get('/reporting/countries', params as Record<string, unknown>)
  },

  /** Gazete bazında istatistikler */
  gazettes(): Promise<GazetteStat[]> {
    return get('/reporting/gazettes')
  },

  /** Gazete kayıt tipi dağılımı */
  gazetteEntryTypes(params: { gazette_number?: number } = {}): Promise<GazetteEntryTypeStat[]> {
    return get('/reporting/gazettes/entry-types', params as Record<string, unknown>)
  },

  /** Gazete bazında tescil sayısı trendi */
  gazetteTrend(): Promise<GazetteTrendItem[]> {
    return get('/reporting/gazettes/trend')
  },

  /** Vekil firma pivot tablosu */
  agentsPivot(params: { top_n?: number } = {}): Promise<AgentPivotOut> {
    return get('/reporting/agents/pivot', params as Record<string, unknown>)
  },

  /** Firma + bülten bazlı nihai rapor */
  firmBulletinFinalReport(customerId: string, bulletinId: string): Promise<FinalReportOut> {
    return get(`/reporting/firm/${customerId}/bulletin/${bulletinId}/final`)
  },
}
