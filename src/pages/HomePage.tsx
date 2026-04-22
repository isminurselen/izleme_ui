import { useNavigate } from 'react-router-dom'
import { Badge, Box, Text, UnstyledButton } from '@mantine/core'
import { HEADER_HEIGHT } from '../components/Header.tsx'

interface ProductCard {
  label: string
  to: string
  disabled?: boolean
}

const CARDS: ProductCard[] = [
  { label: 'Marka',   to: '/marka/dashboard' },
  { label: 'Patent',  to: '/anasayfa', disabled: true },
  { label: 'Tasarım', to: '/anasayfa', disabled: true },
]

export default function HomePage() {
  const navigate = useNavigate()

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
      <Box p={24}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {CARDS.map((card) => (
            <UnstyledButton
              key={card.label}
              aria-label={card.disabled ? `${card.label} (Yakında)` : card.label}
              aria-disabled={card.disabled || undefined}
              disabled={card.disabled}
              onClick={() => {
                if (card.disabled) return
                navigate(card.to)
              }}
              sx={{
                position: 'relative',
                backgroundColor: card.disabled ? '#8d86b3' : '#2A2459',
                borderRadius: 16,
                padding: '28px 48px',
                minWidth: 220,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: card.disabled ? 'not-allowed' : 'pointer',
                opacity: card.disabled ? 0.75 : 1,
                boxShadow: '0 4px 12px rgba(43, 49, 148, 0.2)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': card.disabled
                  ? undefined
                  : {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(43, 49, 148, 0.35)',
                    },
                '&:focus-visible': {
                  outline: '2px solid #fff',
                  outlineOffset: 3,
                },
              }}
            >
              <Text size="lg" weight={500} color="#fff">
                {card.label}
              </Text>
              {card.disabled && (
                <Badge
                  size="xs"
                  variant="filled"
                  color="gray"
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    color: '#fff',
                    textTransform: 'none',
                  }}
                >
                  Yakında
                </Badge>
              )}
            </UnstyledButton>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
