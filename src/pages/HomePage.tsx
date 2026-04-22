import { useNavigate } from 'react-router-dom'
import { Box, Text, UnstyledButton } from '@mantine/core'
import { HEADER_HEIGHT } from '../components/Header.tsx'

const CARDS = [
  { label: 'Marka', to: '/marka/dashboard' },
  { label: 'Patent', to: '/anasayfa' },
  { label: 'Tasarım', to: '/anasayfa' },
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
              onClick={() => navigate(card.to)}
              sx={{
                backgroundColor: '#2A2459',
                borderRadius: 16,
                padding: '28px 48px',
                minWidth: 220,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(43, 49, 148, 0.2)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 24px rgba(43, 49, 148, 0.35)',
                },
              }}
            >
              <Text size="lg" weight={500} color="#fff">
                {card.label}
              </Text>
            </UnstyledButton>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
