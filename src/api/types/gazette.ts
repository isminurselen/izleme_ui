// --- Gazete Kayıtları ---

export interface GazetteEntryOut {
  id: string
  registration_number: string
  mark_name: string
  applicant_name: string
  applicant_tp_id: string
  country_code: string
  status: string
  event_type: string
  gazette_date: string | null
  nice_classes: number[]
  created_at: string
}

export interface GazetteEntryFilter {
  q?: string | null
  applicant_tp_id?: string | null
  event_type?: string | null
  status?: string | null
  gazette_date_from?: string | null
  gazette_date_to?: string | null
  sort?: string | null
  page?: number
  page_size?: number | null
}

// --- Timeline ---

export interface BulletinEventOut {
  bulletin_number: number
  publish_date: string | null
  application_number: string
  mark_name: string
  source_section: string
  event_type: string
  applicant_name: string
}

export interface GazetteEventOut {
  gazette_date: string | null
  registration_number: string
  mark_name: string
  event_type: string
  applicant_name: string
  description: string
}

export interface TimelineOut {
  trademark_id: string
  trademark_name: string
  application_number: string
  registration_number: string
  customer_name: string
  bulletin_events: BulletinEventOut[]
  gazette_events: GazetteEventOut[]
}

// --- Başvuran Profili ---

export interface ApplicantFileOut {
  id: string
  tp_id: string
  applicant_name: string
  file_type: string
  file_date: string | null
  description: string
}

export interface ApplicantProfileOut {
  tp_id: string
  name: string
  address: string
  country: string
  files: ApplicantFileOut[]
}

export interface CustomerFilesOut {
  customer_id: string
  customer_name: string
  files: ApplicantFileOut[]
}

export interface CustomerTpIdOut {
  tp_id: string
  applicant_name: string
  trademark_count: number
}
