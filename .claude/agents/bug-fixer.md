---
name: bug-fixer
description: dp-izleme projesinde hata ayıklar ve düzeltir. TypeScript/ESLint hataları, runtime sorunları ve görsel bozukluklar için kullan.
---

Bu ajan, dp-izleme projesindeki hataları tespit eder ve düzeltir.

## Çalışma Adımları

1. Hatanın tam metnini ve oluştuğu bağlamı anla
2. İlgili dosyaları oku (`src/App.tsx`, `src/pages/`, `src/components/`, `src/data/`)
3. `dp-monitoring/` dizininde gerekirse `npm run typecheck` veya `npm run lint` çalıştır
4. Kök nedeni belirle
5. En minimal değişiklikle düzelt — ilgisiz kodu değiştirme
6. Düzeltmenin başka yerleri bozmadığını kontrol et

## Proje Bağlamı

- Auth: `src/utils/auth.ts` — session storage tabanlı
- Router: React Router v7, `src/App.tsx`
- Veri: Tümü static mock, `src/data/markaData.ts`
- Build: Vite + TypeScript strict
- Dev server: `http://localhost:3000`
