import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Box,
  Text,
  Badge,
  Paper,
  Group,
  Stack,
  Button,
  Grid,
  Divider,
  Loader,
  ThemeIcon,
} from '@mantine/core'
import {
  IconChevronLeft,
  IconBrandFinder,
  IconUser,
  IconHash,
  IconMail,
  IconWorld,
  IconCalendar,
  IconFileDescription,
  IconBook,
  IconRefresh,
  IconAlertCircle,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { monitoringApi } from '../api'
import type { MonitoringContractOut, MonitoringSubscriptionOut } from '../api'

/* ── Sabitler ──────────────────────────────────────────────────── */

const CONTRACT_STATUS: Record<string, { label: string; color: string }> = {
  approved: { label: 'Onaylı',     color: 'green'  },
  pending:  { label: 'Beklemede',  color: 'yellow' },
  rejected: { label: 'Reddedildi', color: 'red'    },
}

const SUB_STATUS: Record<string, { label: string; color: string }> = {
  active:   { label: 'Aktif',    color: 'green'  },
  expired:  { label: 'Sona Erdi', color: 'red'   },
  pending:  { label: 'Bekliyor', color: 'yellow' },
  paused:   { label: 'Duraklatıldı', color: 'gray' },
}

/* ── Yardımcılar ───────────────────────────────────────────────── */

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

/* ── Küçük etiket-değer satırı ─────────────────────────────────── */

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
}) {
  return (
    <Group spacing={12} noWrap py={6}>
      <ThemeIcon variant="light" size={30} radius="md" color="violet">
        {icon}
      </ThemeIcon>
      <Box>
        <Text size={11} color="dimmed" lh={1.2}>
          {label}
        </Text>
        <Text size="sm" weight={500} color="#1a1a2e" lh={1.4}>
          {value || '—'}
        </Text>
      </Box>
    </Group>
  )
}

/* ── Ana bileşen ───────────────────────────────────────────────── */

