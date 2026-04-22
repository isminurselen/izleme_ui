import { Box, Text, Group, Stack, Paper, Button } from '@mantine/core'

export interface SimilarityScores {
  metin: number
  fonetik: number
  gorsel: number
  semantik: number
  niceSinif: number
}

export interface ReviewItem {
  id: string
  portfolyoMarka: string
  portfolyoMusteri: string
  portfolyoBasvuru: string
  portfolyoNiceClasses: number[]
  rakipMarka: string
  rakipMusteri: string
  rakipBasvuru: string
  rakipNiceClasses: number[]
  riskLevel: 'YÜKSEK' | 'ORTA' | 'DÜŞÜK'
  riskScore: number
  scores: SimilarityScores
  status: 'pending' | 'benzer' | 'benzer_degil'
}

const SCORE_META: { key: keyof SimilarityScores; label: string; color: string }[] = [
  { key: 'metin',     label: 'Metin',      color: '#3f9c3f' },
  { key: 'fonetik',   label: 'Fonetik',    color: '#2167b4' },
  { key: 'gorsel',    label: 'Görsel',     color: '#5f0e8a' },
  { key: 'semantik',  label: 'Semantik',   color: '#d24a08' },
  { key: 'niceSinif', label: 'Nice Sınıf', color: '#0a755a' },
]

const RISK_BG: Record<string, string> = {
  'YÜKSEK': 'rgba(236, 144, 151, 0.5)',
  'ORTA':   'rgba(247, 217, 84, 0.5)',
  'DÜŞÜK':  'rgba(63, 156, 63, 0.3)',
}

export function NiceClassBadge({ cls, filled }: { cls: number; filled: boolean }) {
  return (
    <Box
      sx={{
        width: 28,
        height: 28,
        border: '1px solid #2a2459',
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: filled ? '#2a2459' : '#f8f9fa',
        boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)',
        flexShrink: 0,
      }}
    >
      <Text
        sx={{ fontSize: 11, fontWeight: 500, color: filled ? '#ecebfa' : '#2a2459', lineHeight: 1 }}
      >
        {cls}
      </Text>
    </Box>
  )
}

export function SimilarityBars({ scores }: { scores: SimilarityScores }) {
  return (
    <Stack spacing={5}>
      {SCORE_META.map(({ key, label, color }) => {
        const value = scores[key]
        return (
          <Group key={key} spacing={8} noWrap align="center">
            <Text sx={{ fontSize: 10, color, width: 55, flexShrink: 0, lineHeight: 1.4 }}>
              {label}
            </Text>
            <Box
              sx={{
                width: 100,
                height: 8,
                backgroundColor: '#f8f9fa',
                border: `1px solid ${color}`,
                borderRadius: 32,
                overflow: 'hidden',
                padding: 1,
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  width: `${value}%`,
                  height: '100%',
                  backgroundColor: color,
                  borderRadius: 32,
                }}
              />
            </Box>
            <Text sx={{ fontSize: 10, color, width: 28, flexShrink: 0, lineHeight: 1.4 }}>
              {value}%
            </Text>
          </Group>
        )
      })}
    </Stack>
  )
}

