import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import {
  Box,
  Text,
  Button,
  Group,
  Loader,
  Alert,
  Menu,
  Select,
} from '@mantine/core'
import {
  IconRefresh,
  IconChevronDown,
  IconAlertCircle,
  IconFileReport,
  IconSearch,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { similarityApi, reportingApi, customersApi } from '../api'
import type { ConfirmedOut, CustomerOut } from '../api'
import { useBulletin } from '../context/BulletinContext.tsx'
import { generateReport } from '../utils/reportPdf.ts'
import ConfirmedCard from '../components/ConfirmedCard.tsx'

type DecisionFilter = 'Tümü' | 'Oto Onay' | 'Uzman Onayı' | 'BISK Onayı'

const FILTER_OPTIONS: DecisionFilter[] = ['Tümü', 'Oto Onay', 'Uzman Onayı', 'BISK Onayı']

const SOURCE_MAP: Record<DecisionFilter, string | undefined> = {
  'Tümü':        undefined,
  'Oto Onay':    'auto',
  'Uzman Onayı': 'expert',
  'BISK Onayı':  'bisk_approved',
}

export default function OnaylananlarPage() {
  const { selectedId: bulletinId } = useBulletin()
  const [items,   setItems]   = useState<ConfirmedOut[]>([])

  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const [filter,  setFilter]  = useState<DecisionFilter>('Tümü')
  const [revertingId, setRevertingId] = useState<string | null>(null)
  const [reportLoading, setReportLoading] = useState(false)

  // Firma filtresi — customer_id saklanır
  const [companyFilter, setCompanyFilter] = useState<string | null>(null)
  const [firmaOptions,  setFirmaOptions]  = useState<CustomerOut[]>([])
  const [firmaLoading,  setFirmaLoading]  = useState(false)
  const firmaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleFirmaSearch = useCallback((query: string) => {
    if (firmaDebounceRef.current) clearTimeout(firmaDebounceRef.current)
    firmaDebounceRef.current = setTimeout(async () => {
      setFirmaLoading(true)
      try {
        const res = await customersApi.list({ q: query, page_size: 20 })
        setFirmaOptions(res.items ?? [])
      } catch {
        setFirmaOptions([])
      } finally {
        setFirmaLoading(false)
      }
    }, 1000)
  }, [])

  const firmaSelectData = useMemo(
    () => firmaOptions.map((c) => ({ value: c.id, label: c.name })),
    [firmaOptions],
  )

  const filteredItems = useMemo(() => {
    if (!companyFilter) return items
    const selectedName = firmaOptions.find((c) => c.id === companyFilter)?.name
    if (!selectedName) return items
    return items.filter((i) => i.similarity.customer_name === selectedName)
  }, [items, companyFilter, firmaOptions])

  const handleWithdraw = useCallback(async (id: string) => {
    setRevertingId(id)
    try {
      await similarityApi.revertExpert(id, { user: 'demo-uzman', reason: 'Geri çekildi' })
      setItems((prev) => prev.filter((i) => i.revert_target?.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Geri çekme işlemi başarısız oldu.')
    } finally {
      setRevertingId(null)
    }
  }, [])

  const fetchData = useCallback(async (bulletin: string | null, source?: string, customerId?: string | null) => {
    setLoading(true)
    setError(null)
    try {
      const params: { page: number; page_size: number; source?: string; bulletin_id?: string; customer_id?: string } = {
        page: 1,
        page_size: 100,
      }
      if (source)     params.source      = source
      if (bulletin)   params.bulletin_id = bulletin
      if (customerId) params.customer_id = customerId
      const raw = await similarityApi.listConfirmed(params)
      const list: ConfirmedOut[] = Array.isArray(raw)
        ? raw
        : ((raw as unknown as { items?: ConfirmedOut[] }).items ?? [])
      setItems(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData(bulletinId, SOURCE_MAP[filter], companyFilter)
  }, [fetchData, bulletinId, filter, companyFilter])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        paddingTop: HEADER_HEIGHT,
        backgroundColor: '#f5f6fa',
        overflow: 'hidden',
      }}
    >
      {/* Başlık paneli */}
      <Box
        sx={{
          backgroundColor: '#fff',
          borderBottom: '1.5px solid rgba(42, 36, 89, 0.5)',
          padding: '12px 24px',
        }}
      >
        <Group position="apart" align="center">
          <Group spacing={16} align="center">
            <Text sx={{ fontSize: 14, fontWeight: 700, color: '#2A2459', letterSpacing: 0.5 }}>
              KESİNLEŞMİŞ BENZERLİKLER
            </Text>
            <Text sx={{ fontSize: 13, color: '#868e96' }}>
              {loading ? '-' : `${filteredItems.length} Kayıt`}
            </Text>
          </Group>

          <Group spacing={10}>
            {/* Firma filtresi — customers API */}
            <Select
              placeholder="Firma Seçiniz"
              data={firmaSelectData}
              value={companyFilter}
              onChange={(val) => {
                setCompanyFilter(val)
                if (val) localStorage.setItem('dp_selected_customer_id', val)
                else localStorage.removeItem('dp_selected_customer_id')
              }}
              onSearchChange={handleFirmaSearch}
              icon={firmaLoading
                ? <Loader size={14} color="violet" />
                : <IconSearch size={14} />
              }
              clearable
              searchable
              filter={() => true}
              size="sm"
              nothingFound={firmaLoading ? '' : 'Firma bulunamadı'}
              sx={{ minWidth: 240 }}
              styles={{
                input: {
                  borderColor: 'rgba(42, 36, 89, 0.5)',
                  color: '#2A2459',
                  fontWeight: 500,
                  '&:focus': { borderColor: '#2A2459' },
                },
              }}
            />

            {/* Filtre dropdown */}
            <Menu shadow="md" width={160}>
              <Menu.Target>
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<IconChevronDown size={14} />}
                  sx={{
                    borderColor: 'rgba(42, 36, 89, 0.5)',
                    color: '#2A2459',
                    fontWeight: 500,
                    '&:hover': { backgroundColor: '#EEEDF7' },
                  }}
                >
                  {filter}
                </Button>
              </Menu.Target>

              <Menu.Dropdown>
                {FILTER_OPTIONS.map((opt) => (
                  <Menu.Item
                    key={opt}
                    onClick={() => setFilter(opt)}
                    sx={filter === opt ? { backgroundColor: '#EEEDF7', fontWeight: 600 } : {}}
                  >
                    {opt}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>

            {/* Yenile butonu */}
            <Button
              size="sm"
              leftIcon={<IconRefresh size={15} />}
              onClick={() => fetchData(bulletinId, SOURCE_MAP[filter], companyFilter)}
              loading={loading}
              sx={{
                backgroundColor: '#2A2459',
                '&:hover': { backgroundColor: '#3B3570' },
              }}
            >
              Yenile
            </Button>

            {companyFilter && (
              <Button
                size="sm"
                leftIcon={<IconFileReport size={15} />}
                loading={reportLoading}
                onClick={async () => {
                  if (!bulletinId) return
                  setReportLoading(true)
                  try {
                    const reportData = await reportingApi.firmBulletinFinalReport(companyFilter, bulletinId)
                    await generateReport({ reportData })
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Rapor oluşturulurken hata oluştu.')
                  } finally {
                    setReportLoading(false)
                  }
                }}
                sx={{
                  backgroundColor: '#e03131',
                  '&:hover': { backgroundColor: '#c92a2a' },
                }}
              >
                Rapor Oluştur
              </Button>
            )}
          </Group>
        </Group>
      </Box>

      {/* İçerik — footer (50px) kadar alt padding ile scroll */}
      <Box p={24} pb={72} sx={{ flex: 1, overflowY: 'auto' }}>
        {loading && (
          <Group position="center" py={60}>
            <Loader color="violet" />
          </Group>
        )}

        {!loading && error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            radius="md"
            sx={{ maxWidth: 520 }}
          >
            {error}
          </Alert>
        )}

        {!loading && !error && filteredItems.length === 0 && (
          <Group position="center" py={60}>
            <Text sx={{ color: '#868e96', fontSize: 14 }}>Kayıt bulunamadı.</Text>
          </Group>
        )}

        {!loading && !error && filteredItems.length > 0 && (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32, alignItems: 'start' }}>
            {filteredItems.map((item) => (
              <ConfirmedCard
                key={item.id}
                item={item}
                onWithdraw={handleWithdraw}
                isLoading={revertingId === item.revert_target?.id}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
