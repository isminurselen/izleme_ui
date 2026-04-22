/* ================================================================
   Reporting API tip tanımları
   Endpoint'ler response schema belirtmediği için,
   gerçek API yanıtlarına göre şekillendirilmiştir.
   ================================================================ */

/** GET /reporting/overview */
export interface OverviewStats {
  total_bulletins: number
  total_applications: number
  no_agent_count: number
  no_agent_pct: number
  with_logo_count: number
  total_annotations: number
  madrid_count: number
  unique_agents: number
  unique_countries: number
  total_gazettes: number
  total_gazette_entries: number
  gazette_ulusal_tescil: number
  gazette_madrid_tescil: number
  gazette_with_logo: number
  gazette_devir: number
  gazette_iptal: number
  [key: string]: unknown
}

/** GET /reporting/bulletins — her bülten satırı */
export interface BulletinStat {
  bulletin_number: number
  publish_date: string | null
  total: number
  with_agent: number
  no_agent: number
  with_logo: number
  ulusal: number
  madrid: number
  mahkeme: number
  [key: string]: unknown
}

/** GET /reporting/nice-classes */
export interface NiceClassStat {
  nice_class: number
  application_count: number
  share_pct: number
  [key: string]: unknown
}

/** GET /reporting/countries */
export interface CountryStat {
  country: string
  count: number
  [key: string]: unknown
}

/** GET /reporting/gazettes */
export interface GazetteStat {
  gazette_number: number
  publish_date: string | null
  total: number
  with_logo: number
  [key: string]: unknown
}

/** GET /reporting/gazettes/entry-types */
export interface GazetteEntryTypeStat {
  entry_type: string
  count: number
  [key: string]: unknown
}

/** GET /reporting/gazettes/trend */
export interface GazetteTrendItem {
  gazette_number: number
  national: number
  madrid: number
  cumulative: number
  [key: string]: unknown
}

/** GET /reporting/agents/pivot — her satır */
export interface AgentPivotRow {
  agent: string
  total: number
  counts: Record<string, number>
  [key: string]: unknown
}

/** GET /reporting/agents/pivot — tam yanıt */
export interface AgentPivotOut {
  bulletins: number[]
  rows: AgentPivotRow[]
}
