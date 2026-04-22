import { Drawer, NavLink, Stack, Divider, ActionIcon, Box } from '@mantine/core'
import { useNavigate } from 'react-router-dom'
import {
  IconShieldCheck,
  IconCertificate,
  IconPalette,
  IconLogout,
  IconX,
} from '@tabler/icons-react'
import logo from '../assets/destekpatent.png'
import { logout } from '../utils/auth.ts'

interface SidebarProps {
  opened: boolean
  onClose: () => void
}

interface NavItem {
  label: string
  icon: typeof IconShieldCheck
  href: string
  disabled?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Marka', icon: IconShieldCheck, href: '/marka/dashboard' },
  { label: 'Patent', icon: IconCertificate, href: '/anasayfa', disabled: true },
  { label: 'Tasarım', icon: IconPalette, href: '/anasayfa', disabled: true },
]

const navLinkSx = {
  borderRadius: 8,
  color: '#2A2459',
  fontWeight: 500,
  fontSize: 14,
  padding: '10px 12px',
  '&:hover': {
    backgroundColor: '#EEEDF7',
    color: '#2A2459',
  },
  '& .mantine-NavLink-label': { color: 'inherit' },
  '& .mantine-NavLink-icon': { color: 'inherit' },
} as const

export default function Sidebar({ opened, onClose }: SidebarProps) {
  const navigate = useNavigate()

  const handleNav = (href: string) => {
    onClose()
    navigate(href)
  }

  const handleLogout = () => {
    logout()
    onClose()
    navigate('/giris')
  }

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={280}
      padding={0}
      withCloseButton={false}
      styles={{
        body: {
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          padding: 0,
        },
      }}
    >
      {/* Kapat butonu — en üst sağ */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 12px 0' }}>
        <ActionIcon
          onClick={onClose}
          radius="md"
          size="md"
          aria-label="Menüyü kapat"
          sx={{
            color: '#2A2459',
            '&:hover': { backgroundColor: '#EEEDF7' },
          }}
        >
          <IconX size={18} stroke={2} />
        </ActionIcon>
      </Box>

      {/* Logo */}
      <Box sx={{ padding: '12px 20px 16px' }}>
        <img
          src={logo}
          alt="Destek Patent"
          style={{ height: 38, objectFit: 'contain', display: 'block' }}
        />
      </Box>

      <Divider color="rgba(42, 36, 89, 0.5)" />

      {/* Nav menüler */}
      <Stack spacing={2} p={12} sx={{ flex: 1 }}>
        {NAV_ITEMS.map(({ label, icon: Icon, href, disabled }) => (
          <NavLink
            key={label}
            label={disabled ? `${label} (Yakında)` : label}
            icon={<Icon size={19} stroke={1.6} />}
            onClick={() => !disabled && handleNav(href)}
            disabled={disabled}
            sx={{
              ...navLinkSx,
              ...(disabled && { opacity: 0.5, cursor: 'not-allowed' }),
            }}
          />
        ))}
      </Stack>

      {/* Ayraç + Çıkış */}
      <Stack spacing={0} pb={16} px={12}>
        <Divider mb={8} color="rgba(42, 36, 89, 0.5)" />
        <NavLink
          label="Çıkış Yap"
          icon={<IconLogout size={19} stroke={1.6} />}
          onClick={handleLogout}
          sx={{
            ...navLinkSx,
            color: '#e03131',
            '&:hover': {
              backgroundColor: '#fff5f5',
              color: '#c92a2a',
            },
          }}
        />
      </Stack>
    </Drawer>
  )
}
