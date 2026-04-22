import { useEffect, useMemo, useState } from 'react'
import { Box, Text, Badge } from '@mantine/core'
import { MantineReactTable } from 'mantine-react-table'
import type { MRT_ColumnDef } from 'mantine-react-table'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { monitoringApi } from '../api'
import type { MonitoringContractOut } from '../api'

function colSize(header: string): number {
  return Math.ceil(header.length * 8.5 + 80)
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const STATUS: Record<string, { label: string; color: string }> = {
  approved: { label: 'Onaylı',     color: 'green'  },
  pending:  { label: 'Beklemede',  color: 'yellow' },
  rejected: { label: 'Reddedildi', color: 'red'    },
}

export default function SozlesmelerPage() {
  const [data, setData]             = useState<MonitoringContractOut[]>([])
  const [rowCount, setRowCount]     = useState(0)
  const [isLoading, setIsLoading]   = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const [globalFilter, setGlobalFilter] = useState('')

  useEffect(() => {
    setIsLoading(true)
    monitoringApi
      .listContracts({
        q: globalFilter || null,
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
      })
      .then((res) => {
        setData(res.items)
        setRowCount(res.count)
      })
      .catch((err) => console.error('[SozlesmelerPage] listContracts →', err))
      .finally(() => setIsLoading(false))
  }, [pagination.pageIndex, pagination.pageSize, globalFilter])

  const columns = useMemo<MRT_ColumnDef<MonitoringContractOut>[]>(
    () => [
      {
        accessorKey: 'contract_ref',
        header: 'Referans No',
        size: colSize('Referans No'),
        Cell: ({ cell }) => (
          <Text sx={{ color: '#2A2459', fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>
            {cell.getValue<string>()}
          </Text>
        ),
      },
      {
        accessorKey: 'customer_name',
        header: 'Müşteri Adı',
        size: 220,
        Cell: ({ cell }) => (
          <Text sx={{ fontSize: 13, whiteSpace: 'normal', lineHeight: 1.4 }}>
            {cell.getValue<string>()}
          </Text>
        ),
      },
      {
        accessorKey: 'trademark_name',
        header: 'Marka Adı',
        size: colSize('Marka Adı'),
        Cell: ({ cell }) => (
          <Text sx={{ color: '#2A2459', fontWeight: 500 }}>
            {cell.getValue<string>()}
          </Text>
        ),
      },
      {
        accessorKey: 'application_number',
        header: 'Başvuru No',
        size: colSize('Başvuru No'),
      },
      {
        accessorKey: 'status',
        header: 'Durum',
        size: colSize('Durum'),
        Cell: ({ cell }) => {
          const val = cell.getValue<string>()
          const s = STATUS[val]
          return (
            <Badge color={s?.color ?? 'gray'} variant="light" size="sm">
              {s?.label ?? val}
            </Badge>
          )
        },
      },
      {
        accessorKey: 'rejection_reason',
        header: 'Red Nedeni',
        size: colSize('Red Nedeni'),
        Cell: ({ cell }) => {
          const v = cell.getValue<string>()
          return <Text sx={{ color: v ? '#c92a2a' : '#adb5bd', fontSize: 13 }}>{v || '—'}</Text>
        },
      },
      {
        accessorKey: 'alert_email',
        header: 'Bildirim E-posta',
        size: colSize('Bildirim E-posta'),
      },
      {
        accessorKey: 'countries',
        header: 'Ülkeler',
        size: colSize('Ülkeler'),
        enableSorting: false,
        Cell: ({ cell }) => (cell.getValue<string[]>() ?? []).join(', ') || '—',
      },
      {
        accessorKey: 'notes',
        header: 'Notlar',
        size: 200,
        Cell: ({ cell }) => {
          const v = cell.getValue<string>()
          return <Text sx={{ color: v ? '#333' : '#adb5bd', fontSize: 12, whiteSpace: 'normal', lineHeight: 1.4 }}>{v || '—'}</Text>
        },
      },
      {
        accessorKey: 'approved_at',
        header: 'Onay Tarihi',
        size: colSize('Onay Tarihi'),
        Cell: ({ cell }) => fmtDate(cell.getValue<string | null>()),
      },
      {
        accessorKey: 'approved_by',
        header: 'Onaylayan',
        size: colSize('Onaylayan'),
        Cell: ({ cell }) => {
          const v = cell.getValue<string>()
          return <Text sx={{ color: v ? '#333' : '#adb5bd', fontSize: 13 }}>{v || '—'}</Text>
        },
      },
    ],
    [],
  )

  const { pageIndex, pageSize } = pagination
  const from = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const to   = Math.min((pageIndex + 1) * pageSize, rowCount)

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
      <Box p={24} sx={{ flex: 1 }}>
        <MantineReactTable
          columns={columns}
          data={data}
          manualPagination
          rowCount={rowCount}
          onPaginationChange={(updater) =>
            setPagination((prev) =>
              typeof updater === 'function' ? updater(prev) : updater,
            )
          }
          manualFiltering
          onGlobalFilterChange={(val) => {
            setGlobalFilter(val ?? '')
            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
          }}
          state={{ pagination, globalFilter, isLoading }}
          enableColumnFilters={false}
          enableGlobalFilter
          enableSorting={false}
          enableColumnOrdering
          enablePagination
          enableColumnResizing
          columnResizeMode="onChange"
          enableDensityToggle={false}
          enableFullScreenToggle={false}
          positionGlobalFilter="right"
          initialState={{ showGlobalFilter: true }}
          mantineSearchTextInputProps={{
            placeholder: 'Arayarak filtrele',
            sx: { minWidth: 280 },
            size: 'sm',
          }}
          mantinePaperProps={{
            shadow: 'xs',
            radius: 'md',
            sx: { overflow: 'hidden' },
          }}
          mantineTableProps={{
            striped: true,
            highlightOnHover: true,
            withBorder: false,
            withColumnBorders: true,
            sx: {
              '& thead tr th': {
                backgroundColor: '#2A2459',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
                whiteSpace: 'nowrap',
              },
              '& tbody tr:nth-of-type(even) td': {
                backgroundColor: '#f5f6fd',
              },
            },
          }}
          mantineTableHeadCellProps={{ sx: { padding: '12px 14px' } }}
          mantineTableBodyCellProps={{ sx: { fontSize: 13, padding: '10px 14px' } }}
          renderBottomToolbarCustomActions={() => (
            <Text size="sm" color="dimmed" sx={{ alignSelf: 'center' }}>
              {rowCount} Kayıttan {from}–{to} arasındaki kayıtlar gösterilmektedir
            </Text>
          )}
          localization={{
            rowsPerPage: 'Sayfa başına satır',
            noRecordsToDisplay: 'Gösterilecek kayıt bulunamadı.',
            search: 'Arayarak filtrele',
            showHideColumns: 'Sütunları Düzenle',
            clearFilter: 'Filtreyi Temizle',
            filterByColumn: '{column} için filtrele',
            columnActions: 'Sütun İşlemleri',
            sortByColumnAsc: '{column} → Artan Sırala',
            sortByColumnDesc: '{column} → Azalan Sırala',
            clearSort: 'Sıralamayı Temizle',
            hideColumn: 'Sütunu Gizle',
            showAllColumns: 'Tüm Sütunları Göster',
            toggleSelectAll: 'Tümünü Seç',
            toggleSelectRow: 'Satırı Seç',
            goToFirstPage: 'İlk Sayfa',
            goToLastPage: 'Son Sayfa',
            goToNextPage: 'Sonraki Sayfa',
            goToPreviousPage: 'Önceki Sayfa',
          }}
        />
      </Box>
    </Box>
  )
}
