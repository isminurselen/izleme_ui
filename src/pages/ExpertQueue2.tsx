import { useState, useRef, useEffect } from 'react'
import { Box, Text, Button, Group, Stack, Paper, Select, Loader, Table, Pagination } from '@mantine/core'
import { IconChevronLeft, IconChevronRight, IconSearch, IconBuilding } from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import { coreApi, customersApi, trademarksApi } from '../api'
import { useBulletin } from '../context/BulletinContext.tsx'
import type { BranchOut, CustomerOut, TrademarkOut } from '../api'
import ReviewCard from '../components/ReviewCard.tsx'
import type { ReviewItem } from '../components/ReviewCard.tsx'

const FIRMA_PAGE_SIZE = 20

const normalize = (s: string) =>
  s
    .replace(/İ/g, 'i').replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')


const DUMMY_ITEMS: ReviewItem[] = [
  {
    id: '1',
    portfolyoMarka: 'LOGOMAX ULTRA',
    portfolyoMusteri: 'ABC Ticaret Anonim Sirketi',
    portfolyoBasvuru: '2013/89999',
    portfolyoNiceClasses: [10, 20, 30],
    rakipMarka: 'TORKU GIDA',
    rakipMusteri: 'XYZ Gida Sanayi A.S.',
    rakipBasvuru: '2023/12345',
    rakipNiceClasses: [10, 20, 30],
    riskLevel: 'ORTA',
    riskScore: 69,
    scores: { metin: 91, fonetik: 91, gorsel: 91, semantik: 91, niceSinif: 91 },
    status: 'pending',
  },
  {
    id: '2',
    portfolyoMarka: 'LOGOMAX PRO',
    portfolyoMusteri: 'ABC Ticaret Anonim Sirketi',
    portfolyoBasvuru: '2015/45678',
    portfolyoNiceClasses: [5, 10, 35],
    rakipMarka: 'LOGOPRO MARKET',
    rakipMusteri: 'DEF Ticaret Ltd. Sti.',
    rakipBasvuru: '2022/67890',
    rakipNiceClasses: [5, 10, 35],
    riskLevel: 'DÜŞÜK',
    riskScore: 85,
    scores: { metin: 85, fonetik: 78, gorsel: 62, semantik: 90, niceSinif: 100 },
    status: 'pending',
  },
  {
    id: '3',
    portfolyoMarka: 'LOGOMAX STANDARD',
    portfolyoMusteri: 'DEF Kimya Anonim Sirketi',
    portfolyoBasvuru: '2018/11223',
    portfolyoNiceClasses: [3, 21],
    rakipMarka: 'LOGOSTAND PLUS',
    rakipMusteri: 'GHI Kozmetik A.S.',
    rakipBasvuru: '2024/33445',
    rakipNiceClasses: [3, 21],
    riskLevel: 'DÜŞÜK',
    riskScore: 42,
    scores: { metin: 42, fonetik: 38, gorsel: 55, semantik: 40, niceSinif: 100 },
    status: 'pending',
  },
  {
    id: '4',
    portfolyoMarka: 'LOGOMAX ELITE',
    portfolyoMusteri: 'ABC Ticaret Anonim Sirketi',
    portfolyoBasvuru: '2020/99887',
    portfolyoNiceClasses: [25, 35],
    rakipMarka: 'ELITE LOGO STORE',
    rakipMusteri: 'JKL Tekstil San. Tic. A.S.',
    rakipBasvuru: '2021/55667',
    rakipNiceClasses: [25, 35],
    riskLevel: 'ORTA',
    riskScore: 71,
    scores: { metin: 73, fonetik: 68, gorsel: 80, semantik: 65, niceSinif: 100 },
    status: 'pending',
  },
]

const QUEUE_META = {
  markaAdi: 'LOGONOVA',
  firma: 'FIRMA Anonim Sirketi',
  currentIndex: 3,
  total: 12,
}

