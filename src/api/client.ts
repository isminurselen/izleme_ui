/* ============================================================
   HTTP İstemci — native fetch tabanlı
   Base URL: https://marka-izleme.destekpatent.local/api/v1
   ============================================================ */

export const API_BASE = '/api/v1'

/** Logo/proxy URL'leri için tam adres üretir (JWT gerektirmeyen endpoint'ler) */
export const logoUrl = (applicationId: string) =>
  `${API_BASE}/bulletins/logo/${applicationId}`

export const trademarkLogoUrl = (trademarkId: string) =>
  `${API_BASE}/trademarks/${trademarkId}/logo`

/* ---------- Hata sınıfı ---------- */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly detail: string,
  ) {
    super(`API ${status}: ${detail}`)
    this.name = 'ApiError'
  }
}

/* ---------- Query param serileştirme ---------- */
/**
 * Filtre objesini URLSearchParams'a dönüştürür.
 * Dizi değerleri tekrarlı parametre olarak eklenir:
 *   { status: ['active', 'pending'] } → ?status=active&status=pending
 * null/undefined değerler atlanır.
 */
export function buildParams(filters: Record<string, unknown>): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value == null) continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item != null) params.append(key, String(item))
      }
    } else {
      params.append(key, String(value))
    }
  }
  return params
}

/* ---------- Generic request ---------- */
async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
    ...init,
  })

  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body?.detail ?? body?.message ?? JSON.stringify(body)
    } catch {
      // json parse başarısızsa statusText kullan
    }
    throw new ApiError(res.status, detail)
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

/* ---------- HTTP yardımcıları ---------- */
export function get<T>(path: string, filters?: Record<string, unknown>): Promise<T> {
  const qs = filters ? buildParams(filters).toString() : ''
  return request<T>(qs ? `${path}?${qs}` : path)
}

export function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: body != null ? JSON.stringify(body) : undefined,
  })
}

export function postForm<T>(path: string, formData: FormData, queryParams?: Record<string, unknown>): Promise<T> {
  const qs = queryParams ? buildParams(queryParams).toString() : ''
  const url = qs ? `${path}?${qs}` : path
  // Content-Type header'ı FormData için browser'ın otomatik ayarlamasına bırak
  return request<T>(url, {
    method: 'POST',
    headers: {},
    body: formData,
  })
}

export function patch<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'PATCH',
    body: body != null ? JSON.stringify(body) : undefined,
  })
}

export function del<T = void>(path: string): Promise<T> {
  return request<T>(path, { method: 'DELETE' })
}
