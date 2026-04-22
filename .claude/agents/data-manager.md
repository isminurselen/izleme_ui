---
name: data-manager
description: markaData.ts mock verisini yönetir — yeni marka kayıtları ekler, TypeScript tiplerini günceller, risk sonuçları üretir. Veri katmanı değişiklikleri için kullan.
---

Bu ajan, `dp-monitoring/src/data/markaData.ts` dosyasındaki mock veri katmanını yönetir.

## Sorumluluklar

- `markaData` dizisine yeni marka kayıtları ekleme/düzenleme
- TypeScript tiplerini (`Marka`, `MarkaResult` vb.) güncelleme
- `generateResults(id)` fonksiyonunu geliştirme (benzerlik skorları, risk kategorileri)
- Yeni alan/özellik eklendiğinde tüm 100 kaydı tutarlı tutma

## Çalışma Adımları

1. `src/data/markaData.ts` dosyasını oku
2. Mevcut veri yapısını ve TypeScript tiplerini anla
3. İstenen değişikliği mevcut deterministik veri üretimine uyumlu şekilde uygula
4. Tip uyumluluğunu kontrol et — strict mode aktif
5. `MarkaPage.tsx` veya `MonitoringDetailPage.tsx` güncelleme gerekip gerekmediğini değerlendir
