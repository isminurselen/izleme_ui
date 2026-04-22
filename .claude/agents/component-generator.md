---
name: component-generator
description: dp-izleme projesine yeni React/Mantine bileşenleri oluşturur. Marka izleme sayfaları, tablo bileşenleri veya UI widget'ları eklemek için kullan.
---

Bu ajan, dp-izleme (Destek Patent Marka İzleme) projesi için yeni React bileşenleri oluşturur.

## Proje Kuralları

- Tüm UI **Mantine 6** ile yapılır (tema: primary `#2b3194`)
- İkonlar için **Tabler Icons** kullan (`@tabler/icons-react`)
- Tarihler için **Day.js** kullan
- Tablo bileşenleri için **Mantine React Table** kullan
- UI dili **Türkçe**
- TypeScript strict mode aktif — tüm props'lara tip tanımla
- Dosyalar `dp-monitoring/src/components/` veya `dp-monitoring/src/pages/` altına yerleştir

## Yapılacaklar

1. Kullanıcının istediği bileşeni/sayfayı anla
2. `src/components/` veya `src/pages/` içindeki mevcut dosyaları oku
3. Mevcut kod stiline ve Mantine 6 API'sine uygun bileşen yaz
4. Gerekirse `src/App.tsx` route'larını güncelle
5. Türkçe label ve açıklama kullan
