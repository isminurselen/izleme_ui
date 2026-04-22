import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Text,
  Anchor,
  Stack,
  Divider,
  Group,
  Checkbox,
  Alert,
} from '@mantine/core'
import { IconAlertCircle } from '@tabler/icons-react'
import { login } from '../utils/auth.ts'
import { setBulletinCache } from '../utils/bulletinCache.ts'
import { bulletinsApi } from '../api'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import logo from '../assets/destekpatent.png'

const CREDENTIALS = { email: 'admin@admin.com', password: '021320' }
const STORAGE_KEY = 'dp_remember'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')

  /* Kayıtlı e-posta adresini form açılışında yükle (şifre asla saklanmaz) */
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    try {
      const parsed = JSON.parse(saved) as { email?: string }
      if (parsed?.email) {
        setEmail(parsed.email)
        setRememberMe(true)
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (email === CREDENTIALS.email && password === CREDENTIALS.password) {
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ email }))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
      login()
      try {
        const res = await bulletinsApi.list({ sort: '-bulletin_number', page_size: 50 })
        setBulletinCache(res.items, res.items[0]?.id ?? null)
      } catch {
        // Cache doldurulamazsa BulletinContext kendi yedek fetch'ini yapar
      }
      navigate('/anasayfa', { replace: true })
    } else {
      setError('Email adresi veya şifre hatalı.')
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        paddingTop: HEADER_HEIGHT,
        paddingBottom: 50,
        background: 'linear-gradient(135deg, #f0f2f7 0%, #e8eaf6 100%)',
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        py={40}
        px={16}
      >
        <Paper
          radius="lg"
          shadow="md"
          p={{ base: 32, sm: 48 }}
          sx={{ width: '100%', maxWidth: 420, borderColor: 'rgba(42, 36, 89, 0.5)' }}
          withBorder
        >
          <form onSubmit={handleSubmit}>
            <Stack spacing="xl">

              <Box sx={{ textAlign: 'center' }}>
                <img
                  src={logo}
                  alt="Destek Patent"
                  style={{ height: 48, objectFit: 'contain' }}
                />
              </Box>

              <Divider />

              <Stack spacing="md">

                {error && (
                  <Alert
                    icon={<IconAlertCircle size={16} />}
                    color="red"
                    radius="md"
                    p="sm"
                  >
                    {error}
                  </Alert>
                )}

                <TextInput
                  label="Email Adresiniz"
                  placeholder="example@destekpatent.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.currentTarget.value)}
                  required
                  size="md"
                  radius="md"
                  styles={{
                    input: { '&:focus': { borderColor: 'rgba(42, 36, 89, 0.5)' } },
                    label: { fontWeight: 500, marginBottom: 6 },
                  }}
                />

                <Box>
                  <Group position="apart" mb={6}>
                    <Text size="sm" weight={500} color="#212529">
                      Şifreniz
                    </Text>
                    <Anchor
                      size="xs"
                      href="#"
                      sx={{ color: '#2A2459', '&:hover': { color: '#3B3570' } }}
                    >
                      Şifrenizi mi unuttunuz?
                    </Anchor>
                  </Group>
                  <PasswordInput
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.currentTarget.value)}
                    required
                    size="md"
                    radius="md"
                    styles={{
                      input: { '&:focus-within': { borderColor: 'rgba(42, 36, 89, 0.5)' } },
                    }}
                  />
                </Box>

                <Checkbox
                  label="Beni Hatırla"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.currentTarget.checked)}
                  size="sm"
                  sx={{
                    '& .mantine-Checkbox-input:checked': {
                      backgroundColor: '#2A2459',
                      borderColor: 'rgba(42, 36, 89, 0.5)',
                    },
                  }}
                />

                <Button
                  type="submit"
                  size="md"
                  fullWidth
                  radius="xl"
                  mt="xs"
                  sx={{
                    backgroundColor: '#2A2459',
                    transition: 'background-color 0.2s ease',
                    '&:hover': { backgroundColor: '#3B3570' },
                    '&:active': { backgroundColor: '#23278a' },
                  }}
                >
                  Giriş Yap
                </Button>
              </Stack>

            </Stack>
          </form>
        </Paper>
      </Box>

    </Box>
  )
}
