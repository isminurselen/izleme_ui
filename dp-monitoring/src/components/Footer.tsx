import { Box, Text } from '@mantine/core'

export const FOOTER_HEIGHT = 42

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'white',
        height: FOOTER_HEIGHT,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingRight: 24,
        borderTop: '1.5px solid #dddbe9',
        flexShrink: 0,
        position: 'fixed',
        bottom: 0,
        right: 0
      }}
    >
      <Text size="xs" sx={{ color: '#4e4a7c' }}>
        © 2025 Destek Patent A.Ş. Tüm hakları saklıdır.
      </Text>
    </Box>
  )
}
