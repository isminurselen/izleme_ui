import { Paper, Text, Stack, UnstyledButton } from '@mantine/core'
import { IconBuilding } from '@tabler/icons-react'
import type { BranchOut } from '../api/core.ts'

interface BranchCardProps {
  branch: BranchOut
  selected?: boolean
  onClick: (branch: BranchOut) => void
}

export default function BranchCard({ branch, selected = false, onClick }: BranchCardProps) {
  return (
    <UnstyledButton onClick={() => onClick(branch)} sx={{ width: '100%' }}>
      <Paper
        p="xl"
        radius="md"
        sx={{
          border: selected ? '2px solid #2A2459' : '1.5px solid #dddbe9',
          backgroundColor: selected ? '#2A2459' : '#ffffff',
          cursor: 'pointer',
          transition: 'all 150ms ease',
          '&:hover': {
            backgroundColor: selected ? '#2A2459' : '#EEEDF7',
            borderColor: '#2A2459',
            boxShadow: '0 4px 16px rgba(134,124,211,0.25)',
          },
        }}
      >
        <Stack align="center" spacing="sm">
          <IconBuilding size={32} color={selected ? '#ffffff' : '#2A2459'} />
          <Text weight={600} size="sm" align="center" color={selected ? 'white' : '#2A2459'}>
            {branch.title}
          </Text>
        </Stack>
      </Paper>
    </UnstyledButton>
  )
}
