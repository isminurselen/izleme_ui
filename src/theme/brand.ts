/**
 * Marka rengi sabitleri — hem inline sx hem non-Mantine alanlar (PDF, SVG)
 * için kaynak. MantineProvider `theme.colors.brand[X]` ile senkron tutulmalı
 * (bkz. src/main.tsx).
 *
 * Mantine bileşenlerinde tercih edilen kullanım:
 *   color="brand.9"     // 10-stop scale index
 *   c="brand.9"
 *   bg="brand.0"
 *
 * Inline sx ya da non-Mantine DOM'da hex gerektiğinde bu sabitler kullanılsın:
 *   sx={{ backgroundColor: BRAND_PRIMARY }}
 */
export const BRAND = {
  /** Ana koyu lacivert — primary CTA, başlık, link */
  primary:       '#2A2459', // theme.colors.brand[9]
  /** Hover koyulaşmış primary */
  primaryHover:  '#3B3570', // theme.colors.brand[8]
  /** Açık arka plan — menu hover, vurgu */
  light:         '#EEEDF7',
  /** Varsayılan 1px outline (yarı saydam) */
  borderSoft:    'rgba(42, 36, 89, 0.5)',
  /** Dashboard ve card arka planı */
  pageBg:        '#f5f6fa',
} as const

/** Risk seviyeleri — similarity.ts ile senkron */
export const RISK = {
  high:   '#e03131',
  medium: '#f76707',
  low:    '#37b24d',
} as const
