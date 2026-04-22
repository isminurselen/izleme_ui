import type { CustomerOut } from './customer.ts'

export interface TrademarkClassOut {
  id: string
  nice_class_number: number
  goods_services_description: string
}

export interface TrademarkOut {
  id: string
  customer_id: string
  name: string
  transliteration: string
  description: string
  name_normalized: string
  soundex_code: string
  metaphone_code: string
  registration_number: string
  application_number: string
  country_code: string
  status: string
  nice_classes: TrademarkClassOut[]
  customer: CustomerOut
}

export interface TrademarkIn {
  customer_id: string
  name: string
  transliteration?: string
  description?: string
  registration_number?: string
  application_number?: string
  registration_date?: string | null
  country_code?: string
  status?: string
  nice_classes?: { nice_class_number: number; goods_services_description: string }[]
}

export interface TrademarkPatchIn {
  name?: string | null
  description?: string | null
  status?: string | null
  registration_number?: string | null
  registration_date?: string | null
}

export interface TrademarkFilter {
  customer_id?: string | null
  q?: string | null
  registration_number?: string | null
  application_number?: string | null
  status?: string[]
  country_code?: string[]
  nice_classes?: number[]
  nice_classes_mode?: 'any' | 'all'
  sort?: string | null
  page?: number
  page_size?: number | null
}

export interface TrademarkConflictOut {
  result_id: string
  bulletin_application_id: string
  application_number: string
  mark_name: string
  applicant_name: string
  applicant_country: string
  bulletin_number: number
  source_section: string
  total_score: number
  risk_level: string
  text_score: number
  phonetic_score: number
  nice_class_score: number
}

export interface TrademarkConflictFilter {
  risk_level?: string[]
  total_score_min?: number | null
  total_score_max?: number | null
  bulletin_number?: number | null
  sort?: string | null
  page?: number
  page_size?: number | null
}
