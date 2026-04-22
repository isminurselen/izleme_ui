import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MantineProvider, type MantineThemeOverride } from '@mantine/core'
import './index.css'
import App from './App.tsx'

const theme: MantineThemeOverride = {
  colorScheme: 'light',
  primaryColor: 'brand',
  colors: {
    brand: [
      '#f0eff7',
      '#dddbe9',
      '#c4c1d9',
      '#aaa7c8',
      '#918db7',
      '#7773a6',
      '#615d91',
      '#4e4a7c',
      '#3B3570',
      '#2A2459',
    ],
  },
  fontFamily: "'Figtree', system-ui, -apple-system, sans-serif",
  fontFamilyMonospace: "'Figtree', monospace",
  headings: {
    fontFamily: "'Figtree', system-ui, -apple-system, sans-serif",
    fontWeight: '400',
  },
  defaultRadius: 'md',
  black: '#2A2459',
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MantineProvider theme={theme} withGlobalStyles withNormalizeCSS>
        <App />
      </MantineProvider>
    </BrowserRouter>
  </StrictMode>,
)
