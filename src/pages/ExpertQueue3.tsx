import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Text,
  Stack,
  Group,
  SimpleGrid,
  ActionIcon,
  Badge,
  Loader,
  Paper,
  Button,
} from '@mantine/core'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { MantineReactTable } from 'mantine-react-table'
import type { MRT_ColumnDef, MRT_ColumnFiltersState } from 'mantine-react-table'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import BranchCard from '../components/BranchCard.tsx'
import ReviewCard from '../components/ReviewCard.tsx'
import type { ReviewItem } from '../components/ReviewCard.tsx'
import { coreApi } from '../api/core.ts'
import type { BranchOut } from '../api/core.ts'
import { customersApi } from '../api/customers.ts'
import type { CustomerOut, CustomerFilter } from '../api/types/customer.ts'
import { similarityApi } from '../api/similarity.ts'
import type { ExpertReviewOut } from '../api/types/similarity.ts'
import { getStoredBulletinId } from '../utils/bulletinCache.ts'

// ── Helpers ────────────────────────────────────────────────────────────────

function toPercent(score: number): number {
  return Math.round((score > 1 ? score / 100 : score) * 100)
}

const RISK_MAP: Record<string, 'YÜKSEK' | 'ORTA' | 'DÜŞÜK'> = {
  HIGH: 'YÜKSEK',
  MEDIUM: 'ORTA',
  LOW: 'DÜŞÜK',
  YÜKSEK: 'YÜKSEK',
  ORTA: 'ORTA',
  DÜŞÜK: 'DÜŞÜK',
}

function mapStatus(s: string): 'pending' | 'benzer' | 'benzer_degil' {
  if (s === 'approved') return 'benzer'
  if (s === 'rejected') return 'benzer_degil'
  return 'pending'
}

function toReviewItem(
  r: ExpertReviewOut,
  override?: 'benzer' | 'benzer_degil',
): ReviewItem {
  const sim = r.similarity
  return {
    id: r.id,
    portfolyoMarka: sim.tm_name,
    portfolyoMusteri: sim.customer_name,
    portfolyoBasvuru: '',
    portfolyoNiceClasses: sim.tm_nice_classes ?? [],
    rakipMarka: sim.ba_mark_name,
    rakipMusteri: sim.ba_applicant_name,
    rakipBasvuru: sim.ba_application_number,
    rakipNiceClasses: sim.ba_nice_classes ?? [],
    riskLevel: RISK_MAP[sim.risk_level?.toUpperCase()] ?? 'ORTA',
    riskScore: toPercent(sim.total_score),
    scores: {
      metin: toPercent(sim.text_score),
      fonetik: toPercent(sim.phonetic_score),
      gorsel: toPercent(sim.visual_score),
      semantik: toPercent(sim.semantic_score),
      niceSinif: toPercent(sim.nice_class_score),
    },
    status: override ?? mapStatus(r.status),
  }
}

interface TrademarkGroup {
  tm_id: string
  tm_name: string
  customer_name: string
  reviews: ExpertReviewOut[]
}

// ── Component ──────────────────────────────────────────────────────────────

