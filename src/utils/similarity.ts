export const RISK_COLORS = {
  high: '#e03131',
  medium: '#f76707',
  low: '#37b24d',
} as const

export function toPercent(score: number): number {
  return Math.round((score > 1 ? score / 100 : score) * 100)
}

export function getRiskColor(riskLevel: string): string {
  const r = riskLevel?.toLowerCase()
  if (r === 'high'   || r?.includes('yüksek')) return RISK_COLORS.high
  if (r === 'medium' || r?.includes('orta'))   return RISK_COLORS.medium
  return RISK_COLORS.low
}

export function getRiskLabel(riskLevel: string): string {
  const r = riskLevel?.toLowerCase()
  if (r === 'high'   || r?.includes('yüksek')) return 'YÜKSEK'
  if (r === 'medium' || r?.includes('orta'))   return 'ORTA'
  return 'DÜŞÜK'
}

export function getSourceLabel(
  source: string,
  variant: 'approval' | 'detection' = 'approval',
): string {
  const s = (source ?? '').toLowerCase()
  if (s === 'auto' || s === 'auto_detected' || s.includes('oto')) {
    return variant === 'detection' ? 'Otomatik Tespit' : 'Oto Onay'
  }
  if (s === 'expert' || s.includes('uzman')) return 'Uzman Onayı'
  if (s === 'bisk')                          return 'BISK Onayı'
  return source ?? '-'
}
