/**
 * Türkçe karakter-duyarlı arama normalizasyonu.
 * Büyük İ/I ve küçük ı/i/ş/ğ/ü/ö/ç harflerini ASCII karşılıklarına indirger,
 * tüm stringi küçük harfe çevirir. Backend'in search endpoint'leri lookup için
 * aynı normalizasyonu uyguladığından eşleşme sağlanır.
 */
export function normalizeTr(s: string): string {
  return s
    .replace(/İ/g, 'i').replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
}