export default function ExpertQueue3() {
  // ── Step 1: Branches ────────────────────────────────────────────
  const [branches, setBranches] = useState<BranchOut[]>([])
  const [branchesLoading, setBranchesLoading] = useState(true)
  const [selectedBranch, setSelectedBranch] = useState<BranchOut | null>(null)

  // ── Step 2: Firms table ──────────────────────────────────────────
  const [data, setData] = useState<CustomerOut[]>([])
  const [rowCount, setRowCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnFilters, setColumnFilters] = useState<MRT_ColumnFiltersState>([])

  // ── Step 3: Reviews ──────────────────────────────────────────────
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerOut | null>(null)
  const [reviewLoading, setReviewLoading] = useState(false)
  const [trademarkGroups, setTrademarkGroups] = useState<TrademarkGroup[]>([])
  const [currentGroupIdx, setCurrentGroupIdx] = useState(0)
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, 'benzer' | 'benzer_degil'>
  >({})

  // ── Fetch branches ───────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    setBranchesLoading(true)
    coreApi
      .listBranches({ page_size: 100 })
      .then((res) => {
        if (!cancelled) {
          setBranches(res.items)
          setBranchesLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setBranchesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // ── Fetch customers ──────────────────────────────────────────────
  useEffect(() => {
    if (!selectedBranch) return
    let cancelled = false
    setIsLoading(true)
    const bulletinId = getStoredBulletinId()
    const colName = columnFilters.find((f) => f.id === 'name')?.value as string | undefined
    const colTaxId = columnFilters.find((f) => f.id === 'tax_id')?.value as string | undefined
    const colCountry = columnFilters.find((f) => f.id === 'country_code')?.value as
      | string
      | undefined
    customersApi
      .list({
        q: globalFilter || null,
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
        branch_id: selectedBranch.id,
        ...(colName ? { name: colName } : {}),
        ...(colTaxId ? { tax_id: colTaxId } : {}),
        ...(colCountry ? { country_code: [colCountry] } : {}),
        ...(bulletinId ? { bulletin_id: bulletinId } : {}),
      } as unknown as CustomerFilter)
      .then((res) => {
        if (!cancelled) {
          setData(res.items)
          setRowCount(res.count)
          setIsLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedBranch, pagination.pageIndex, pagination.pageSize, globalFilter, columnFilters])

  // ── Fetch reviews and group by trademark ─────────────────────────
  useEffect(() => {
    if (!selectedCustomer) return
    let cancelled = false
    setReviewLoading(true)
    const bulletinId = getStoredBulletinId()
    similarityApi
      .listExpertQueue({
        customer_id: selectedCustomer.id,
        branch_id: selectedBranch?.id,
        ...(bulletinId ? { bulletin_id: bulletinId } : {}),
        page: 1,
        page_size: 200,
      })
      .then((res) => {
        if (cancelled) return
        const groupMap = new Map<string, TrademarkGroup>()
        for (const review of res.items) {
          const { tm_id, tm_name, customer_name } = review.similarity
          if (!groupMap.has(tm_id)) {
            groupMap.set(tm_id, { tm_id, tm_name, customer_name, reviews: [] })
          }
          groupMap.get(tm_id)!.reviews.push(review)
        }
        setTrademarkGroups(Array.from(groupMap.values()))
        setCurrentGroupIdx(0)
        setStatusOverrides({})
        setReviewLoading(false)
      })
      .catch(() => {
        if (!cancelled) setReviewLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedCustomer, selectedBranch])

  // ── Handlers ─────────────────────────────────────────────────────
  const handleBranchSelect = (branch: BranchOut) => {
    setSelectedBranch(branch)
    setPagination({ pageIndex: 0, pageSize: 20 })
    setGlobalFilter('')
    setColumnFilters([])
    setData([])
    setRowCount(0)
    setSelectedCustomer(null)
  }

  const handleBack = () => {
    if (selectedCustomer) {
      setSelectedCustomer(null)
      setTrademarkGroups([])
      setCurrentGroupIdx(0)
      setStatusOverrides({})
    } else {
      setSelectedBranch(null)
      setData([])
      setRowCount(0)
      setGlobalFilter('')
      setColumnFilters([])
      setPagination({ pageIndex: 0, pageSize: 20 })
    }
  }

  const handleCustomerSelect = (customer: CustomerOut) => {
    setSelectedCustomer(customer)
    setTrademarkGroups([])
    setCurrentGroupIdx(0)
    setStatusOverrides({})
  }

  const handleBenzer = (reviewId: string) => {
    setStatusOverrides((prev) => ({ ...prev, [reviewId]: 'benzer' }))
    similarityApi.approveExpert(reviewId).catch(() => {
      setStatusOverrides((prev) => {
        const next = { ...prev }
        delete next[reviewId]
        return next
      })
    })
  }

  const handleBenzerDegil = (reviewId: string) => {
    setStatusOverrides((prev) => ({ ...prev, [reviewId]: 'benzer_degil' }))
    similarityApi.rejectExpert(reviewId).catch(() => {
      setStatusOverrides((prev) => {
        const next = { ...prev }
        delete next[reviewId]
        return next
      })
    })
  }

  // ── Columns ───────────────────────────────────────────────────────
  const columns = useMemo<MRT_ColumnDef<CustomerOut>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Firma Adı',
        size: 220,
        Cell: ({ cell }) => (
          <Text sx={{ color: '#2A2459', fontWeight: 600 }}>{cell.getValue<string>()}</Text>
        ),
      },
      {
        accessorKey: 'branch',
        header: 'Şube',
        size: 140,
        enableColumnFilter: false,
        Cell: ({ row }) => (
          <Text sx={{ fontSize: 13 }}>{row.original.branch?.title || '—'}</Text>
        ),
      },
      {
        accessorKey: 'tax_id',
        header: 'Vergi No',
        size: 130,
      },
      {
        accessorKey: 'country_code',
        header: 'Ülke',
        size: 80,
      },
      {
        accessorKey: 'email',
        header: 'E-posta',
        size: 210,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'phone',
        header: 'Telefon',
        size: 140,
        enableColumnFilter: false,
      },
    ],
    [],
  )

  // ── Derived ───────────────────────────────────────────────────────
  const { pageIndex, pageSize } = pagination
  const from = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const to = Math.min((pageIndex + 1) * pageSize, rowCount)

  const currentGroup = trademarkGroups[currentGroupIdx] ?? null
  const currentReviews = currentGroup?.reviews ?? []

  const mappedReviews = currentReviews.map((r) =>
    toReviewItem(r, statusOverrides[r.id]),
  )
  const bekliyor = mappedReviews.filter((r) => r.status === 'pending').length
  const benzer = mappedReviews.filter((r) => r.status === 'benzer').length
  const benzerDegil = mappedReviews.filter((r) => r.status === 'benzer_degil').length
  const progressPct =
    mappedReviews.length > 0 ? ((benzer + benzerDegil) / mappedReviews.length) * 100 : 0

  const breadcrumb = selectedCustomer
    ? `${selectedBranch?.title} › ${selectedCustomer.name}`
    : (selectedBranch?.title ?? '')

  // ── Render ────────────────────────────────────────────────────────

  // Step 3: full-height layout identical to ExpertQueue2
  if (selectedBranch && selectedCustomer) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: `calc(100vh - ${FOOTER_HEIGHT}px)`,
          paddingTop: HEADER_HEIGHT,
          backgroundColor: '#f8f9fa',
          overflow: 'hidden',
        }}
      >
        {/* Breadcrumb bar */}
        <Box
          sx={{
            backgroundColor: '#fff',
            borderBottom: '1.5px solid rgba(42,36,89,0.15)',
            padding: '8px 24px',
            flexShrink: 0,
          }}
        >
          <Group spacing="sm" align="center">
            <ActionIcon
              onClick={handleBack}
              variant="subtle"
              sx={{ '&:hover': { backgroundColor: '#EEEDF7' } }}
            >
              <IconChevronLeft size={20} color="#2A2459" />
            </ActionIcon>
            <Text weight={700} color="#2A2459" size="md">
              {breadcrumb}
            </Text>
            {!reviewLoading && trademarkGroups.length > 0 && (
              <Badge
                variant="filled"
                sx={{ backgroundColor: '#EEEDF7', color: '#2A2459', fontWeight: 600 }}
              >
                {trademarkGroups.length} marka
              </Badge>
            )}
          </Group>
        </Box>

        {/* Navigation bar */}
        <Box sx={{ padding: 8, flexShrink: 0 }}>
          <Paper
            radius="lg"
            sx={{
              backgroundColor: 'white',
              boxShadow: '0px 4px 4px 2px rgba(0,0,0,0.1)',
              padding: 8,
            }}
          >
            <Group
              position="apart"
              align="center"
              noWrap
              sx={{ paddingLeft: 2, paddingRight: 2, paddingTop: 8, paddingBottom: 8 }}
            >
              <Button
                variant="outline"
                leftIcon={<IconChevronLeft size={13} />}
                disabled={currentGroupIdx === 0 || reviewLoading}
                onClick={() => setCurrentGroupIdx((i) => i - 1)}
                sx={{
                  borderColor: '#2a2459',
                  color: '#2a2459',
                  borderRadius: 8,
                  fontSize: 13,
                  width: 155,
                  boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)',
                  '&:hover': { backgroundColor: '#EEEDF7' },
                }}
              >
                Önceki Marka
              </Button>

              <Text sx={{ fontSize: 14, fontWeight: 500, color: 'black' }}>
                {trademarkGroups.length > 0
                  ? `${currentGroupIdx + 1} / ${trademarkGroups.length} — ${currentGroup?.tm_name ?? ''}`
                  : '—'}
              </Text>

              <Group spacing={16} sx={{ padding: 16 }} align="center">
                <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                  <Text sx={{ fontSize: 24, fontWeight: 700, color: '#f7d954', lineHeight: 1 }}>
                    {bekliyor}
                  </Text>
                  <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Bekliyor</Text>
                </Stack>
                <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                  <Text sx={{ fontSize: 24, fontWeight: 700, color: '#3f9c3f', lineHeight: 1 }}>
                    {benzer}
                  </Text>
                  <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Benzer</Text>
                </Stack>
                <Stack spacing={2} align="center" sx={{ height: 50, justifyContent: 'space-between' }}>
                  <Text sx={{ fontSize: 24, fontWeight: 700, color: '#ec9097', lineHeight: 1 }}>
                    {benzerDegil}
                  </Text>
                  <Text sx={{ fontSize: 14, fontWeight: 500, color: '#2a2459' }}>Benzer Değil</Text>
                </Stack>
              </Group>

              <Button
                rightIcon={<IconChevronRight size={13} />}
                disabled={
                  currentGroupIdx >= trademarkGroups.length - 1 || reviewLoading
                }
                onClick={() => setCurrentGroupIdx((i) => i + 1)}
                sx={{
                  backgroundColor: '#2a2459',
                  border: '2px solid white',
                  borderRadius: 8,
                  fontSize: 13,
                  width: 158,
                  boxShadow: '0px 4px 4px 0px rgba(134,124,211,0.5)',
                  '&:hover': { backgroundColor: '#3b3570' },
                }}
              >
                Sonraki Marka
              </Button>
            </Group>

            {/* Progress bar */}
            <Box sx={{ backgroundColor: '#2a2459', height: 16, borderRadius: 16, padding: 4 }}>
              <Box
                sx={{
                  backgroundColor: 'white',
                  height: '100%',
                  width: `${progressPct}%`,
                  borderRadius: 16,
                  minWidth: progressPct > 0 ? 8 : 0,
                  transition: 'width 0.3s ease',
                }}
              />
            </Box>
          </Paper>
        </Box>

        {/* Card list */}
        <Box sx={{ flex: 1, overflowY: 'auto', padding: '4px 16px 16px' }}>
          {reviewLoading ? (
            <Group position="center" mt="xl">
              <Loader color="#2A2459" />
            </Group>
          ) : mappedReviews.length === 0 ? (
            <Text color="dimmed" align="center" mt="xl">
              Bu firmaya ait inceleme bulunamadı.
            </Text>
          ) : (
            <Stack spacing={12}>
              {mappedReviews.map((item) => (
                <ReviewCard
                  key={item.id}
                  item={item}
                  onBenzer={() => handleBenzer(item.id)}
                  onBenzerDegil={() => handleBenzerDegil(item.id)}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Box>
    )
  }

  // Steps 1 & 2: padded layout
  return (
    <Box
      sx={{
        minHeight: `calc(100vh - ${HEADER_HEIGHT}px - ${FOOTER_HEIGHT}px)`,
        padding: '32px 40px',
        paddingTop: HEADER_HEIGHT + 32,
      }}
    >
      {/* ── Step 1: Branch grid ──────────────────────────────── */}
      {!selectedBranch && (
        <Stack spacing="xl">
          <div>
            <Text size="xl" weight={700} color="#2A2459">
              Uzman İnceleme
            </Text>
            <Text size="sm" color="dimmed" mt={4}>
              İncelemek istediğiniz şubeyi seçin
            </Text>
          </div>
          {branchesLoading ? (
            <Group position="center" mt="xl">
              <Loader color="#2A2459" />
            </Group>
          ) : (
            <SimpleGrid
              cols={4}
              spacing="md"
              breakpoints={[
                { maxWidth: 1200, cols: 3 },
                { maxWidth: 900, cols: 2 },
                { maxWidth: 600, cols: 1 },
              ]}
            >
              {branches.map((branch) => (
                <BranchCard key={branch.id} branch={branch} onClick={handleBranchSelect} />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      )}

      {/* ── Step 2: Firms table ──────────────────────────────── */}
      {selectedBranch && (
        <Stack spacing="xl">
          <Group spacing="sm" align="center">
            <ActionIcon
              onClick={handleBack}
              variant="subtle"
              sx={{ '&:hover': { backgroundColor: '#EEEDF7' } }}
            >
              <IconChevronLeft size={20} color="#2A2459" />
            </ActionIcon>
            <Text size="xl" weight={700} color="#2A2459">
              {breadcrumb}
            </Text>
            {!isLoading && (
              <Badge
                variant="filled"
                sx={{ backgroundColor: '#EEEDF7', color: '#2A2459', fontWeight: 600 }}
              >
                {rowCount} firma
              </Badge>
            )}
          </Group>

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
            onColumnFiltersChange={(updater) => {
              setColumnFilters((prev) =>
                typeof updater === 'function' ? updater(prev) : updater,
              )
              setPagination((prev) => ({ ...prev, pageIndex: 0 }))
            }}
            state={{ pagination, globalFilter, columnFilters, isLoading }}
            enableColumnFilters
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
            mantineTableBodyRowProps={({ row }) => ({
              onClick: () => handleCustomerSelect(row.original),
              sx: { cursor: 'pointer' },
            })}
            mantineSearchTextInputProps={{
              placeholder: 'Firma adıyla ara...',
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
                '& tbody tr:hover td': { backgroundColor: '#EEEDF7 !important' },
              },
            }}
            mantineTableHeadCellProps={{ sx: { padding: '12px 14px' } }}
            mantineTableBodyCellProps={{ sx: { fontSize: 13, padding: '10px 14px' } }}
            renderBottomToolbarCustomActions={() => (
              <Text size="sm" color="dimmed" sx={{ alignSelf: 'center' }}>
                {rowCount} kaydın {from}–{to} arası gösterilmektedir
              </Text>
            )}
            localization={{
              rowsPerPage: 'Sayfa başına satır',
              noRecordsToDisplay: 'Gösterilecek kayıt bulunamadı.',
              search: 'Firma adıyla ara',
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
        </Stack>
      )}
    </Box>
  )
}
