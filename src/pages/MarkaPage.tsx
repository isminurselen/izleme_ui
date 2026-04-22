import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Box, Text, Badge, Group, Button } from '@mantine/core'
import { IconArrowLeft, IconEye, IconHistory } from '@tabler/icons-react'
import { MantineReactTable } from 'mantine-react-table'
import type { MRT_ColumnDef } from 'mantine-react-table'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { trademarksApi } from '../api'
import type { TrademarkOut } from '../api'

function colSize(header: string): number {
  return Math.ceil(header.length * 8.5 + 80)
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  active:   { label: 'Aktif',      color: 'green'  },
  inactive: { label: 'Pasif',      color: 'gray'   },
  pending:  { label: 'Beklemede',  color: 'yellow' },
  rejected: { label: 'Reddedildi', color: 'red'    },
}

export default function MarkaPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const customerIdFilter = searchParams.get('customer_id')

  const [data, setData]             = useState<TrademarkOut[]>([])
  const [rowCount, setRowCount]     = useState(0)
  const [isLoading, setIsLoading]   = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const [globalFilter, setGlobalFilter] = useState('')

  useEffect(() => {
    setIsLoading(true)
    trademarksApi
      .list({
        q: globalFilter || null,
        customer_id: customerIdFilter || null,
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
      })
      .then((res) => {
        setData(res.items)
        setRowCount(res.count)
      })
      .catch((err) => console.error('[MarkaPage] list →', err))
      .finally(() => setIsLoading(false))
  }, [pagination.pageIndex, pagination.pageSize, globalFilter, customerIdFilter])

  const columns = useMemo<MRT_ColumnDef<TrademarkOut>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Marka Adı',
        size: colSize('Marka Adı'),
        Cell: ({ cell, row }) => (
          <Text
            sx={{
              color: '#2A2459',
              fontWeight: 600,
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
            }}
            onClick={() => navigate(`/marka/${row.original.id}`)}
          >
            {cell.getValue<string>()}
          </Text>
        ),
      },
      {
        accessorFn: (row) => row.customer?.name ?? '—',
        id: 'customer_name',
        header: 'Müşteri Adı',
        size: colSize('Müşteri Adı'),
      },
      {
        accessorKey: 'application_number',
        header: 'Başvuru No',
        size: colSize('Başvuru No'),
      },
      {
        accessorKey: 'registration_number',
        header: 'Tescil No',
        size: colSize('Tescil No'),
      },
      {
        accessorKey: 'country_code',
        header: 'Ülke',
        size: colSize('Ülke'),
      },
      {
        accessorFn: (row) =>
          row.nice_classes?.map((c) => `${c.nice_class_number}`).join(', ') ?? '—',
        id: 'nice_classes',
        header: 'Nice Sınıfları',
        size: colSize('Nice Sınıfları'),
        enableSorting: false,
      },
      {
        accessorKey: 'status',
        header: 'Durum',
        size: colSize('Durum'),
        Cell: ({ cell }) => {
          const val = cell.getValue<string>()
          const s = STATUS_LABELS[val]
          return (
            <Badge color={s?.color ?? 'gray'} variant="light" size="sm">
              {s?.label ?? val}
            </Badge>
          )
        },
      },
      {
        id: 'islemler',
        header: 'İşlemler',
        size: 203,
        enableSorting: false,
        enableResizing: false,
        mantineTableBodyCellProps: { sx: { padding: '8px 12px' } },
        mantineTableHeadCellProps: { sx: { padding: '12px 12px' } },
        Cell: ({ row }) => {
          const id = row.original.id
          return (
            <Group spacing={6} noWrap onClick={(e) => e.stopPropagation()}>
              <Button
                size="xs"
                leftIcon={<IconEye size={13} />}
                onClick={() => navigate(`/marka/uzman-inceleme?trademark_id=${id}`)}
                sx={{ backgroundColor: '#3B7DD8', '&:hover': { backgroundColor: '#2f68b8' } }}
              >
                İnceleme
              </Button>
              <Button
                size="xs"
                leftIcon={<IconHistory size={13} />}
                onClick={() => navigate(`/marka/onaylananlar?trademark_id=${id}`)}
                sx={{ backgroundColor: '#7048e8', '&:hover': { backgroundColor: '#5c3bc4' } }}
              >
                Geçmiş
              </Button>
            </Group>
          )
        },
      },
    ],
    [navigate],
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
        {customerIdFilter && (
          <Group mb={16}>
            <Button
              size="xs"
              variant="subtle"
              leftIcon={<IconArrowLeft size={14} />}
              onClick={() => navigate('/marka/musteriler')}
              sx={{ color: '#2A2459', '&:hover': { backgroundColor: '#EEEDF7' } }}
            >
              Firmalara Dön
            </Button>
          </Group>
        )}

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
          state={{
            pagination,
            globalFilter,
            isLoading,
          }}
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
          initialState={{
            showGlobalFilter: true,
          }}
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
          mantineTableBodyRowProps={({ row }) => ({
            onClick: () => navigate(`/marka/${row.original.id}`),
            sx: { cursor: 'pointer' },
          })}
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
