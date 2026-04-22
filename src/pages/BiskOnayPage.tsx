import { useEffect, useState, useCallback, useRef } from 'react'
import {
  Box,
  Text,
  Button,
  Group,
  Stack,
  Loader,
  Alert,
  Menu,
  Select,
} from '@mantine/core'
import {
  IconRefresh,
  IconChevronDown,
  IconAlertCircle,
  IconSearch,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import { similarityApi, coreApi, customersApi } from '../api'
import type { BiskQueueOut, BranchOut, CustomerOut } from '../api'
import { useBulletin } from '../context/BulletinContext.tsx'
import BiskCard from '../components/BiskCard.tsx'

type StatusFilter = 'Bekleyen' | 'Onaylandı' | 'Reddedildi'
type ApiStatus = 'pending' | 'approved' | 'rejected'

const FILTER_OPTIONS: StatusFilter[] = ['Bekleyen', 'Onaylandı', 'Reddedildi']

const STATUS_MAP: Record<StatusFilter, ApiStatus> = {
  'Bekleyen':   'pending',
  'Onaylandı':  'approved',
  'Reddedildi': 'rejected',
}

const DEBOUNCE_MS = 350

const normalize = (s: string) =>
  s
    .replace(/İ/g, 'i').replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')

const SELECT_STYLES = {
  input: {
    borderColor: 'rgba(42, 36, 89, 0.5)',
    '&:focus': { borderColor: 'rgba(42, 36, 89, 0.5)' },
  },
}

export default function BiskOnayPage() {
  const { selectedId: bulletinId } = useBulletin()
  const [items,      setItems]      = useState<BiskQueueOut[]>([])
  const [total,      setTotal]      = useState(0)
  const [loading,    setLoading]    = useState(false)
  const [actionId,   setActionId]   = useState<string | null>(null)
  const [error,      setError]      = useState<string | null>(null)
  const [filter,     setFilter]     = useState<StatusFilter>('Bekleyen')

  // Şube filtresi (opsiyonel)
  const [branchId,      setBranchId]      = useState<string | null>(null)
  const [branchOptions, setBranchOptions] = useState<BranchOut[]>([])
  const [branchLoading, setBranchLoading] = useState(false)
  const branchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Firma filtresi (opsiyonel)
  const [customerId,      setCustomerId]      = useState<string | null>(null)
  const [customerOptions, setCustomerOptions] = useState<CustomerOut[]>([])
  const [customerLoading, setCustomerLoading] = useState(false)
  const customerDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleBranchSearch = (query: string) => {
    if (branchDebounceRef.current) clearTimeout(branchDebounceRef.current)
    branchDebounceRef.current = setTimeout(async () => {
      setBranchLoading(true)
      try {
        const res = await coreApi.listBranches({ q: normalize(query), page_size: 5 })
        setBranchOptions(res.items ?? [])
      } catch {
        setBranchOptions([])
      } finally {
        setBranchLoading(false)
      }
    }, DEBOUNCE_MS)
  }

  const handleCustomerSearch = (query: string) => {
    if (customerDebounceRef.current) clearTimeout(customerDebounceRef.current)
    customerDebounceRef.current = setTimeout(async () => {
      setCustomerLoading(true)
      try {
        const res = await customersApi.list({ q: normalize(query), page_size: 5 })
        setCustomerOptions(res.items ?? [])
      } catch {
        setCustomerOptions([])
      } finally {
        setCustomerLoading(false)
      }
    }, DEBOUNCE_MS)
  }

  const fetchData = useCallback(async (
    bulletin: string,
    status: ApiStatus,
    branch: string | null,
    customer: string | null,
  ) => {
    setLoading(true)
    setError(null)
    try {
      const res = await similarityApi.listBiskQueue({
        bulletin_id: bulletin,
        page: 1,
        page_size: 20,
        status,
        ...(branch   ? { branch_id:   branch }   : {}),
        ...(customer ? { customer_id: customer } : {}),
      })
      setItems(res.items ?? [])
      setTotal(res.count ?? 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!bulletinId) return
    fetchData(bulletinId, STATUS_MAP[filter], branchId, customerId)
  }, [fetchData, bulletinId, filter, branchId, customerId])

  const handleApprove = async (id: string, note: string) => {
    setActionId(id)
    try {
      await similarityApi.approveBisk(id, { notes: note || undefined })
      setItems((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Onaylama başarısız.')
    } finally {
      setActionId(null)
    }
  }

  const handleReject = async (id: string, note: string) => {
    setActionId(id)
    try {
      await similarityApi.rejectBisk(id, { notes: note || undefined })
      setItems((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reddetme başarısız.')
    } finally {
      setActionId(null)
    }
  }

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
              BISK - DESTEK PATENT İÇ ÇATIŞMA KONTROLÜ
            </Text>
            <Text sx={{ fontSize: 13, color: '#868e96' }}>
              {loading ? '-' : `${total} Kayıt`}
            </Text>
          </Group>

          <Group spacing={10}>
            {/* Şube filtresi (opsiyonel) */}
            <Select
              placeholder="Şube"
              aria-label="Şube filtresi"
              icon={branchLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
              size="sm"
              radius="md"
              searchable
              clearable
              limit={5}
              onSearchChange={handleBranchSearch}
              value={branchId}
              onChange={setBranchId}
              data={branchOptions.map((b) => ({ value: b.id, label: b.title }))}
              filter={() => true}
              nothingFound={!branchLoading ? 'Sonuç bulunamadı' : ''}
              withinPortal
              disabled={!bulletinId}
              sx={{ width: 160 }}
              styles={SELECT_STYLES}
            />

            {/* Firma filtresi (opsiyonel) */}
            <Select
              placeholder="Firma"
              aria-label="Firma filtresi"
              icon={customerLoading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
              size="sm"
              radius="md"
              searchable
              clearable
              limit={5}
              onSearchChange={handleCustomerSearch}
              value={customerId}
              onChange={setCustomerId}
              data={customerOptions.map((c) => ({ value: c.id, label: c.name }))}
              filter={() => true}
              nothingFound={!customerLoading ? 'Sonuç bulunamadı' : ''}
              withinPortal
              disabled={!bulletinId}
              sx={{ width: 180 }}
              styles={SELECT_STYLES}
            />

            {/* Durum filtresi */}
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

            {/* Yenile */}
            <Button
              size="sm"
              leftIcon={<IconRefresh size={15} />}
              onClick={() =>
                bulletinId && fetchData(bulletinId, STATUS_MAP[filter], branchId, customerId)
              }
              aria-label="Listeyi yenile"
              loading={loading}
              disabled={!bulletinId}
              sx={{
                backgroundColor: '#2A2459',
                '&:hover': { backgroundColor: '#3B3570' },
              }}
            >
              Yenile
            </Button>
          </Group>
        </Group>
      </Box>

      {/* İçerik */}
      <Box p={24} pb={74} sx={{ flex: 1, overflowY: 'auto' }}>
        {!bulletinId && (
          <Stack align="center" spacing={6} py={60}>
            <Text sx={{ color: '#2A2459', fontSize: 15, fontWeight: 600 }}>
              Bülten seçilmedi
            </Text>
            <Text sx={{ color: '#868e96', fontSize: 13, textAlign: 'center', maxWidth: 420 }}>
              BISK kuyruğunu görüntülemek için üst baradan bir bülten seçin.
            </Text>
          </Stack>
        )}

        {bulletinId && loading && (
          <Group position="center" py={60}>
            <Loader color="violet" />
          </Group>
        )}

        {bulletinId && !loading && error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            radius="md"
            sx={{ maxWidth: 520 }}
          >
            {error}
          </Alert>
        )}

        {bulletinId && !loading && !error && items.length === 0 && (
          <Group position="center" py={60}>
            <Text sx={{ color: '#868e96', fontSize: 14 }}>Kayıt bulunamadı.</Text>
          </Group>
        )}

        {bulletinId && !loading && !error && items.length > 0 && (
          <Stack spacing={10}>
            {items.map((item) => (
              <BiskCard
                key={item.id}
                item={item}
                onApprove={handleApprove}
                onReject={handleReject}
                isLoading={actionId === item.id}
              />
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  )
}
