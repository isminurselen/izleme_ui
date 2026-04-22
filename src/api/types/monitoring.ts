// --- İzleme Sözleşmeleri ---

export interface MonitoringContractOut {
  id: string
  contract_ref: string
  customer_id: string
  customer_name: string
  trademark_id: string
  trademark_name: string
  application_number: string
  status: string
  rejection_reason: string
  alert_email: string
  countries: string[]
  notes: string
  approved_at: string | null
  approved_by: string
  created_at: string
  updated_at: string
}

export interface MonitoringContractIn {
  contract_ref: string
  customer_id: string
  trademark_id: string
  application_number?: string
  alert_email?: string
  countries?: string[]
  notes?: string
  external_data?: Record<string, unknown>
}

export interface MonitoringContractPatchIn {
  alert_email?: string | null
  countries?: string[] | null
  notes?: string | null
}

export interface MonitoringContractFilter {
  q?: string | null
  customer_id?: string | null
  trademark_id?: string | null
  status?: string[]
  sort?: string | null
  page?: number
  page_size?: number | null
}

export interface MonitoringSubscriptionOut {
  id: string
  contract_id: string
  contract_ref: string
  start_bulletin_no: number
  end_bulletin_no: number
  renewal_reminder_at: number
  bulletins_processed: number
  status: string
  created_at: string
  updated_at: string
}

// --- Portföy Gazete Alarmları ---

export interface PortfolioGazetteAlertOut {
  id: string
  trademark_id: string
  trademark_name: string
  gazette_entry_id: string
  event_type: string
  status: string
  opposition_deadline: string | null
  escalation_level: number
  escalated_at: string | null
  bitrix_deal_id: string
  created_at: string
  updated_at: string
}

export interface PortfolioGazetteAlertPatchIn {
  status?: string | null
  escalation_level?: number | null
}

export interface PortfolioGazetteAlertFilter {
  trademark_id?: string | null
  status?: string[]
  event_type?: string | null
  sort?: string | null
  page?: number
  page_size?: number | null
}

// --- Portföy ---

export interface PortfolioItemOut {
  trademark_id: string
  trademark_name: string
  customer_id: string
  customer_name: string
  application_number: string
  contract_ref: string
  countries: string[]
  approved_at: string | null
}

export interface PortfolioFirmOut {
  id: string
  name: string
}

export interface PortfolioFilter {
  q?: string | null
  customer_id?: string | null
  country_code?: string[]
  sort?: string | null
  page?: number
  page_size?: number | null
}
