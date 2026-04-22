import { useEffect, useState } from 'react'
import { Text, Group, Paper, Loader } from '@mantine/core'
import { bulletinsApi } from '../api'
import { useBulletin } from '../context/BulletinContext.tsx'

interface Stats {
  total:      number | null
  vekilsiz:   number | null
  logolu:     number | null
  serh:       number | null
  madrid:     number | null
  ulkeSayisi: number | null
  date:       string | null
}

const EMPTY: Stats = {
  total: null, vekilsiz: null, logolu: null,
  serh: null,  madrid: null,  ulkeSayisi: null, date: null,
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Paper
      sx={{
        border: '2px solid rgba(42, 36, 89, 0.5)',
        backgroundColor: '#ffffff',
        borderRadius: 10,
        padding: '10px 18px',
        minWidth: 120,
        flexShrink: 0,
      }}
    >
      <Text
        size={10}
        weight={700}
        color="#2A2459"
        sx={{ letterSpacing: 0.8, textTransform: 'uppercase', lineHeight: 1.3 }}
      >
        {label}
      </Text>
      <Text size="xl" weight={700} color="#2A2459" mt={4} lh={1.1}>
        {value ?? '—'}
      </Text>
    </Paper>
  )
}

export default function BulletinStatCards() {
  const { selectedId } = useBulletin()
  const [stats, setStats] = useState<Stats>(EMPTY)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedId) return
    setLoading(true)
    Promise.all([
      bulletinsApi.get(selectedId),
      bulletinsApi.listNotifications(selectedId, { page_size: 1 }),
    ])
      .then(([bulletin, notifications]) => {
        setStats({
          total:      bulletin.total_application_count,
          vekilsiz:   null,
          logolu:     null,
          serh:       bulletin.total_annotation_count,
          madrid:     notifications.count,
          ulkeSayisi: null,
          date:       bulletin.publish_date,
        })
      })
      .catch(() => setStats(EMPTY))
      .finally(() => setLoading(false))
  }, [selectedId])

  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toISOString().slice(0, 10) : '—'

  return (
    <Paper
      shadow="xs"
      radius="md"
      sx={{ backgroundColor: '#ffffff', padding: '16px 20px', marginBottom: 20 }}
    >
      <Text
        size={11}
        weight={700}
        color="#2A2459"
        sx={{ letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}
      >
        Platform Özeti
      </Text>

      <Group spacing={10} noWrap align="flex-end">
        {loading ? (
          <Loader size="sm" color="violet" />
        ) : (
          <>
            <StatCard label="Toplam Başvuru"    value={stats.total?.toLocaleString('tr-TR')} />
            <StatCard label="Vekilsiz"          value={stats.vekilsiz !== null ? `${stats.vekilsiz}%` : undefined} />
            <StatCard label="Logolu"            value={stats.logolu?.toLocaleString('tr-TR')} />
            <StatCard label="Şerh"              value={stats.serh?.toLocaleString('tr-TR')} />
            <StatCard label="Madrid"            value={stats.madrid?.toLocaleString('tr-TR')} />
            <StatCard label="Ülke Sayısı"       value={stats.ulkeSayisi?.toLocaleString('tr-TR')} />
            <StatCard label="Yayınlanma Tarihi" value={fmtDate(stats.date)} />
          </>
        )}
      </Group>
    </Paper>
  )
}