const INPUT_STYLES = {
  input: {
    borderColor: 'rgba(42, 36, 89, 0.5)',
    '&:focus': { borderColor: 'rgba(42, 36, 89, 0.5)' },
  },
}


export default function ExpertQueue2() {
  const { selectedId: bulletinId } = useBulletin()
  const [items, setItems] = useState<ReviewItem[]>(DUMMY_ITEMS)

  const [branchId,      setBranchId]      = useState('')
  const [branchLabel,   setBranchLabel]   = useState('')
  const [branchOptions, setBranchOptions] = useState<BranchOut[]>([])
  const [branchLoading, setBranchLoading] = useState(false)
  const branchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [firmaId,      setFirmaId]      = useState<string | null>(null)
  const [firmaOptions, setFirmaOptions] = useState<CustomerOut[]>([])
  const [firmaLoading, setFirmaLoading] = useState(false)
  const firmaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [markaId,      setMarkaId]      = useState<string | null>(null)
  const [markaOptions, setMarkaOptions] = useState<TrademarkOut[]>([])
  const [markaLoading, setMarkaLoading] = useState(false)
  const markaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [firmaList,        setFirmaList]        = useState<CustomerOut[]>([])
  const [firmaListLoading, setFirmaListLoading] = useState(false)
  const [firmaListPage,    setFirmaListPage]    = useState(1)
  const [firmaListPages,   setFirmaListPages]   = useState(1)
  const [firmaListTotal,   setFirmaListTotal]   = useState(0)

  useEffect(() => {
    if (!branchId) {
      setFirmaList([])
      setFirmaListPage(1)
      setFirmaListPages(1)
      setFirmaListTotal(0)
      return
    }
    let cancelled = false
    setFirmaListLoading(true)
    customersApi.list({
      page: firmaListPage,
      page_size: FIRMA_PAGE_SIZE,
      ...(bulletinId ? { bulletin_id: bulletinId } : {}),
    } as Parameters<typeof customersApi.list>[0])
      .then((res) => {
        if (cancelled) return
        setFirmaList(res.items ?? [])
        setFirmaListTotal(res.count ?? 0)
        setFirmaListPages(res.pages ?? 1)
      })
      .catch(() => { if (!cancelled) setFirmaList([]) })
      .finally(() => { if (!cancelled) setFirmaListLoading(false) })
    return () => { cancelled = true }
  }, [branchId, bulletinId, firmaListPage])

  const handleBranchSearch = (query: string) => {
    if (branchDebounceRef.current) clearTimeout(branchDebounceRef.current)
    branchDebounceRef.current = setTimeout(async () => {
      setBranchLoading(true)
      try {
        const res = await coreApi.listBranches({ q: normalize(query), page_size: 10 })
        setBranchOptions(res.items ?? [])
      } catch { setBranchOptions([]) }
      finally { setBranchLoading(false) }
    }, 600)
  }

  const handleFirmaSearch = (query: string) => {
    if (firmaDebounceRef.current) clearTimeout(firmaDebounceRef.current)
    firmaDebounceRef.current = setTimeout(async () => {
      setFirmaLoading(true)
      try {
        const res = await customersApi.list({ q: normalize(query), page_size: 5 })
        setFirmaOptions(res.items ?? [])
      } catch { setFirmaOptions([]) }
      finally { setFirmaLoading(false) }
    }, 1000)
  }

  const handleMarkaSearch = (query: string) => {
    if (markaDebounceRef.current) clearTimeout(markaDebounceRef.current)
    markaDebounceRef.current = setTimeout(async () => {
      setMarkaLoading(true)
      try {
        const res = await trademarksApi.list({
          q: normalize(query),
          page_size: 5,
          ...(firmaId ? { customer_id: firmaId } : {}),
        })
        setMarkaOptions(res.items ?? [])
      } catch { setMarkaOptions([]) }
      finally { setMarkaLoading(false) }
    }, 1000)
  }

  const bekliyor    = items.filter((i) => i.status === 'pending').length
  const benzer      = items.filter((i) => i.status === 'benzer').length
  const benzerDegil = items.filter((i) => i.status === 'benzer_degil').length
  const total       = items.length
  const progressPct = total > 0 ? ((benzer + benzerDegil) / total) * 100 : 0

  const handleBenzer = (id: string) =>
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, status: 'benzer' } : i))

  const handleBenzerDegil = (id: string) =>
    setItems((prev) => prev.map((i) => i.id === id ? { ...i, status: 'benzer_degil' } : i))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: `calc(100vh - ${FOOTER_HEIGHT}px)`, paddingTop: HEADER_HEIGHT, backgroundColor: '#f8f9fa', overflow: 'hidden' }}>

      {/* Filter bar */}
      <Box sx={{ backgroundColor: '#fff', borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)', padding: '10px 24px', flexShrink: 0 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <Select placeholder="Sube ara..." icon={branchLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm" radius="md" searchable limit={10} onSearchChange={handleBranchSearch}
            value={branchId || null}
            onChange={(val) => { const sel = branchOptions.find((b) => b.id === val); setBranchId(val ?? ''); setBranchLabel(sel?.title ?? ''); setFirmaListPage(1) }}
            data={branchOptions.map((b) => ({ value: b.id, label: b.title }))}
            filter={() => true} nothingFound={!branchLoading ? 'Sonuc bulunamadi' : ''} withinPortal styles={INPUT_STYLES} />
          <Select placeholder="Firma" icon={firmaLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm" radius="md" searchable clearable limit={5} onSearchChange={handleFirmaSearch}
            value={firmaId}
            onChange={(val) => { setFirmaId(val); setMarkaId(null); setMarkaOptions([]) }}
            data={firmaOptions.map((c) => ({ value: c.id, label: c.name }))}
            filter={() => true} nothingFound={!firmaLoading ? 'Sonuc bulunamadi' : ''} withinPortal styles={INPUT_STYLES} />
          <Select placeholder="Marka" icon={markaLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm" radius="md" searchable clearable limit={5} onSearchChange={handleMarkaSearch}
            value={markaId} onChange={(val) => setMarkaId(val)}
            data={markaOptions.map((t) => ({ value: t.id, label: t.name }))}
            filter={() => true} nothingFound={!markaLoading ? 'Sonuc bulunamadi' : ''} withinPortal styles={INPUT_STYLES} />
        </Box>
      </Box>

      {/* Firms table */}
      {branchId && (
        <Box sx={{ backgroundColor: '#fff', borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
          <Group spacing={8} align="center" sx={{ padding: '10px 24px 6px', borderBottom: '1px solid rgba(42, 36, 89, 0.12)' }}>
            <IconBuilding size={16} color="#2a2459" />
            <Text sx={{ fontSize: 13, fontWeight: 700, color: '#2a2459' }}>{branchLabel || 'Secili Sube'}</Text>
            {firmaListLoading ? <Loader size={12} color="violet" /> : <Text sx={{ fontSize: 12, color: '#868e96' }}>{firmaListTotal} firma</Text>}
          </Group>
          <Box sx={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 580 }}>
            {firmaListLoading && <Group position="center" py={32}><Loader color="violet" size="sm" /></Group>}
            {!firmaListLoading && firmaList.length === 0 && <Text sx={{ fontSize: 13, color: '#868e96', padding: '16px 24px' }}>Bu subeye ait firma bulunamadi.</Text>}
            {!firmaListLoading && firmaList.length > 0 && (
              <Table striped highlightOnHover
                sx={{ '& thead tr th': { backgroundColor: '#2a2459', color: 'white', fontWeight: 600, fontSize: 12, padding: '8px 16px', position: 'sticky', top: 0, zIndex: 1, whiteSpace: 'nowrap' }, '& tbody tr td': { padding: '7px 16px', fontSize: 12, color: '#2a2459' }, '& tbody tr:hover td': { backgroundColor: '#EEEDF7' } }}>
                <thead><tr><th>Firma Adi</th><th>Vergi No</th><th>Ulke</th><th>E-posta</th><th>Telefon</th></tr></thead>
                <tbody>
                  {firmaList.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td>{c.tax_id || '-'}</td>
                      <td>{c.country_code || '-'}</td>
                      <td>{c.email || '-'}</td>
                      <td>{c.phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Box>
          {!firmaListLoading && firmaListPages > 1 && (
            <Group position="apart" align="center" sx={{ padding: '8px 24px' }}>
              <Text sx={{ fontSize: 12, color: '#868e96' }}>Toplam {firmaListTotal} firma - Sayfa {firmaListPage} / {firmaListPages}</Text>
              <Pagination value={firmaListPage} onChange={(p) => setFirmaListPage(p)} total={firmaListPages} size="sm" radius="md"
                styles={{ control: { '&[data-active]': { backgroundColor: '#2A2459', borderColor: '#2A2459' } } }} />
            </Group>
          )}
        </Box>
      )}

      {/* Navigation bar */}
      <Box sx={{ padding: 8, flexShrink: 0 }}>
        <Paper radius="lg" sx={{ backgroundColor: 'white', boxShadow: '0px 4px 4px 2px rgba(0,0,0,0.1)', padding: 8 }}>
          <Group position="apart" align="center" noWrap sx={{ paddingLeft: 2, paddingRight: 2, paddingTop: 8, paddingBottom: 8 }}>
            <Button variant="outline" leftIcon={<IconChevronLeft size={13} />}
              sx={{ borderColor: '#2a2459', color: '#2a2459', borderRadius: 8, fontSize: 13, width: 155, boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)', '&:hover': { backgroundColor: '#EEEDF7' } }}>
              Onceki Marka
            </Button>
            <Text sx={{ fontSize: 14, fontWeight: 500, color: 'black' }}>
              {QUEUE_META.currentIndex} / {QUEUE_META.total} -- {QUEUE_META.markaAdi} ({QUEUE_META.firma})
            </Text>
            <Group spacing={16} sx={{ padding: 16 }} align="center">
              <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                <Text sx={{ fontSize: 24, fontWeight: 700, color: '#f7d954', lineHeight: 1 }}>{bekliyor}</Text>
                <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Bekliyor</Text>
              </Stack>
              <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                <Text sx={{ fontSize: 24, fontWeight: 700, color: '#3f9c3f', lineHeight: 1 }}>{benzer}</Text>
                <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Benzer</Text>
              </Stack>
              <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                <Text sx={{ fontSize: 24, fontWeight: 700, color: '#ec9097', lineHeight: 1 }}>{benzerDegil}</Text>
                <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Benzer Degil</Text>
              </Stack>
            </Group>
            <Button rightIcon={<IconChevronRight size={13} />}
              sx={{ backgroundColor: '#2a2459', border: '2px solid white', borderRadius: 8, fontSize: 13, width: 158, boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)', '&:hover': { backgroundColor: '#3b3570' } }}>
              Sonraki Marka
            </Button>
          </Group>
          <Box sx={{ backgroundColor: '#2a2459', height: 16, borderRadius: 16, padding: 4 }}>
            <Box sx={{ backgroundColor: 'white', height: '100%', width: `${progressPct}%`, borderRadius: 16, minWidth: progressPct > 0 ? 8 : 0, transition: 'width 0.3s ease' }} />
          </Box>
        </Paper>
      </Box>

      {/* Card list */}
      <Box sx={{ flex: 1, overflowY: 'auto', padding: '4px 16px 16px' }}>
        <Stack spacing={12}>
          {items.map((item) => (
            <ReviewCard key={item.id} item={item} onBenzer={() => handleBenzer(item.id)} onBenzerDegil={() => handleBenzerDegil(item.id)} />
          ))}
        </Stack>
      </Box>
    </Box>
  )
}
