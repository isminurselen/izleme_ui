import { useState } from 'react'
import { Box, Text, Group, Divider, Tooltip, Portal, Badge, Button } from '@mantine/core'
import type { ConfirmedOut } from '../api/types/similarity.ts'
import { logoUrl, trademarkLogoUrl } from '../api'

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

function getSourceLabel(source: string): string {
  const s = (source ?? '').toLowerCase()
  if (s === 'auto' || s === 'auto_detected' || s.includes('oto')) return 'Oto Onay'
  if (s === 'expert' || s.includes('uzman'))                       return 'Uzman Onayı'
  if (s === 'bisk')                                                 return 'BISK Onayı'
  return source ?? '-'
}

function getNotificationColor(status: string): string {
  if (status === 'sent')    return 'green'
  if (status === 'pending') return 'yellow'
  return 'gray'
}

function getNotificationLabel(status: string): string {
  if (status === 'sent')    return 'Gönderildi'
  if (status === 'pending') return 'Bekliyor'
  return status ?? '-'
}

function LogoPreview({ src, alt }: { src: string; alt: string }) {
  const [visible, setVisible] = useState(false)
  return (
    <Box
      sx={{ display: 'inline-block' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <LogoBox src={src} alt={alt} />
      {visible && (
        <Portal>
          <Box
            sx={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '25vw',
              backgroundColor: '#fff',
              border: '1px solid rgba(42, 36, 89, 0.3)',
              borderRadius: 8,
              padding: 8,
              zIndex: 9999,
              pointerEvents: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            }}
          >
            <img src={src} alt={alt} style={{ width: '100%', maxHeight: '50vh', objectFit: 'contain', display: 'block' }} />
          </Box>
        </Portal>
      )}
    </Box>
  )
}

function LogoBox({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <Box
      sx={{
        width: 96,
        height: 96,
        flexShrink: 0,
        border: '1px solid rgba(42, 36, 89, 0.5)',
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: '#f0f0f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {!failed && (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      )}
    </Box>
  )
}

function ScoreBox({ label, value, color }: { label: string; value: number; color: string }) {
  const borderColor = color
    .replace('#37b24d', 'rgba(55, 178, 77, 0.5)')
    .replace('#364fc7', 'rgba(54, 79, 199, 0.5)')
    .replace('#ae3ec9', 'rgba(174, 62, 201, 0.5)')
    .replace('#e8590c', 'rgba(232, 89, 12, 0.5)')
  return (
    <Box
      sx={{
        flex: 1,
        borderLeft: `4px solid ${borderColor}`,
        padding: '6px 10px',
        backgroundColor: '#fafafa',
        borderRadius: '0 4px 4px 0',
      }}
    >
      <Text sx={{ fontSize: 11, fontWeight: 600, color }}>{label}</Text>
      <Text sx={{ fontSize: 11, fontWeight: 700, color }}>{value}%</Text>
    </Box>
  )
}

function ClassBadge({ cls }: { cls: number }) {
  return (
    <Box
      sx={{
        fontSize: 11,
        fontWeight: 600,
        borderRadius: 4,
        padding: '2px 7px',
        backgroundColor: '#2A2459',
        color: '#fff',
        lineHeight: 1.4,
      }}
    >
      {cls}
    </Box>
  )
}

export interface ConfirmedCardProps {
  item: ConfirmedOut
  onWithdraw?: (id: string) => void
  isLoading?: boolean
}

export default function ConfirmedCard({ item, onWithdraw, isLoading }: ConfirmedCardProps) {
  const sim       = item.similarity
  const score     = toPercent(sim.total_score)
  const riskColor = getRiskColor(sim.risk_level)

  const tmSet          = new Set(sim.tm_nice_classes ?? [])
  const baSet          = new Set(sim.ba_nice_classes ?? [])
  const matchedClasses = Array.from(tmSet).filter((c) => baSet.has(c)).sort((a, b) => a - b)
  const hasClasses     = matchedClasses.length > 0

  const formattedDate = item.confirmed_at
    ? new Date(item.confirmed_at).toLocaleString('tr-TR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '-'

  const DIVIDER = 'rgba(42, 36, 89, 0.15)'

  return (
    <Box
      sx={{
        border: '1px solid rgba(42, 36, 89, 0.5)',
        borderRadius: 10,
        backgroundColor: '#fff',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        boxShadow: '0px 4px 2px rgba(134, 124, 211, 0.5)',
      }}
    >
      {/* Risk badge + Revert ID + Kaynak */}
      <Box px={16} py={12} sx={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
        <Box
          sx={{
            backgroundColor: riskColor,
            color: '#fff',
            fontWeight: 700,
            fontSize: 11,
            borderRadius: 20,
            padding: '3px 10px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            justifySelf: 'start',
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#fff', flexShrink: 0 }} />
          {getRiskLabel(sim.risk_level)} {score}%
        </Box>
        <Tooltip label={item.revert_target?.id ?? '-'} withinPortal position="bottom" withArrow disabled={!item.revert_target?.id}>
          <Text sx={{ fontSize: 10, color: '#adb5bd', fontFamily: 'monospace', maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'default', textAlign: 'center' }}>
            {item.revert_target?.id ?? ''}
          </Text>
        </Tooltip>
        <Text sx={{ fontSize: 12, color: '#868e96', justifySelf: 'end' }}>
          {getSourceLabel(item.source)}
        </Text>
      </Box>

      <Divider color={DIVIDER} />

      {/* Logolar */}
      <Group position="center" spacing={24} py={16}>
        <LogoPreview src={trademarkLogoUrl(sim.tm_id)} alt={sim.tm_name} />
        <LogoPreview src={logoUrl(sim.ba_id)} alt={sim.ba_mark_name} />
      </Group>

      <Divider color={DIVIDER} />

      {/* İki sütun bilgi */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr' }}>
        <Box p={16} sx={{ minWidth: 0 }}>
          <Text sx={{ fontSize: 11, color: '#868e96', marginBottom: 4 }}>Portföy Markası</Text>
          <Tooltip label={sim.tm_name} multiline withinPortal maw={240} position="top" withArrow>
            <Text
              sx={{
                fontSize: 13, fontWeight: 700, color: '#2A2459',
                overflow: 'hidden', textOverflow: 'ellipsis',
                display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical',
                cursor: 'default', minHeight: '1.2em',
              }}
            >
              {sim.tm_name}
            </Text>
          </Tooltip>
          <Tooltip label={sim.customer_name} withinPortal position="bottom" withArrow>
            <Text sx={{ fontSize: 11, color: '#868e96', marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'default' }}>
              Firma: {sim.customer_name}
            </Text>
          </Tooltip>
        </Box>

        <Box sx={{ backgroundColor: DIVIDER }} />

        <Box p={16} sx={{ minWidth: 0 }}>
          <Text sx={{ fontSize: 11, color: '#868e96', marginBottom: 4 }}>
            {sim.ba_application_number}
          </Text>
          <Tooltip label={sim.ba_mark_name} multiline withinPortal maw={240} position="top" withArrow>
            <Text
              sx={{
                fontSize: 13, fontWeight: 700, color: '#e03131',
                overflow: 'hidden', textOverflow: 'ellipsis',
                display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical',
                cursor: 'default', minHeight: '1.2em',
              }}
            >
              {sim.ba_mark_name}
            </Text>
          </Tooltip>
          <Tooltip label={sim.ba_applicant_name} withinPortal position="bottom" withArrow>
            <Text sx={{ fontSize: 11, color: '#868e96', marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'default' }}>
              Firma: {sim.ba_applicant_name}
            </Text>
          </Tooltip>
        </Box>
      </Box>

      {/* Çakışan sınıf badge'leri */}
      {hasClasses && (
        <>
          <Divider color={DIVIDER} />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', padding: '10px 16px', gap: 0 }}>
            <Group spacing={4} sx={{ flexWrap: 'wrap', paddingRight: 8 }}>
              {matchedClasses.map((cls) => <ClassBadge key={cls} cls={cls} />)}
            </Group>
            <Box sx={{ backgroundColor: DIVIDER }} />
            <Group spacing={4} sx={{ flexWrap: 'wrap', paddingLeft: 8 }}>
              {matchedClasses.map((cls) => <ClassBadge key={cls} cls={cls} />)}
            </Group>
          </Box>
        </>
      )}

      <Divider color={DIVIDER} />

      {/* Skor kutuları */}
      <Group spacing={8} px={16} py={14} grow>
        <ScoreBox label="Metin"    value={toPercent(sim.text_score)}     color="#37b24d" />
        <ScoreBox label="Fonetik"  value={toPercent(sim.phonetic_score)} color="#364fc7" />
        <ScoreBox label="Görsel"   value={toPercent(sim.visual_score)}   color="#ae3ec9" />
        <ScoreBox label="Şemantik" value={toPercent(sim.semantic_score)} color="#e8590c" />
      </Group>

      <Divider color={DIVIDER} />

      {/* Onay bilgileri */}
      <Group position="apart" px={16} py={12} noWrap>
        <Box sx={{ minWidth: 0 }}>
          <Text sx={{ fontSize: 11, color: '#868e96' }}>{item.confirmed_by || '-'}</Text>
          <Text sx={{ fontSize: 11, color: '#2A2459', fontWeight: 600 }}>{formattedDate}</Text>
        </Box>
        <Badge
          color={getNotificationColor(item.notification_status)}
          variant="light"
          size="sm"
          sx={{ flexShrink: 0 }}
        >
          {getNotificationLabel(item.notification_status)}
        </Badge>
      </Group>

      <Divider color={DIVIDER} />

      {/* Butonlar */}
      <Group px={16} py={12} grow>
        <Button
          variant="outline"
          disabled
          sx={{
            borderColor: 'rgba(42, 36, 89, 0.5)',
            color: '#2A2459',
            backgroundColor: '#fff',
            '&:disabled': { backgroundColor: '#fff', color: '#2A2459', borderColor: 'rgba(42, 36, 89, 0.5)', opacity: 0.5 },
          }}
        >
          EMTIA
        </Button>
        <Button
          disabled={!onWithdraw || isLoading || !item.revert_target?.id}
          loading={isLoading}
          onClick={() => onWithdraw?.(item.revert_target!.id)}
          sx={{
            backgroundColor: '#2A2459',
            color: '#fff',
            '&:hover': { backgroundColor: '#3B3570' },
            '&:disabled': { backgroundColor: '#2A2459', color: '#fff', opacity: 0.5 },
          }}
        >
          Geri Çek
        </Button>
      </Group>
    </Box>
  )
}
