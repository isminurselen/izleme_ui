export interface BulletinOut {
  id: string
  source: string
  publication_type: string
  bulletin_number: number
  publish_date: string | null
  status: string
  file_path: string
  total_application_count: number
  total_annotation_count: number
  total_correction_count: number
}

export interface BulletinFilter {
  source?: string | null
  status?: string | null
  publication_type?: string | null
  bulletin_number_min?: number | null
  bulletin_number_max?: number | null
  publish_date_from?: string | null
  publish_date_to?: string | null
  sort?: string | null
  page?: number
  page_size?: number | null
}

export interface PipelineTriggerOut {
  workflow_id: string
  bulletin_number: number
  message: string
}

export interface FetchTriggerOut {
  message: string
  bulletin_number: number
  ceph_key: string
}

export interface ApplicationHolderOut {
  holder_order: number
  name: string
  address: string
  country: string
  tp_id: string
}

export interface BulletinApplicationOut {
  id: string
  application_number: string
  application_date: string | null
  mark_name: string
  source_section: string
  nice_classes: unknown[]
  vienna_class_code: string
  attorney_name: string
  applicant_name: string
  applicant_country: string
}

export interface BulletinApplicationDetailOut {
  id: string
  bulletin_id: string
  bulletin_number: number
  application_number: string
  application_date: string | null
  source_section: string
  mark_name: string
  mark_transliteration: string
  nice_classes: unknown[]
  vienna_class_code: string
  goods_services: string
  excluded_goods_services: unknown[]
  attorney_name: string
  attorney_company: string
  logo_path: string
  holders: ApplicationHolderOut[]
  applicant_name: string
  applicant_address: string
  applicant_country: string
  applicant_tp_id: string
}

export interface BulletinApplicationFilter {
  q?: string | null
  mark_name?: string | null
  applicant_name?: string | null
  attorney_name?: string | null
  application_date_from?: string | null
  application_date_to?: string | null
  source_section?: string[]
  applicant_country?: string[]
  nice_classes?: number[]
  nice_classes_mode?: 'any' | 'all'
  sort?: string | null
  page?: number
  page_size?: number | null
}

export interface BulletinApplicationSearchFilter extends BulletinApplicationFilter {
  bulletin_number_min?: number | null
  bulletin_number_max?: number | null
}

export interface BulletinAnnotationOut {
  id: string
  annotation_type: string
  application_number: string
  mark_name: string
  annotation_date: string | null
  description: string
}

export interface MadridNotificationOut {
  id: string
  notification_type: string
  international_registration_number: string
  mark_name: string
  notification_date: string | null
  holder_name: string
  country_codes: string[]
}

export interface BulletinCorrectionOut {
  id: string
  correction_type: string
  application_number: string
  mark_name: string
  original_bulletin_number: number | null
  description: string
}