export default function ReviewCard({
  item,
  onBenzer,
  onBenzerDegil,
}: {
  item: ReviewItem
  onBenzer: () => void
  onBenzerDegil: () => void
}) {
  const riskBg = RISK_BG[item.riskLevel] ?? RISK_BG['ORTA']
  const isDecided = item.status !== 'pending'

  return (
    <Paper
      radius="lg"
      sx={{
        border: `2px solid ${
          isDecided ? (item.status === 'benzer' ? '#3f9c3f' : '#ec9097') : '#2a2459'
        }`,
        boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)',
        padding: '16px 24px',
        width: '100%',
        backgroundColor: 'white',
        opacity: isDecided ? 0.75 : 1,
      }}
    >
      <Group position="apart" align="center" noWrap spacing={12}>
        {/* Portfolio mark */}
        <Box sx={{ flexShrink: 0, width: 220 }}>
          <Stack spacing={8}>
            <Stack spacing={4}>
              <Text sx={{ fontSize: 12, fontWeight: 700, color: '#2a2459' }}>
                PORTFOLYO MARKAMIZ
              </Text>
              <Text sx={{ fontSize: 13, fontWeight: 800, color: '#2a2459' }}>
                {item.portfolyoMarka}
              </Text>
              <Text sx={{ fontSize: 12, fontWeight: 500, color: '#2a2459', lineHeight: 1.4 }}>
                {'Müşteri: '}
                <strong>{item.portfolyoMusteri}</strong>
                {item.portfolyoBasvuru ? ` - Başvuru: ${item.portfolyoBasvuru}` : ''}
              </Text>
            </Stack>
            <Group spacing={6}>
              {item.portfolyoNiceClasses.map((cls) => (
                <NiceClassBadge key={cls} cls={cls} filled={false} />
              ))}
            </Group>
          </Stack>
        </Box>

        {/* Logos + risk badge + competitor info */}
        <Group spacing={12} align="center" noWrap sx={{ flexShrink: 0 }}>
          <Box
            sx={{
              width: 100,
              height: 100,
              backgroundColor: '#2a2459',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Text sx={{ fontSize: 24, fontWeight: 500, color: 'white' }}>Logo</Text>
          </Box>
          <Box
            sx={{
              width: 100,
              height: 100,
              backgroundColor: '#a59fd0',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Text sx={{ fontSize: 24, fontWeight: 500, color: 'white' }}>Logo</Text>
          </Box>
          <Stack spacing={10} sx={{ flexShrink: 0, maxWidth: 160 }}>
            <Box
              sx={{
                backgroundColor: riskBg,
                borderRadius: 16,
                padding: '4px 10px',
                display: 'inline-flex',
                alignSelf: 'flex-start',
              }}
            >
              <Text sx={{ fontSize: 12, fontWeight: 700, color: '#2a2459' }}>
                {`× ${item.riskLevel} ${item.riskScore}%`}
              </Text>
            </Box>
            <Text sx={{ fontSize: 13, fontWeight: 800, color: '#2a2459' }}>{item.rakipMarka}</Text>
            <Text sx={{ fontSize: 12, fontWeight: 500, color: '#2a2459', lineHeight: 1.4 }}>
              {'Müşteri: '}
              <strong>{item.rakipMusteri}</strong>
              {` - Başvuru: ${item.rakipBasvuru}`}
            </Text>
          </Stack>
        </Group>

        {/* Competitor nice classes */}
        <Group spacing={6} sx={{ flexShrink: 0 }}>
          {item.rakipNiceClasses.map((cls) => (
            <NiceClassBadge key={cls} cls={cls} filled={true} />
          ))}
        </Group>

        {/* Similarity bars */}
        <Box sx={{ flexShrink: 0 }}>
          <SimilarityBars scores={item.scores} />
        </Box>

        {/* Action buttons */}
        <Stack spacing={12} sx={{ flexShrink: 0, width: 120 }}>
          <Button
            fullWidth
            disabled={isDecided}
            onClick={onBenzer}
            sx={{
              backgroundColor: item.status === 'benzer' ? '#3f9c3f' : '#2a2459',
              border: '2px solid white',
              borderRadius: 8,
              fontSize: 13,
              boxShadow: '0px 2px 2px 0px rgba(134,124,211,0.5)',
              '&:hover': {
                backgroundColor: item.status === 'benzer' ? '#3f9c3f' : '#3b3570',
              },
              '&:disabled': {
                opacity: 1,
                backgroundColor: item.status === 'benzer' ? '#3f9c3f' : '#868e96',
              },
            }}
          >
            Benzer
          </Button>
          <Button
            fullWidth
            variant="outline"
            disabled={isDecided}
            onClick={onBenzerDegil}
            sx={{
              borderColor: item.status === 'benzer_degil' ? '#ec9097' : '#2a2459',
              color: item.status === 'benzer_degil' ? '#ec9097' : '#2a2459',
              borderWidth: 2,
              borderRadius: 8,
              fontSize: 13,
              boxShadow: '0px 2px 2px 0px rgba(134,124,211,0.5)',
              '&:hover': { backgroundColor: '#EEEDF7' },
              '&:disabled': { opacity: 1 },
            }}
          >
            Benzer Değil
          </Button>
        </Stack>
      </Group>
    </Paper>
  )
}
