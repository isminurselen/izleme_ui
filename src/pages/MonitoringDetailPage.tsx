import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Box,
  Text,
  Button,
  Badge,
  Paper,
  Group,
  Stack,
  Progress,
  Divider,
} from '@mantine/core'
import {
  IconChevronLeft,
  IconChevronRight,
  IconBrandFinder,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import {
  MARKA_DATA,
  RISK_BADGE_COLORS,
  generateResults,
  type MonitoringResult,
  type RiskSeviyesi,
} from '../data/markaData.ts'

/* Benzerlik çubuğunun rengi: yüksek = kırmızı, orta = turuncu, düşük = yeşil */
const barColor = (val: number) => {
  if (val >= 70) return 'red'
  if (val >= 40) return 'orange'
  return 'green'
}

/* Logo placeholder */
const LogoBox = ({ size = 72, bg = '#e8eaf6' }: { size?: number; bg?: string }) => (
  <Box
    sx={{
      width: size,
      height: size,
      minWidth: size,
      backgroundColor: bg,
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <IconBrandFinder size={size * 0.45} color="#9ba0d7" />
  </Box>
)

/* Tek bir izleme sonucu kartı */
function ResultCard({
  result,
  decision,
  onDecide,
}: {
  result: MonitoringResult
  decision: 'Benzer' | 'Değil' | null
  onDecide: (d: 'Benzer' | 'Değil') => void
}) {
  const risk = result.riskSeviyesi as RiskSeviyesi
  const bars = [
    { label: 'Sınıf', value: result.sinifBenzerlik },
    { label: 'Mal', value: result.malBenzerlik },
    { label: 'Görsel', value: result.gorselBenzerlik },
  ]

  return (
    <Paper
      radius="md"
      shadow="xs"
      p={0}
      sx={{ overflow: 'hidden', border: '1px solid rgba(42, 36, 89, 0.5)' }}
    >
      {/* Risk badge şeridi */}
      <Box
        sx={{
          backgroundColor:
            risk === 'YÜKSEK RİSK'
              ? '#fff5f5'
              : risk === 'ORTA RİSK'
              ? '#fff9f0'
              : '#f0fff4',
          padding: '6px 16px',
          borderBottom: '1px solid rgba(42, 36, 89, 0.5)',
        }}
      >
        <Badge
          color={RISK_BADGE_COLORS[risk]}
          variant="filled"
          size="sm"
          radius="sm"
        >
          {risk}
        </Badge>
      </Box>

      {/* İçerik */}
      <Box p="md">
        <Group position="apart" align="flex-start" noWrap>
          {/* Sol: logo + bilgi */}
          <Group align="flex-start" noWrap sx={{ flex: 1 }}>
            <LogoBox size={64} />
            <Box>
              <Text weight={600} size="sm" color="#212529">
                {result.markaAdi}
              </Text>
              <Text size="xs" color="dimmed" mt={4}>
                Müşteri: {result.musteri}
              </Text>
              <Text size="xs" color="dimmed">
                Başvuru No: {result.basvuruNo}
              </Text>
            </Box>
          </Group>

          {/* Sağ: benzerlik çubukları + butonlar */}
          <Group align="center" spacing={24} noWrap sx={{ flexShrink: 0 }}>
            {/* Progress barlar */}
            <Box sx={{ width: 200 }}>
              <Stack spacing={6}>
                {bars.map((bar) => (
                  <Box key={bar.label}>
                    <Group position="apart" mb={2}>
                      <Text size="xs" color="dimmed" weight={500}>
                        {bar.label}
                      </Text>
                      <Text size="xs" weight={600} color={barColor(bar.value)}>
                        %{bar.value}
                      </Text>
                    </Group>
                    <Progress
                      value={bar.value}
                      color={barColor(bar.value)}
                      size="sm"
                      radius="xl"
                    />
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Karar butonları */}
            <Stack spacing={8} sx={{ minWidth: 110 }}>
              <Button
                size="xs"
                radius="md"
                fullWidth
                onClick={() => onDecide('Benzer')}
                sx={
                  decision === 'Benzer'
                    ? {
                        backgroundColor: '#2A2459',
                        color: '#fff',
                        '&:hover': { backgroundColor: '#3B3570' },
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: '#2A2459',
                        border: '1px solid rgba(42, 36, 89, 0.5)',
                        '&:hover': { backgroundColor: '#EEEDF7' },
                      }
                }
              >
                Benzer
              </Button>
              <Button
                size="xs"
                radius="md"
                fullWidth
                onClick={() => onDecide('Değil')}
                sx={
                  decision === 'Değil'
                    ? {
                        backgroundColor: '#868e96',
                        color: '#fff',
                        '&:hover': { backgroundColor: '#6c757d' },
                      }
                    : {
                        backgroundColor: 'transparent',
                        color: '#868e96',
                        border: '1px solid rgba(42, 36, 89, 0.5)',
                        '&:hover': { backgroundColor: '#f8f9fa' },
                      }
                }
              >
                Değil
              </Button>
            </Stack>
          </Group>
        </Group>
      </Box>
    </Paper>
  )
}

export default function MonitoringDetailPage() {
  const navigate = useNavigate()
  const { id: idParam } = useParams<{ id: string }>()
  const markaId = parseInt(idParam ?? '1', 10)

  const currentIndex = MARKA_DATA.findIndex((r) => r.id === markaId)
  const marka = MARKA_DATA[currentIndex]
  const results = generateResults(markaId)

  /* Karar durumları — her sonuç için 'Benzer' | 'Değil' | null */
  const [decisions, setDecisions] = useState<Record<number, 'Benzer' | 'Değil' | null>>(
    () => Object.fromEntries(results.map((r) => [r.id, r.durum])),
  )

  const decide = (resultId: number, d: 'Benzer' | 'Değil') => {
    setDecisions((prev) => ({ ...prev, [resultId]: prev[resultId] === d ? null : d }))
  }

  const benzerSayisi = Object.values(decisions).filter((d) => d === 'Benzer').length
  const degil = Object.values(decisions).filter((d) => d === 'Değil').length
  const bekleyen = results.length - benzerSayisi - degil

  const prevMarka = MARKA_DATA[currentIndex - 1]
  const nextMarka = MARKA_DATA[currentIndex + 1]

  if (!marka) return null

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        paddingTop: HEADER_HEIGHT,
        paddingBottom: 50,
        backgroundColor: '#f5f6fa',
      }}
    >
      {/* Alt navigasyon şeridi */}
      <Box
        sx={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid rgba(42, 36, 89, 0.5)',
          padding: '10px 24px',
        }}
      >
        <Group position="apart" align="center">
          <Button
            variant="outline"
            size="sm"
            radius="md"
            leftIcon={<IconChevronLeft size={16} />}
            disabled={!prevMarka}
            onClick={() => prevMarka && navigate(`/marka/${prevMarka.id}`)}
            sx={{
              borderColor: 'rgba(42, 36, 89, 0.5)',
              color: '#2A2459',
              '&:hover': { backgroundColor: '#EEEDF7' },
              '&:disabled': { opacity: 0.4 },
            }}
          >
            Önceki Marka
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Text size="sm" weight={600} color="#2A2459">
              {currentIndex + 1} / {MARKA_DATA.length}
            </Text>
            <Text size="xs" color="dimmed">
              {marka.izlenecekMarkaAdi}
            </Text>
          </Box>

          <Button
            size="sm"
            radius="md"
            rightIcon={<IconChevronRight size={16} />}
            disabled={!nextMarka}
            onClick={() => nextMarka && navigate(`/marka/${nextMarka.id}`)}
            sx={{
              backgroundColor: '#2A2459',
              '&:hover': { backgroundColor: '#3B3570' },
              '&:disabled': { opacity: 0.4 },
            }}
          >
            Sonraki Marka
          </Button>
        </Group>
      </Box>

      {/* Listeye Dön — nav şeridinin hemen altı */}
      <Box px={24} pt={16}>
        <Button
          variant="subtle"
          size="xs"
          leftIcon={<IconChevronLeft size={14} />}
          onClick={() => navigate('/marka/izleme')}
          sx={{ color: '#868e96', paddingLeft: 0 }}
        >
          Listeye Dön
        </Button>
      </Box>

      {/* İçerik */}
      <Box p={24} pt={8} sx={{ flex: 1 }}>
        <Stack spacing={16}>

          {/* Portfolio / Ana marka kartı */}
          <Paper
            radius="lg"
            p="lg"
            sx={{
              background: 'linear-gradient(135deg, #2A2459 0%, #3B3570 100%)',
              color: '#ffffff',
            }}
          >
            <Group position="apart" align="center" noWrap>
              {/* Logo + bilgi */}
              <Group align="center" spacing="md" noWrap>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    minWidth: 80,
                    backgroundColor: 'rgba(255,255,255,0.15)',
                    borderRadius: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconBrandFinder size={36} color="rgba(255,255,255,0.7)" />
                </Box>

                <Box>
                  <Text weight={700} size="lg" color="#fff">
                    {marka.izlenecekMarkaAdi}
                  </Text>
                  <Text size="xs" color="rgba(255,255,255,0.7)" mt={4}>
                    Müşteri: {marka.firma}
                  </Text>
                  <Text size="xs" color="rgba(255,255,255,0.7)">
                    Başvuru No: {marka.basvuruNo} &nbsp;|&nbsp; Sınıflar: {marka.siniflar}
                  </Text>
                  <Text size="xs" color="rgba(255,255,255,0.7)">
                    Referans: {marka.referansNo} &nbsp;|&nbsp; {marka.baslangicTarihi} – {marka.bitisTarihi}
                  </Text>
                </Box>
              </Group>

              {/* İstatistikler */}
              <Group spacing={0} sx={{ flexShrink: 0 }}>
                {[
                  { label: 'Bulunan', value: results.length },
                  { label: 'Benzer', value: benzerSayisi },
                  { label: 'Bekleyen', value: bekleyen },
                  { label: 'Değil', value: degil },
                ].map((stat, i) => (
                  <Box key={stat.label}>
                    {i > 0 && (
                      <Divider
                        orientation="vertical"
                        sx={{ borderColor: 'rgba(255,255,255,0.25)', margin: '0 20px', height: 48, alignSelf: 'center' }}
                      />
                    )}
                    <Box sx={{ textAlign: 'center', padding: '0 20px' }}>
                      <Text size="xl" weight={700} color="#fff">
                        {stat.value}
                      </Text>
                      <Text size="xs" color="rgba(255,255,255,0.7)">
                        {stat.label}
                      </Text>
                    </Box>
                  </Box>
                ))}
              </Group>
            </Group>
          </Paper>

          {/* İzleme sonuçları */}
          {results.map((result) => (
            <ResultCard
              key={result.id}
              result={result}
              decision={decisions[result.id] ?? null}
              onDecide={(d) => decide(result.id, d)}
            />
          ))}

          {/* Listeye Dön — sonuçların altı */}
          <Button
            variant="subtle"
            size="xs"
            leftIcon={<IconChevronLeft size={14} />}
            onClick={() => navigate('/marka/izleme')}
            sx={{ color: '#868e96', paddingLeft: 0, alignSelf: 'flex-start' }}
          >
            Listeye Dön
          </Button>

        </Stack>
      </Box>

    </Box>
  )
}
