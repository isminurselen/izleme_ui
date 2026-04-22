import { Box, Text, Group, Stack, Progress, Button } from '@mantine/core'
import { IconArrowRight } from '@tabler/icons-react'
import type { ConfirmedOut } from '../api/types/similarity.ts'

function toPercent(score: number): number {
  return Math.round((score > 1 ? score / 100 : score) * 100)
}

function getRiskColor(riskLevel: string): string {
  const r = riskLevel?.toLowerCase()
  if (r === 'high'   || r?.includes('yüksek')) return '#e03131'
  if (r === 'medium' || r?.includes('orta'))   return '#f76707'
  return '#37b24d'
}

function getRiskLabel(riskLevel: string): string {
  const r = riskLevel?.toLowerCase()
  if (r === 'high'   || r?.includes('yüksek')) return 'YÜKSEK'
  if (r === 'medium' || r?.includes('orta'))   return 'ORTA'
  return 'DÜŞÜK'
}

export function getSourceLabel(source: string): string {
  const s = (source ?? '').toLowerCase()
  if (s === 'auto' || s === 'auto_detected' || s.includes('oto')) return 'Oto Onay'
  if (s === 'expert' || s.includes('uzman')) return 'Uzman Onayı'
  if (s === 'bisk')                          return 'BISK Onayı'
  return source ?? '-'
}

function getNotificationStatus(status: string): string {
  if (status === 'pending') return 'Bildirim Bekliyor'
  if (status === 'sent')    return 'Bildirim Gönderildi'
  return status ?? '-'
}

interface ScoreBarProps {
  label: string
  value: number
  color: string
  labelColor: string
}

function ScoreBar({ label, value, color, labelColor }: ScoreBarProps) {
  return (
    <Group spacing={6} noWrap sx={{ width: '100%' }}>
      <Text sx={{ fontSize: 10, color: labelColor, width: 56, flexShrink: 0 }}>{label}</Text>
      <Progress value={value} color={color} size={6} radius="xl" sx={{ flex: 1 }} />
      <Text sx={{ fontSize: 10, color: '#868e96', width: 28, textAlign: 'right' }}>{value}%</Text>
    </Group>
  )
}

export interface ApprovedCardProps {
  item: ConfirmedOut
}

export default function ApprovedCard({ item }: ApprovedCardProps) {
  const sim       = item.similarity
  const score     = toPercent(sim.total_score)
  const riskColor = getRiskColor(sim.risk_level)

  const formattedDate = item.confirmed_at
    ? new Date(item.confirmed_at)
        .toLocaleString('tr-TR', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
        })
        .replace(',', ' -')
    : '-'

  return (
    <Box
      sx={{
        border: '1.5px solid rgba(42, 36, 89, 0.5)',
        borderRadius: 10,
        padding: '14px 20px',
        backgroundColor: '#fff',
        display: 'flex',
        alignItems: 'center',
        gap: 20,
      }}
    >
      {/* Sol: risk badge + marka bilgileri */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Group spacing={8} mb={8} align="center">
          <Box
            sx={{
              backgroundColor: riskColor,
              color: '#fff',
              fontWeight: 700,
              fontSize: 11,
              borderRadius: 20,
              padding: '3px 10px',
              whiteSpace: 'nowrap',
              display: 'inline-block',
            }}
          >
            {getRiskLabel(sim.risk_level)} {score}%
          </Box>
          <Text sx={{ fontSize: 12, color: '#868e96' }}>
            {getSourceLabel(item.source)}
          </Text>
        </Group>

        <Group spacing={6} mb={4} noWrap>
          <Text
            sx={{
              fontSize: 13, fontWeight: 600, color: '#2A2459',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}
          >
            {sim.tm_name}
          </Text>
          <IconArrowRight size={14} color="#868e96" style={{ flexShrink: 0 }} />
          <Text
            sx={{
              fontSize: 13, fontWeight: 600, color: '#e03131',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}
          >
            {sim.ba_mark_name}
          </Text>
        </Group>

        <Text sx={{ fontSize: 12, fontWeight: 600, color: '#2A2459', marginBottom: 2 }}>
          {sim.ba_application_number} - Bülten {sim.ba_bulletin_number} - {sim.ba_applicant_name}
        </Text>
        <Text sx={{ fontSize: 12, color: '#2A2459' }}>
          Müşteri: {sim.customer_name}
        </Text>
      </Box>

      {/* Sağ: skor çubukları + karar durumu */}
      <Box sx={{ flexShrink: 0, display: 'flex', gap: 24, alignItems: 'center' }}>
        <Stack spacing={4} sx={{ width: 200 }}>
          <ScoreBar label="Metin"      value={toPercent(sim.text_score)}       color="teal"   labelColor="#37b24d" />
          <ScoreBar label="Fonetik"    value={toPercent(sim.phonetic_score)}    color="indigo" labelColor="#364fc7" />
          <ScoreBar label="Görsel"     value={toPercent(sim.visual_score)}      color="grape"  labelColor="#ae3ec9" />
          <ScoreBar label="Şemantik"   value={toPercent(sim.semantic_score)}    color="orange" labelColor="#e8590c" />
          <ScoreBar label="Nice Sınıf" value={toPercent(sim.nice_class_score)}  color="teal"   labelColor="#37b24d" />
        </Stack>

        <Box sx={{ textAlign: 'right', minWidth: 130 }}>
          <Text sx={{ fontSize: 13, fontWeight: 700, color: '#2A2459' }}>
            {getNotificationStatus(item.notification_status)}
          </Text>
          <Text sx={{ fontSize: 11, color: '#2A2459' }}>{formattedDate}</Text>
          <Text sx={{ fontSize: 11, color: '#2A2459' }}>{item.confirmed_by}</Text>
        </Box>
      </Box>

      {/* Geri Çek */}
      <Button
        variant="outline"
        size="sm"
        disabled
        sx={{
          borderColor: 'rgba(42, 36, 89, 0.5)',
          color: '#2A2459',
          flexShrink: 0,
          '&:hover': { backgroundColor: '#EEEDF7' },
        }}
      >
        Geri Çek
      </Button>
    </Box>
  )
}
