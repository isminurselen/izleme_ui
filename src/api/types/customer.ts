export interface CustomerOut {
  id: string
  name: string
  tax_id: string
  country_code: string
  email: string
  phone: string
  address: string
  branch?: { id: string; title: string } | null
}

export interface CustomerIn {
  name: string
  tax_id: string
  country_code?: string
  email?: string
  phone?: string
  address?: string
}

export interface CustomerPatchIn {
  name?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
  country_code?: string | null
}

export interface CustomerFilter {
  q?: string | null
  name?: string | null
  tax_id?: string | null
  country_code?: string[]
  branch_id?: string | null
  bulletin_id?: string | null
  sort?: string | null
  page?: number
  page_size?: number | null
}
