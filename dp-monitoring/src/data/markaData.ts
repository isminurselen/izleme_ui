/* Paylaşılan tip ve mock veri — MarkaPage + MonitoringDetailPage tarafından kullanılır */

export interface MarkaRow {
  id: number
  referansNo: string
  basvuruNo: string
  izlenecekMarkaAdi: string
  markaOrnegi: string
  markaAdi: string
  siniflar: string
  izlemeTuru: string
  firma: string
  satisBolgesi: string
  baslangicTarihi: string
  bitisTarihi: string
  baslangicKitapNo: string
  bitisKitapNo: string
  projeDurumu: string
  workcubeAvanslar: string
}

export const STATUS_COLORS: Record<string, string> = {
  Aktif: 'green',
  Pasif: 'gray',
  Beklemede: 'yellow',
  İptal: 'red',
  Tamamlandı: 'blue',
}

/* ---------- Sabitler ---------- */
export const FIRMS = [
  'Arçelik A.Ş.', 'Türk Telekom A.Ş.', 'Koç Holding A.Ş.', 'Vestel A.Ş.',
  'Migros Ticaret A.Ş.', 'Turkcell İletişim A.Ş.', 'Zorlu Holding A.Ş.',
  'Enka İnşaat A.Ş.', 'Anadolu Grubu Holding', 'Yıldız Holding A.Ş.',
]
export const NAMES = [
  'ARCA', 'TEKNO', 'VESTA', 'PRIMO', 'ALPHA',
  'BETA', 'NOVA', 'STAR', 'PLUS', 'MAX',
]
export const SUFFIXES = ['A.Ş.', 'Ltd. Şti.', 'Holding', 'Grup']

const REGIONS = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Türkiye Geneli', 'Uluslararası']
const STATUSES = ['Aktif', 'Pasif', 'Beklemede', 'İptal', 'Tamamlandı']
const MONITOR_TYPES = ['Benzerlik', 'Aynılık', 'Fonetik Benzerlik', 'Görsel Benzerlik']
const CLASSES = ['1, 2, 3', '5, 10', '25, 35', '9, 42', '30, 31, 32', '41', '35']
const MONITOR_LABELS = ['İZLEME', 'MARKA', 'LOGO', 'ÜRÜN']

/** Deterministic seçim — Math.random() kullanmaz, her yüklemede aynı veriyi üretir */
const pick = (arr: string[], seed: number) => arr[Math.abs(seed) % arr.length]
const pad = (n: number, len = 2) => String(n).padStart(len, '0')

const buildRow = (idx: number): MarkaRow => {
  const year = 2022 + (idx % 3)
  const month = pad((idx % 12) + 1)
  const day = pad(((idx * 7) % 28) + 1)
  const endYear = year + 1 + (idx % 3)
  const brand = pick(NAMES, idx * 3)
  const kitapStart = 100 + idx
  return {
    id: idx,
    referansNo: `DP-${year}-${pad(idx, 4)}`,
    basvuruNo: `${year}/${pad((idx * 9876) % 999999, 6)}`,
    izlenecekMarkaAdi: `${brand} ${pick(MONITOR_LABELS, idx * 2)}`,
    markaOrnegi: `${brand.toLowerCase()}_ornegi`,
    markaAdi: `${brand} ${pick(SUFFIXES, idx)}`,
    siniflar: pick(CLASSES, idx * 5),
    izlemeTuru: pick(MONITOR_TYPES, idx * 7),
    firma: pick(FIRMS, idx * 11),
    satisBolgesi: pick(REGIONS, idx * 13),
    baslangicTarihi: `${day}.${month}.${year}`,
    bitisTarihi: `${day}.${month}.${endYear}`,
    baslangicKitapNo: String(kitapStart),
    bitisKitapNo: String(kitapStart + (idx % 50)),
    projeDurumu: pick(STATUSES, idx * 17),
    workcubeAvanslar: String((idx * 1234) % 10000),
  }
}

export const MARKA_DATA: MarkaRow[] = Array.from({ length: 100 }, (_, i) => buildRow(i + 1))

/* ---------- İzleme sonuçları ---------- */
export type RiskSeviyesi = 'YÜKSEK RİSK' | 'ORTA RİSK' | 'DÜŞÜK RİSK'

export interface MonitoringResult {
  id: number
  markaAdi: string
  musteri: string
  basvuruNo: string
  riskSeviyesi: RiskSeviyesi
  sinifBenzerlik: number
  malBenzerlik: number
  gorselBenzerlik: number
  durum: 'Benzer' | 'Değil' | null
}

const RISK_LEVELS: RiskSeviyesi[] = ['YÜKSEK RİSK', 'ORTA RİSK', 'DÜŞÜK RİSK']

const RISK_RANGES: Record<RiskSeviyesi, [number, number]> = {
  'YÜKSEK RİSK': [72, 97],
  'ORTA RİSK': [42, 71],
  'DÜŞÜK RİSK': [8, 41],
}

const inRange = (seed: number, [min, max]: [number, number]) =>
  min + (Math.abs(seed) % (max - min))

export const generateResults = (markaId: number): MonitoringResult[] => {
  const count = 4 + (markaId % 6)
  return Array.from({ length: count }, (_, i) => {
    const risk = RISK_LEVELS[(markaId * 3 + i * 7) % 3]
    const range = RISK_RANGES[risk]
    return {
      id: i + 1,
      markaAdi: `${pick(NAMES, markaId * 3 + i * 7)} ${pick(SUFFIXES, markaId + i)}`,
      musteri: pick(FIRMS, markaId * 2 + i * 3),
      basvuruNo: `${2020 + ((markaId + i) % 4)}/${pad((markaId * 1234 + i * 567) % 999999, 6)}`,
      riskSeviyesi: risk,
      sinifBenzerlik: inRange(markaId * 17 + i * 31, range),
      malBenzerlik: inRange(markaId * 13 + i * 23, range),
      gorselBenzerlik: inRange(markaId * 11 + i * 19, range),
      durum: i % 3 === 0 ? 'Benzer' : i % 3 === 1 ? 'Değil' : null,
    }
  })
}

export const RISK_BADGE_COLORS: Record<RiskSeviyesi, string> = {
  'YÜKSEK RİSK': 'red',
  'ORTA RİSK': 'orange',
  'DÜŞÜK RİSK': 'green',
}
