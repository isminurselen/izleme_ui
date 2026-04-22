import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Text, Group, Button } from '@mantine/core'
import { IconTrademark, IconEye, IconCircleCheck, IconHistory } from '@tabler/icons-react'
import { MantineReactTable } from 'mantine-react-table'
import type { MRT_ColumnDef } from 'mantine-react-table'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { customersApi } from '../api'
import type { CustomerOut } from '../api'

function colSize(header: string): number {
  return Math.ceil(header.length * 8.5 + 80)
}

export default function CustomersPage() {
  const navigate = useNavigate()

  const [data, setData]             = useState<CustomerOut[]>([])
  const [rowCount, setRowCount]     = useState(0)
  const [isLoading, setIsLoading]   = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const [globalFilter, setGlobalFilter] = useState('')

  useEffect(() => {
    setIsLoading(true)
    customersApi
      .list({
        q: globalFilter || null,
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
      })
      .then((res) => {
        setData(res.items)
        setRowCount(res.count)
      })
      .catch((err) => console.error('[CustomersPage] list →', err))
      .finally(() => setIsLoading(false))
  }, [pagination.pageIndex, pagination.pageSize, globalFilter])

  const columns = useMemo<MRT_ColumnDef<CustomerOut>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Firma Adı',
        size: colSize('Firma Adı'),
        Cell: ({ cell }) => (
          <Text sx={{ color: '#2A2459', fontWeight: 600 }}>
            {cell.getValue<string>()}
          </Text>
        ),
      },
      {
        accessorKey: 'branch',
        header: 'Şube',
        size: colSize('Şube'),
        Cell: ({ row }) => {
          const branch = row.original.branch
          return <Text sx={{ fontSize: 13 }}>{branch?.title || '—'}</Text>
        },
      },
      {
        accessorKey: 'tax_id',
        header: 'Vergi No',
        size: colSize('Vergi No'),
      },
      {
        accessorKey: 'country_code',
        header: 'Ülke',
        size: colSize('Ülke'),
      },
      {
        accessorKey: 'email',
        header: 'E-posta',
        size: colSize('E-posta'),
      },
      {
        accessorKey: 'phone',
        header: 'Telefon',
        size: colSize('Telefon'),
      },
      {
        accessorKey: 'address',
        header: 'Adres',
        size: colSize('Adres'),
      },
      {
        id: 'islemler',
        header: 'İşlemler',
        size: 340,
        enableSorting: false,
        enableResizing: false,
        Cell: ({ row }) => {
          const id = row.original.id
          return (
            <Group spacing={6} noWrap onClick={(e) => e.stopPropagation()}>
              <Button
                size="xs"
                leftIcon={<IconTrademark size={13} />}
                onClick={() => navigate(`/marka/izleme?customer_id=${id}`)}
                sx={{ backgroundColor: '#2A2459', '&:hover': { backgroundColor: '#3B3570' } }}
              >
                Markalar
              </Button>
              <Button
                size="xs"
                leftIcon={<IconEye size={13} />}
                onClick={() => navigate(`/marka/uzman-inceleme?customer_id=${id}`)}
                sx={{ backgroundColor: '#3B7DD8', '&:hover': { backgroundColor: '#2f68b8' } }}
              >
                İnceleme
              </Button>
              <Button
                size="xs"
                leftIcon={<IconCircleCheck size={13} />}
                onClick={() => navigate(`/marka/bisk-onay?customer_id=${id}`)}
                sx={{ backgroundColor: '#2F9E44', '&:hover': { backgroundColor: '#277a38' } }}
              >
                Onay
              </Button>
              <Button
                size="xs"
                leftIcon={<IconHistory size={13} />}
                onClick={() => navigate(`/marka/onaylananlar?customer_id=${id}`)}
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
              '& tbody tr:nth-of-type(even) td': { backgroundColor: '#f5f6fd' },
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