export default function MarkaDetayPage() {
  const navigate    = useNavigate()
  const { id }      = useParams<{ id: string }>()

  const [contract, setContract]     = useState<MonitoringContractOut | null>(null)
  const [sub, setSub]               = useState<MonitoringSubscriptionOut | null>(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(false)

    monitoringApi
      .listContracts({ trademark_id: id, page_size: 1 })
      .then((res) => {
        const contract = res.items[0]
        if (!contract) throw new Error('not found')
        return Promise.all([
          contract,
          monitoringApi.getSubscription(contract.id).catch(() => null),
        ])
      })
      .then(([c, s]) => {
        setContract(c)
        setSub(s)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [id])

  /* Yükleniyor */
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          paddingTop: HEADER_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Loader color="violet" />
      </Box>
    )
  }

  /* Hata / bulunamadı */
  if (error || !contract) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          paddingTop: HEADER_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        <IconAlertCircle size={40} color="#868e96" />
        <Text color="dimmed">Sözleşme bulunamadı.</Text>
        <Button
          variant="subtle"
          leftIcon={<IconChevronLeft size={14} />}
          onClick={() => navigate('/marka/izleme')}
        >
          Listeye Dön
        </Button>
      </Box>
    )
  }

  const statusCfg = CONTRACT_STATUS[contract.status] ?? { label: contract.status, color: 'gray' }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        paddingTop: HEADER_HEIGHT,
        paddingBottom: 60,
        backgroundColor: '#f5f6fa',
      }}
    >
      {/* ── Geri butonu ─────────────────────────────────────────── */}
      <Box px={28} pt={20} pb={4}>
        <Button
          variant="subtle"
          size="xs"
          leftIcon={<IconChevronLeft size={14} />}
          onClick={() => navigate('/marka/izleme')}
          sx={{ color: '#6c757d', paddingLeft: 0 }}
        >
          Marka Listesi
        </Button>
      </Box>

      <Box px={28}>
        <Stack spacing={20}>

          {/* ── Hero kartı ──────────────────────────────────────── */}
          <Paper
            radius="lg"
            p={0}
            sx={{ overflow: 'hidden', border: 'none' }}
          >
            <Box
              sx={{
                background: 'linear-gradient(135deg, #2A2459 0%, #3B3570 60%, #4e4a7c 100%)',
                padding: '28px 32px',
              }}
            >
              <Group position="apart" align="flex-start" noWrap>

                {/* Sol: logo + isim */}
                <Group align="flex-start" spacing={20} noWrap>
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      minWidth: 72,
                      backgroundColor: 'rgba(255,255,255,0.12)',
                      borderRadius: 14,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconBrandFinder size={32} color="rgba(255,255,255,0.65)" />
                  </Box>

                  <Box>
                    <Text
                      size="xl"
                      weight={700}
                      color="#fff"
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                    >
                      {contract.trademark_name}
                    </Text>
                    <Text size="sm" color="rgba(255,255,255,0.7)" mt={4}>
                      {contract.customer_name}
                    </Text>
                    <Group spacing={8} mt={10}>
                      <Badge color={statusCfg.color} variant="filled" size="sm" radius="sm">
                        {statusCfg.label}
                      </Badge>
                      {contract.countries.map((c) => (
                        <Badge key={c} color="gray" variant="outline" size="sm" radius="sm"
                          sx={{ borderColor: 'rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.8)' }}>
                          {c}
                        </Badge>
                      ))}
                    </Group>
                  </Box>
                </Group>

                {/* Sağ: özet istatistikler */}
                <Group spacing={0} sx={{ flexShrink: 0 }}>
                  {[
                    { label: 'Referans No',  value: contract.contract_ref     },
                    { label: 'Başvuru No',   value: contract.application_number },
                    { label: 'Onay Tarihi',  value: fmtDate(contract.approved_at) },
                  ].map((item, i) => (
                    <Box key={item.label}>
                      {i > 0 && (
                        <Divider
                          orientation="vertical"
                          sx={{
                            borderColor: 'rgba(255,255,255,0.2)',
                            margin: '0 24px',
                            height: 48,
                            alignSelf: 'center',
                          }}
                        />
                      )}
                      <Box sx={{ textAlign: 'center', padding: '0 24px' }}>
                        <Text size="sm" weight={600} color="#fff">
                          {item.value}
                        </Text>
                        <Text size="xs" color="rgba(255,255,255,0.6)" mt={2}>
                          {item.label}
                        </Text>
                      </Box>
                    </Box>
                  ))}
                </Group>

              </Group>
            </Box>
          </Paper>

          {/* ── İki sütun: sözleşme + abonelik ──────────────────── */}
          <Grid gutter={20}>

            {/* Sözleşme detayları */}
            <Grid.Col span={6}>
              <Paper radius="md" shadow="xs" p="xl" sx={{ height: '100%' }}>
                <Text size="sm" weight={700} color="#2A2459" mb={16}>
                  Sözleşme Detayları
                </Text>
                <Stack spacing={0}>
                  <InfoRow icon={<IconHash size={15} />}      label="Referans No"       value={contract.contract_ref} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconHash size={15} />}      label="Başvuru No"         value={contract.application_number} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconUser size={15} />}      label="Müşteri Adı"        value={contract.customer_name} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconMail size={15} />}      label="Bildirim E-postası" value={contract.alert_email} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconWorld size={15} />}     label="Ülkeler"            value={contract.countries.join(', ')} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconCalendar size={15} />}  label="Onay Tarihi"        value={fmtDate(contract.approved_at)} />
                  <Divider color="#f1f3f5" />
                  <InfoRow icon={<IconCalendar size={15} />}  label="Oluşturma Tarihi"   value={fmtDate(contract.created_at)} />
                  {contract.notes && (
                    <>
                      <Divider color="#f1f3f5" />
                      <InfoRow icon={<IconFileDescription size={15} />} label="Notlar" value={contract.notes} />
                    </>
                  )}
                </Stack>
              </Paper>
            </Grid.Col>

            {/* Abonelik bilgileri */}
            <Grid.Col span={6}>
              <Paper radius="md" shadow="xs" p="xl" sx={{ height: '100%' }}>
                <Text size="sm" weight={700} color="#2A2459" mb={16}>
                  Abonelik Bilgileri
                </Text>

                {sub ? (
                  <Stack spacing={0}>
                    <InfoRow
                      icon={<IconBook size={15} />}
                      label="Başlangıç Bülten No"
                      value={sub.start_bulletin_no}
                    />
                    <Divider color="#f1f3f5" />
                    <InfoRow
                      icon={<IconBook size={15} />}
                      label="Bitiş Bülten No"
                      value={sub.end_bulletin_no}
                    />
                    <Divider color="#f1f3f5" />
                    <InfoRow
                      icon={<IconRefresh size={15} />}
                      label="İşlenen Bülten Sayısı"
                      value={sub.bulletins_processed}
                    />
                    <Divider color="#f1f3f5" />
                    <InfoRow
                      icon={<IconAlertCircle size={15} />}
                      label="Yenileme Hatırlatıcısı (Bülten No)"
                      value={sub.renewal_reminder_at}
                    />
                    <Divider color="#f1f3f5" />
                    <InfoRow
                      icon={<IconCalendar size={15} />}
                      label="Oluşturma Tarihi"
                      value={fmtDate(sub.created_at)}
                    />
                    <Divider color="#f1f3f5" />
                    <Group spacing={12} noWrap py={6}>
                      <ThemeIcon variant="light" size={30} radius="md" color="violet">
                        <IconHash size={15} />
                      </ThemeIcon>
                      <Box>
                        <Text size={11} color="dimmed" lh={1.2}>Abonelik Durumu</Text>
                        <Badge
                          mt={4}
                          color={SUB_STATUS[sub.status]?.color ?? 'gray'}
                          variant="light"
                          size="sm"
                        >
                          {SUB_STATUS[sub.status]?.label ?? sub.status}
                        </Badge>
                      </Box>
                    </Group>
                  </Stack>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: 160,
                      gap: 8,
                    }}
                  >
                    <IconBook size={32} color="#ced4da" />
                    <Text size="sm" color="dimmed">
                      Abonelik kaydı bulunamadı.
                    </Text>
                  </Box>
                )}
              </Paper>
            </Grid.Col>

          </Grid>
        </Stack>
      </Box>
    </Box>
  )
}
