import { useState } from 'react'
import { Box, Group, UnstyledButton, ActionIcon, Select } from '@mantine/core'
import { useNavigate, useLocation } from 'react-router-dom'
import { IconMenu2 } from '@tabler/icons-react'
import logo from '../assets/destekpatent.png'
import { isAuthenticated } from '../utils/auth.ts'
import Sidebar from './Sidebar.tsx'
import { useBulletin } from '../context/BulletinContext.tsx'

export const HEADER_HEIGHT = 68

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isLoginPage = location.pathname === '/giris'
  const { bulletins, selectedId, setSelectedId } = useBulletin()

  const selectData = bulletins.map((b) => ({
    value: b.id,
    label: `Bülten: ${b.bulletin_number}`,
  }))

  const handleLogoClick = () => {
    if (isAuthenticated()) navigate('/anasayfa')
  }

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          height: HEADER_HEIGHT,
          backgroundColor: '#ffffff',
          borderBottom: '1.5px solid #dddbe9',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {isLoginPage ? (
          <Group position="center" sx={{ width: '100%', padding: '0 24px' }}>
            <UnstyledButton
              onClick={handleLogoClick}
              aria-label="Anasayfa"
              sx={{ cursor: isAuthenticated() ? 'pointer' : 'default' }}
            >
              <img
                src={logo}
                alt="Destek Patent"
                style={{ height: 'clamp(28px, 4vw, 44px)', objectFit: 'contain', display: 'block' }}
              />
            </UnstyledButton>
          </Group>
        ) : (
          <Group position="apart" sx={{ width: '100%', padding: '0 24px' }}>
            <UnstyledButton onClick={handleLogoClick} aria-label="Anasayfa">
              <img
                src={logo}
                alt="Destek Patent"
                style={{ height: 'clamp(28px, 4vw, 44px)', objectFit: 'contain', display: 'block' }}
              />
            </UnstyledButton>
            <Group spacing={12}>
              {!isLoginPage && bulletins.length > 0 && (
                <Select
                  data={selectData}
                  value={selectedId}
                  onChange={setSelectedId}
                  size="sm"
                  radius="md"
                  placeholder="Bülten seçin"
                  aria-label="Bülten seçin"
                  withinPortal
                  sx={{ minWidth: 220 }}
                  styles={{
                    label: { color: '#2A2459', fontWeight: 600, fontSize: 12 },
                    input: { borderColor: 'rgba(42, 36, 89, 0.5)', color: '#2A2459', fontWeight: 600 },
                  }}
                />
              )}
              {/* Hamburger ikonu — şimdilik gizli, Sidebar bileşeni korunuyor */}
              <ActionIcon
                variant="filled"
                radius="xl"
                size="lg"
                onClick={() => setSidebarOpen(true)}
                aria-label="Menüyü aç"
                sx={{ display: 'none' }}
              >
                <IconMenu2 size={20} color="#fff" />
              </ActionIcon>
            </Group>
          </Group>
        )}
      </Box>

      {!isLoginPage && (
        <Sidebar opened={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}
    </>
  )
}
