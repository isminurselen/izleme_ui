import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Box,
  Text,
  Button,
  Group,
  Stack,
  Loader,
  Alert,
  Menu,
} from '@mantine/core'
import {
  IconRefresh,
  IconChevronDown,
  IconAlertCircle,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import { similarityApi } from '../api'
import type { BiskQueueOut } from '../api'
import BiskCard from '../components/BiskCard.tsx'

type StatusFilter = 'Bekleyen' | 'Onaylandı' | 'Reddedildi'

const FILTER_OPTIONS: StatusFilter[] = ['Bekleyen', 'Onaylandı', 'Reddedildi']

const STATUS_MAP: Record<StatusFilter, string | undefined> = {
  'Bekleyen':   'pending',
  'Onaylandı':  'approved',
  'Reddedildi': 'rejected',
}

export default function BiskOnayPage() {
  const [items,      setItems]      = useState<BiskQueueOut[]>([])
  const [total,      setTotal]      = useState(0)
  const [loading,    setLoading]    = useState(false)
  const [actionId,   setActionId]   = useState<string | null>(null)
  const [error,      setError]      = useState<string | null>(null)
  const [filter,     setFilter]     = useState<StatusFilter>('Bekleyen')

  const fetchData = useCallback(async (status?: string) => {
    setLoading(true)
    setError(null)
    try {
      const params: { page: number; page_size: number; status?: string } = {
        page: 1,
        page_size: 20,
      }
      if (status) params.status = status
      const res = await similarityApi.listBiskQueue(params)
      const list = Array.isArray(res) ? res : []
      setItems(list)
      setTotal(list.length)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData(STATUS_MAP[filter])
  }, [fetchData, filter])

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
              onClick={() => fetchData(STATUS_MAP[filter])}
              loading={loading}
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

        {!loading && !error && items.length === 0 && (
          <Group position="center" py={60}>
            <Text sx={{ color: '#868e96', fontSize: 14 }}>Kayıt bulunamadı.</Text>
          </Group>
        )}

        {!loading && !error && items.length > 0 && (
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
