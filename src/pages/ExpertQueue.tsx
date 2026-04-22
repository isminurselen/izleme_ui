import { useEffect, useState, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Box,
  Text,
  Button,
  Group,
  Loader,
  Alert,
  Menu,
  Notification,
  Select,
  Stack,
  Tabs,
  Pagination,
} from '@mantine/core'
import {
  IconRefresh,
  IconChevronDown,
  IconAlertCircle,
  IconCheck,
  IconX,
  IconSearch,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import { similarityApi, coreApi, customersApi, trademarksApi } from '../api'
import { useBulletin } from '../context/BulletinContext.tsx'
import type { ExpertReviewOut, BranchOut, CustomerOut, TrademarkOut } from '../api'
import ExpertCard from '../components/ExpertCard.tsx'

type StatusFilter = 'Bekleyen' | 'Onaylandı' | 'Reddedildi'
type TabValue = 'tumu' | 'metin' | 'fonetik' | 'gorsel' | 'semantik'

const PAGE_SIZE = 20

const normalize = (s: string) =>
  s
    .replace(/İ/g, 'i').replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')

const FILTER_OPTIONS: StatusFilter[] = ['Bekleyen', 'Onaylandı', 'Reddedildi']

const STATUS_MAP: Record<StatusFilter, string | undefined> = {
  'Bekleyen':   'pending',
  'Onaylandı':  'approved',
  'Reddedildi': 'rejected',
}

const TABS: { value: TabValue; label: string }[] = [
  { value: 'tumu',     label: 'Tümü'     },
  { value: 'metin',    label: 'Metin'    },
  { value: 'fonetik',  label: 'Fonetik'  },
  { value: 'gorsel',   label: 'Görsel'   },
  { value: 'semantik', label: 'Şemantik' },
]

const TAB_SCORE_TYPE: Partial<Record<TabValue, string>> = {
  metin:    'text',
  fonetik:  'phonetic',
  gorsel:   'visual',
  semantik: 'semantic',
}

const TAB_SORT: Partial<Record<TabValue, string>> = {
  metin:    'text_score',
  fonetik:  'phonetic_score',
  gorsel:   'visual_score',
  semantik: 'semantic_score',
}

export default function ExpertQueue() {
  const { selectedId: bulletinId } = useBulletin()
  const [items,      setItems]      = useState<ExpertReviewOut[]>([])
  const [total,      setTotal]      = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page,       setPage]       = useState(1)
  const [loading,    setLoading]    = useState(false)
  const [actionId,   setActionId]   = useState<string | null>(null)
  const [error,      setError]      = useState<string | null>(null)
  const [toast,      setToast]      = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const [activeTab,  setActiveTab]  = useState<TabValue>('tumu')

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])
  const [branchId,      setBranchId]      = useState('')
  const [branchOptions, setBranchOptions] = useState<BranchOut[]>([])
  const [branchLoading, setBranchLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [firmaId,      setFirmaId]      = useState<string | null>(null)
  const [firmaOptions, setFirmaOptions] = useState<CustomerOut[]>([])
  const [firmaLoading, setFirmaLoading] = useState(false)
  const firmaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [markaId,      setMarkaId]      = useState<string | null>(null)
  const [markaOptions, setMarkaOptions] = useState<TrademarkOut[]>([])
  const [markaLoading, setMarkaLoading] = useState(false)
  const markaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)


  const handleBranchSearch = (query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setBranchLoading(true)
      try {
        const results = await coreApi.listBranches({ q: normalize(query), page_size: 5 })
        setBranchOptions(results.items ?? [])
      } catch {
        setBranchOptions([])
      } finally {
        setBranchLoading(false)
      }
    }, 350)
  }

  const handleFirmaSearch = (query: string) => {
    if (firmaDebounceRef.current) clearTimeout(firmaDebounceRef.current)
    firmaDebounceRef.current = setTimeout(async () => {
      setFirmaLoading(true)
      try {
        const results = await customersApi.list({ q: normalize(query), page_size: 5 })
        setFirmaOptions(results.items ?? [])
      } catch {
        setFirmaOptions([])
      } finally {
        setFirmaLoading(false)
      }
    }, 350)
  }

  const handleMarkaSearch = (query: string) => {
    if (markaDebounceRef.current) clearTimeout(markaDebounceRef.current)
    markaDebounceRef.current = setTimeout(async () => {
      setMarkaLoading(true)
      try {
        const results = await trademarksApi.list({
          q: normalize(query),
          page_size: 5,
          ...(firmaId ? { customer_id: firmaId } : {}),
        })
        setMarkaOptions(results.items ?? [])
      } catch {
        setMarkaOptions([])
      } finally {
        setMarkaLoading(false)
      }
    }, 350)
  }

  const [searchParams, setSearchParams] = useSearchParams()
  const statusFromUrl = searchParams.get('status')
  const initialFilter: StatusFilter =
    statusFromUrl === 'approved' ? 'Onaylandı' :
    statusFromUrl === 'rejected' ? 'Reddedildi' : 'Bekleyen'
  const [filter, setFilter] = useState<StatusFilter>(initialFilter)

  const fetchData = useCallback(async (bulletin: string | null, status?: string, currentPage = 1, branch = '', customer = '', trademark = '', scoreType = '', sort = '') => {
    setLoading(true)
    setError(null)
    try {
      const res = await similarityApi.listExpertQueue({
        page: currentPage,
        page_size: PAGE_SIZE,
        ...(bulletin   ? { bulletin_id:  bulletin   } : {}),
        ...(branch     ? { branch_id:    branch     } : {}),
        ...(customer   ? { customer_id:  customer   } : {}),
        ...(trademark  ? { trademark_id: trademark  } : {}),
        ...(scoreType  ? { score_type:   scoreType  } : {}),
        ...(sort       ? { sort                     } : {}),
        ...(status     ? { status                   } : {}),
      } as Parameters<typeof similarityApi.listExpertQueue>[0])
      const paged = res as unknown as { items: ExpertReviewOut[]; count: number; pages: number }
      const list = Array.isArray(paged) ? paged : (paged.items ?? [])
      const count = Array.isArray(paged) ? paged.length : (paged.count ?? list.length)
      const pages = Array.isArray(paged) ? 1 : (paged.pages ?? 1)
      setItems(list)
      setTotal(count)
      setTotalPages(pages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu.')
    } finally {
      setLoading(false)
    }
  }, [])

  const canFetch = !!branchId

  useEffect(() => {
    if (!canFetch) return
    fetchData(bulletinId, STATUS_MAP[filter], page, branchId, firmaId ?? '', markaId ?? '', TAB_SCORE_TYPE[activeTab] ?? '', TAB_SORT[activeTab] ?? '')
  }, [fetchData, bulletinId, filter, page, branchId, firmaId, markaId, activeTab, canFetch])

  const handleFilterChange = (opt: StatusFilter) => {
    setFilter(opt)
    setPage(1)

    const s = STATUS_MAP[opt]
    setSearchParams(s ? { status: s } : {})
  }

  const handleApprove = async (id: string, note: string) => {
    setActionId(id)
    try {
      await similarityApi.approveExpert(id, { notes: note || undefined })
      setItems((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
      setToast({ kind: 'success', message: 'Eşleşme onaylandı.' })
    } catch (err) {
      setToast({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Onaylama başarısız.',
      })
    } finally {
      setActionId(null)
    }
  }

  const handleReject = async (id: string, note: string) => {
    setActionId(id)
    try {
      await similarityApi.rejectExpert(id, { notes: note || undefined })
      setItems((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
      setToast({ kind: 'success', message: 'Eşleşme reddedildi.' })
    } catch (err) {
      setToast({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Reddetme başarısız.',
      })
    } finally {
      setActionId(null)
    }
  }

  const cardList = (
    <>
      {!canFetch && (
        <Stack align="center" spacing={6} py={60}>
          <Text sx={{ color: '#2A2459', fontSize: 15, fontWeight: 600 }}>
            Başlamak için bir şube seçin
          </Text>
          <Text sx={{ color: '#868e96', fontSize: 13, textAlign: 'center', maxWidth: 420 }}>
            Uzman inceleme listesi şube bazlıdır. Yukarıdaki filtreden bir şube seçerek başlayın.
          </Text>
        </Stack>
      )}
      {canFetch && loading && (
        <Group position="center" py={60}>
          <Loader color="violet" />
        </Group>
      )}
      {canFetch && !loading && error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" radius="md" sx={{ maxWidth: 520 }}>
          {error}
        </Alert>
      )}
      {canFetch && !loading && !error && items.length === 0 && (
        <Group position="center" py={60}>
          <Text sx={{ color: '#868e96', fontSize: 14 }}>Kayıt bulunamadı.</Text>
        </Group>
      )}
      {canFetch && !loading && !error && items.length > 0 && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, alignItems: 'start' }}>
          {items.map((item) => (
            <ExpertCard
              key={item.id}
              item={item}
              onApprove={handleApprove}
              onReject={handleReject}
              isLoading={actionId === item.id}
            />
          ))}
        </Box>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <Group position="apart" align="center" mt={24}>
          <Text size="sm" color="dimmed">
            Toplam {total} kayıt · Sayfa {page} / {totalPages}
          </Text>
          <Pagination
            value={page}
            onChange={(p) => { setPage(p) }}
            total={totalPages}
            size="sm"
            radius="md"
            styles={{
              control: {
                '&[data-active]': {
                  backgroundColor: '#2A2459',
                  borderColor: '#2A2459',
                },
              },
            }}
          />
        </Group>
      )}
    </>
  )

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: `calc(100vh - ${FOOTER_HEIGHT}px)`,
        paddingTop: HEADER_HEIGHT,
        backgroundColor: '#f5f6fa',
        overflow: 'hidden',
      }}
    >
      {/* Toast bildirimi */}
      {toast && (
        <Box
          role="status"
          aria-live="polite"
          sx={{
            position: 'fixed',
            top: HEADER_HEIGHT + 16,
            right: 24,
            zIndex: 1000,
            minWidth: 280,
          }}
        >
          <Notification
            icon={toast.kind === 'success' ? <IconCheck size={18} /> : <IconX size={18} />}
            color={toast.kind === 'success' ? 'green' : 'red'}
            title={toast.kind === 'success' ? 'Başarılı' : 'Hata'}
            onClose={() => setToast(null)}
          >
            {toast.message}
          </Notification>
        </Box>
      )}

      {/* Başlık paneli */}
      <Box sx={{ backgroundColor: '#fff', borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)', padding: '12px 24px' }}>
        <Group position="apart" align="center">
          <Group spacing={16} align="center">
            <Text sx={{ fontSize: 14, fontWeight: 700, color: '#2A2459', letterSpacing: 0.5 }}>
              UZMAN İNCELEME
            </Text>
            <Text sx={{ fontSize: 13, color: '#868e96' }}>
              {loading ? '-' : `${total} Kayıt`}
            </Text>
          </Group>

          <Group spacing={10}>
            <Menu shadow="md" width={160}>
              <Menu.Target>
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<IconChevronDown size={14} />}
                  sx={{ borderColor: 'rgba(42, 36, 89, 0.5)', color: '#2A2459', fontWeight: 500, '&:hover': { backgroundColor: '#EEEDF7' } }}
                >
                  {filter}
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                {FILTER_OPTIONS.map((opt) => (
                  <Menu.Item
                    key={opt}
                    onClick={() => handleFilterChange(opt)}
                    sx={filter === opt ? { backgroundColor: '#EEEDF7', fontWeight: 600 } : {}}
                  >
                    {opt}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>

            <Button
              size="sm"
              leftIcon={<IconRefresh size={15} />}
              onClick={() => canFetch && fetchData(bulletinId, STATUS_MAP[filter], page, branchId, firmaId ?? '', markaId ?? '', TAB_SCORE_TYPE[activeTab] ?? '', TAB_SORT[activeTab] ?? '')}
              loading={loading}
              sx={{ backgroundColor: '#2A2459', '&:hover': { backgroundColor: '#3B3570' } }}
            >
              Yenile
            </Button>
          </Group>
        </Group>
      </Box>

      {/* Filtre alanı */}
      <Box sx={{ backgroundColor: '#fff', borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)', padding: '10px 24px' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <Select
            placeholder="Şube (zorunlu)"
            aria-label="Şube seçin (zorunlu)"
            icon={branchLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm"
            radius="md"
            searchable
            clearable
            required
            limit={5}
            onSearchChange={handleBranchSearch}
            value={branchId || null}
            onChange={(val) => { setBranchId(val ?? ''); setPage(1) }}
            data={branchOptions.map((b) => ({ value: b.id, label: b.title }))}
            filter={() => true}
            nothingFound={!branchLoading ? 'Sonuç bulunamadı' : ''}
            withinPortal
            styles={{
              input: {
                borderColor: branchId ? 'rgba(42, 36, 89, 0.5)' : '#2A2459',
                borderWidth: branchId ? 1 : 2,
                '&:focus': { borderColor: '#2A2459' },
              },
            }}
          />
          <Select
            placeholder="Firma"
            icon={firmaLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm"
            radius="md"
            searchable
            clearable
            limit={5}
            onSearchChange={handleFirmaSearch}
            value={firmaId}
            onChange={(val) => { setFirmaId(val); setMarkaId(null); setMarkaOptions([]); setPage(1) }}
            data={firmaOptions.map((c) => ({ value: c.id, label: c.name }))}
            filter={() => true}
            nothingFound={!firmaLoading ? 'Sonuç bulunamadı' : ''}
            withinPortal
            styles={{ input: { borderColor: 'rgba(42, 36, 89, 0.5)', '&:focus': { borderColor: 'rgba(42, 36, 89, 0.5)' } } }}
          />
          <Select
            placeholder="Marka"
            icon={markaLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
            size="sm"
            radius="md"
            searchable
            clearable
            limit={5}
            onSearchChange={handleMarkaSearch}
            value={markaId}
            onChange={(val) => { setMarkaId(val); setPage(1) }}
            data={markaOptions.map((t) => ({ value: t.id, label: t.name }))}
            filter={() => true}
            nothingFound={!markaLoading ? 'Sonuç bulunamadı' : ''}
            withinPortal
            styles={{ input: { borderColor: 'rgba(42, 36, 89, 0.5)', '&:focus': { borderColor: 'rgba(42, 36, 89, 0.5)' } } }}
          />
        </Box>
      </Box>

      {/* Tablar + İçerik */}
      <Tabs
        value={activeTab}
        onTabChange={(v) => setActiveTab(v as TabValue)}
        styles={{
          root: { display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' },
          tabsList: { backgroundColor: '#fff', borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)', paddingLeft: 24, flexShrink: 0 },
          tab: {
            fontSize: 13,
            fontWeight: 500,
            color: '#3d3b6e',
            paddingTop: 10,
            paddingBottom: 10,
            '&[data-active]': { color: '#2A2459', fontWeight: 700, borderBottomColor: 'rgba(42, 36, 89, 0.5)' },
          },
          panel: { flex: 1, overflow: 'hidden' },
        }}
      >
        <Tabs.List>
          {TABS.map(({ value, label }) => (
            <Tabs.Tab key={value} value={value}>{label}</Tabs.Tab>
          ))}
        </Tabs.List>

        {TABS.map(({ value }) => (
          <Tabs.Panel key={value} value={value}>
            <Box p={24} pb={32} sx={{ height: '100%', overflowY: 'auto' }}>
              {cardList}
            </Box>
          </Tabs.Panel>
        ))}
      </Tabs>
    </Box>
  )
}
