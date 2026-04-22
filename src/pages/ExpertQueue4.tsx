import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import {
  Alert,
  Box,
  Button,
  Group,
  Loader,
  Progress,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
  Tooltip,
  UnstyledButton,
} from '@mantine/core'
import {
  IconAlertCircle,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconKeyboard,
  IconRefresh,
  IconSearch,
  IconTag,
  IconX,
  IconPencil,
  IconCornerUpLeft,
  IconAdjustmentsHorizontal,
} from '@tabler/icons-react'
import { HEADER_HEIGHT } from '../components/Header.tsx'
import { FOOTER_HEIGHT } from '../components/Footer.tsx'
import { LEFT_SIDEBAR_WIDTH } from '../components/LeftSidebar.tsx'
import {
  coreApi,
  customersApi,
  logoUrl,
  similarityApi,
  trademarkLogoUrl,
  trademarksApi,
} from '../api'
import { getStoredBulletinId } from '../utils/bulletinCache.ts'
import type {
  BranchOut,
  CustomerOut,
  ExpertQueueV2Group,
  ExpertQueueV2Review,
  TrademarkOut,
} from '../api'

/* ============================================================
   Sabitler
   ============================================================ */

const PAGE_SIZE = 20
const PRIMARY = '#2A2459'
const PRIMARY_HOVER = '#3B3570'
const BORDER = 'rgba(42, 36, 89, 0.5)'
const DIVIDER = 'rgba(42, 36, 89, 0.15)'
const BG = '#f5f6fa'
const LIGHT_BG = '#EEEDF7'

const DECISIONS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const

type DecisionValue = (typeof DECISIONS)[keyof typeof DECISIONS]

const normalize = (s: string) =>
  s
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')

const toPercent = (score: number): number =>
  Math.round((score > 1 ? score / 100 : score) * 100)

const riskMeta = (level: string) => {
  const r = level?.toLowerCase()
  if (r === 'high' || r?.includes('yüksek'))
    return { label: 'YÜKSEK', bg: '#fff5f5', border: '#ffc9c9', text: '#c92a2a' }
  if (r === 'medium' || r?.includes('orta'))
    return { label: 'ORTA', bg: '#fff4e6', border: '#ffd8a8', text: '#d9480f' }
  return { label: 'DÜŞÜK', bg: '#ebfbee', border: '#b2f2bb', text: '#2b8a3e' }
}

const decisionMeta: Record<DecisionValue, { label: string; bg: string; border: string; text: string; dot: string }> = {
  [DECISIONS.PENDING]: {
    label: 'Bekliyor',
    bg: '#f1f3f5',
    border: '#dee2e6',
    text: '#495057',
    dot: '#adb5bd',
  },
  [DECISIONS.APPROVED]: {
    label: 'Benzer',
    bg: '#fff5f5',
    border: '#ffc9c9',
    text: '#c92a2a',
    dot: '#e03131',
  },
  [DECISIONS.REJECTED]: {
    label: 'Benzer Değil',
    bg: '#ebfbee',
    border: '#b2f2bb',
    text: '#2b8a3e',
    dot: '#37b24d',
  },
}

/* ============================================================
   Ana Bileşen
   ============================================================ */

export default function ExpertQueue4() {
  /* ----- Kapsam (scope) filtreleri ----- */
  const [branchId, setBranchId] = useState('')
  const [branchOptions, setBranchOptions] = useState<BranchOut[]>([])
  const [branchLoading, setBranchLoading] = useState(false)
  const branchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [firmaId, setFirmaId] = useState<string | null>(null)
  const [firmaOptions, setFirmaOptions] = useState<CustomerOut[]>([])
  const [firmaLoading, setFirmaLoading] = useState(false)
  const firmaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [markaId, setMarkaId] = useState<string | null>(null)
  const [markaOptions, setMarkaOptions] = useState<TrademarkOut[]>([])
  const [markaLoading, setMarkaLoading] = useState(false)
  const markaDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  /* ----- Değerlendirme durumu ----- */
  const [started, setStarted] = useState(false)
  const [groups, setGroups] = useState<ExpertQueueV2Group[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [currentBrandIndex, setCurrentBrandIndex] = useState(0)
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null)
  const [actionId, setActionId] = useState<string | null>(null)
  const [undoStack, setUndoStack] = useState<{ groupIdx: number; reviewId: string; previous: string }[]>([])
  const [toast, setToast] = useState<{ kind: 'success' | 'info'; text: string } | null>(null)

  /* ----- Search debouncers ----- */
  const handleBranchSearch = (query: string) => {
    if (branchDebounceRef.current) clearTimeout(branchDebounceRef.current)
    branchDebounceRef.current = setTimeout(async () => {
      setBranchLoading(true)
      try {
        const res = await coreApi.listBranches({ q: normalize(query), page_size: 5 })
        setBranchOptions(res.items ?? [])
      } catch {
        setBranchOptions([])
      } finally {
        setBranchLoading(false)
      }
    }, 500)
  }

  const handleFirmaSearch = (query: string) => {
    if (firmaDebounceRef.current) clearTimeout(firmaDebounceRef.current)
    firmaDebounceRef.current = setTimeout(async () => {
      setFirmaLoading(true)
      try {
        const res = await customersApi.list({ q: normalize(query), page_size: 5 })
        setFirmaOptions(res.items ?? [])
      } catch {
        setFirmaOptions([])
      } finally {
        setFirmaLoading(false)
      }
    }, 500)
  }

  const handleMarkaSearch = (query: string) => {
    if (markaDebounceRef.current) clearTimeout(markaDebounceRef.current)
    markaDebounceRef.current = setTimeout(async () => {
      setMarkaLoading(true)
      try {
        const res = await trademarksApi.list({
          q: normalize(query),
          page_size: 5,
          ...(firmaId ? { customer_id: firmaId } : {}),
        })
        setMarkaOptions(res.items ?? [])
      } catch {
        setMarkaOptions([])
      } finally {
        setMarkaLoading(false)
      }
    }, 500)
  }

  /* ----- Veri çekme ----- */
  const fetchData = useCallback(
    async (currentPage = 1) => {
      if (!branchId) return
      setLoading(true)
      setError(null)
      try {
        const bulletinId = getStoredBulletinId()
        const res = await similarityApi.listExpertQueueV2({
          page: currentPage,
          page_size: PAGE_SIZE,
          status: 'pending',
          ...(bulletinId ? { bulletin_id: bulletinId } : {}),
          ...(branchId ? { branch_id: branchId } : {}),
          ...(firmaId ? { customer_id: firmaId } : {}),
          ...(markaId ? { trademark_id: markaId } : {}),
        })
        const paged = res as unknown as { items: ExpertQueueV2Group[]; pages?: number }
        const list = Array.isArray(paged) ? paged : paged.items ?? []
        const pages = Array.isArray(paged) ? 1 : paged.pages ?? 1
        setGroups(list)
        setTotalPages(pages)
        setCurrentBrandIndex(0)
        setActiveReviewId(list[0]?.reviews[0]?.id ?? null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Veri yüklenirken hata oluştu.')
        setGroups([])
      } finally {
        setLoading(false)
      }
    },
    [branchId, firmaId, markaId],
  )

  /* ----- Başlatınca veri çek ----- */
  useEffect(() => {
    if (started) fetchData(page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, page])

  /* ----- Marka değişince ilk aday aktif olsun ----- */
  const currentBrand = groups[currentBrandIndex]
  useEffect(() => {
    if (!currentBrand) return
    const firstPending = currentBrand.reviews.find((r) => r.status === DECISIONS.PENDING) ?? currentBrand.reviews[0]
    if (firstPending) setActiveReviewId(firstPending.id)
  }, [currentBrand?.trademark_id]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- Toast auto-dismiss ----- */
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  /* ----- Aksiyonlar ----- */
  const applyReviewStatus = useCallback((groupIdx: number, reviewId: string, status: string) => {
    setGroups((prev) => {
      const next = [...prev]
      const group = next[groupIdx]
      if (!group) return prev
      const reviews = group.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r))
      const pending = reviews.filter((r) => r.status === DECISIONS.PENDING).length
      const approved = reviews.filter((r) => r.status === DECISIONS.APPROVED).length
      const rejected = reviews.filter((r) => r.status === DECISIONS.REJECTED).length
      next[groupIdx] = { ...group, reviews, pending_count: pending, approved_count: approved, rejected_count: rejected }
      return next
    })
  }, [])

  const handleDecide = useCallback(
    async (decision: Exclude<DecisionValue, 'pending'>) => {
      if (!currentBrand || !activeReviewId) return
      const review = currentBrand.reviews.find((r) => r.id === activeReviewId)
      if (!review || actionId) return

      const groupIdx = currentBrandIndex
      const previous = review.status
      setActionId(review.id)

      // Optimistic update
      applyReviewStatus(groupIdx, review.id, decision)
      setUndoStack((s) => [{ groupIdx, reviewId: review.id, previous }, ...s].slice(0, 20))

      try {
        if (decision === DECISIONS.APPROVED) {
          await similarityApi.approveExpert(review.id)
        } else {
          await similarityApi.rejectExpert(review.id)
        }

        // Sıradaki bekleyen adaya geç
        const latest = groupsRef.current[groupIdx]
        const list = latest?.reviews ?? currentBrand.reviews
        const currentIdx = list.findIndex((r) => r.id === review.id)
        const nextPending =
          list.slice(currentIdx + 1).find((r) => r.status === DECISIONS.PENDING) ??
          list.slice(0, currentIdx).find((r) => r.status === DECISIONS.PENDING)

        if (nextPending) {
          setActiveReviewId(nextPending.id)
        } else {
          setToast({ kind: 'success', text: 'Bu markadaki tüm adaylar işlendi.' })
        }
      } catch (err) {
        // Başarısız olursa eski duruma dön
        applyReviewStatus(groupIdx, review.id, previous)
        setUndoStack((s) => s.slice(1))
        setError(err instanceof Error ? err.message : 'İşlem başarısız oldu.')
      } finally {
        setActionId(null)
      }
    },
    [currentBrand, activeReviewId, actionId, currentBrandIndex, applyReviewStatus],
  )

  const groupsRef = useRef(groups)
  useEffect(() => {
    groupsRef.current = groups
  }, [groups])

  const handleUndo = useCallback(async () => {
    if (!undoStack.length || actionId) return
    const [last, ...rest] = undoStack
    setUndoStack(rest)
    setActionId(last.reviewId)
    const currentStatus = groupsRef.current[last.groupIdx]?.reviews.find((r) => r.id === last.reviewId)?.status
    // Optimistic revert
    applyReviewStatus(last.groupIdx, last.reviewId, last.previous)
    setActiveReviewId(last.reviewId)
    setCurrentBrandIndex(last.groupIdx)

    try {
      // Eğer karar verilmiş bir kararı geri alıyorsak backend'de de revert yap
      if (currentStatus && currentStatus !== DECISIONS.PENDING) {
        await similarityApi.revertExpert(last.reviewId)
      }
      setToast({ kind: 'info', text: 'Son karar geri alındı.' })
    } catch (err) {
      // Revert başarısız olursa eski duruma geri dön
      if (currentStatus) applyReviewStatus(last.groupIdx, last.reviewId, currentStatus)
      setError(err instanceof Error ? err.message : 'Geri alma başarısız oldu.')
    } finally {
      setActionId(null)
    }
  }, [undoStack, actionId, applyReviewStatus])

  const navigateCandidate = useCallback(
    (dir: 1 | -1) => {
      if (!currentBrand) return
      const list = currentBrand.reviews
      const idx = list.findIndex((r) => r.id === activeReviewId)
      const nextIdx = Math.max(0, Math.min(list.length - 1, idx + dir))
      setActiveReviewId(list[nextIdx]?.id ?? null)
    },
    [currentBrand, activeReviewId],
  )

  const navigateBrand = useCallback(
    (dir: 1 | -1) => {
      setCurrentBrandIndex((i) => Math.max(0, Math.min(groups.length - 1, i + dir)))
    },
    [groups.length],
  )

  /* ----- Klavye kısayolları ----- */
  useEffect(() => {
    if (!started) return
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return
      const k = e.key.toLowerCase()
      if (k === 's') {
        e.preventDefault()
        handleDecide(DECISIONS.APPROVED)
      } else if (k === 'n') {
        e.preventDefault()
        handleDecide(DECISIONS.REJECTED)
      } else if (k === 'u') {
        e.preventDefault()
        handleUndo()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        navigateCandidate(1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        navigateCandidate(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        navigateBrand(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        navigateBrand(-1)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [started, handleDecide, handleUndo, navigateCandidate, navigateBrand])

  /* ----- İstatistikler ----- */
  const stats = useMemo(() => {
    let total = 0
    let approved = 0
    let rejected = 0
    groups.forEach((g) =>
      g.reviews.forEach((r) => {
        total++
        if (r.status === DECISIONS.APPROVED) approved++
        else if (r.status === DECISIONS.REJECTED) rejected++
      }),
    )
    return { total, decided: approved + rejected, approved, rejected }
  }, [groups])

  const brandProgress = useMemo(() => {
    if (!currentBrand) return { done: 0, total: 0 }
    const total = currentBrand.reviews.length
    const done = currentBrand.reviews.filter((r) => r.status !== DECISIONS.PENDING).length
    return { done, total }
  }, [currentBrand])

  /* ----- Reset ----- */
  const resetToScope = () => {
    setStarted(false)
    setGroups([])
    setCurrentBrandIndex(0)
    setActiveReviewId(null)
    setUndoStack([])
    setError(null)
    setPage(1)
  }

  /* ----- Render ----- */
  const canStart = !!branchId

  return (
    <Box
      sx={{
        minHeight: `calc(100vh - ${FOOTER_HEIGHT}px)`,
        paddingTop: HEADER_HEIGHT,
        backgroundColor: BG,
        position: 'relative',
      }}
    >
      {!started ? (
        <ScopeScreen
          branchId={branchId}
          setBranchId={setBranchId}
          branchOptions={branchOptions}
          branchLoading={branchLoading}
          onBranchSearch={handleBranchSearch}
          firmaId={firmaId}
          setFirmaId={(v) => {
            setFirmaId(v)
            setMarkaId(null)
            setMarkaOptions([])
          }}
          firmaOptions={firmaOptions}
          firmaLoading={firmaLoading}
          onFirmaSearch={handleFirmaSearch}
          markaId={markaId}
          setMarkaId={setMarkaId}
          markaOptions={markaOptions}
          markaLoading={markaLoading}
          onMarkaSearch={handleMarkaSearch}
          canStart={canStart}
          onStart={() => setStarted(true)}
        />
      ) : loading ? (
        <LoadingScreen />
      ) : error ? (
        <ErrorScreen message={error} onBack={resetToScope} onRetry={() => fetchData(page)} />
      ) : groups.length === 0 ? (
        <EmptyScreen onBack={resetToScope} />
      ) : currentBrand ? (
        <EvaluationScreen
          currentBrand={currentBrand}
          currentBrandIndex={currentBrandIndex}
          totalBrands={groups.length}
          brandProgress={brandProgress}
          stats={stats}
          activeReviewId={activeReviewId}
          onSelectReview={setActiveReviewId}
          onDecide={handleDecide}
          onUndo={handleUndo}
          canUndo={undoStack.length > 0}
          actionId={actionId}
          onNavigateBrand={navigateBrand}
          prevBrandName={groups[currentBrandIndex - 1]?.trademark_name}
          nextBrandName={groups[currentBrandIndex + 1]?.trademark_name}
          onExit={resetToScope}
          onRefresh={() => fetchData(page)}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      ) : null}

      {toast && (
        <Box
          sx={{
            position: 'fixed',
            bottom: FOOTER_HEIGHT + 16,
            left: `calc(50% + ${LEFT_SIDEBAR_WIDTH / 2}px)`,
            transform: 'translateX(-50%)',
            zIndex: 200,
            backgroundColor: toast.kind === 'success' ? '#2b8a3e' : PRIMARY,
            color: '#fff',
            padding: '10px 16px',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          {toast.kind === 'success' ? <IconCircleCheck size={16} /> : <IconAlertCircle size={16} />}
          {toast.text}
        </Box>
      )}
    </Box>
  )
}

/* ============================================================
   EKRAN 1 — Kapsam seçimi
   ============================================================ */

interface ScopeScreenProps {
  branchId: string
  setBranchId: (v: string) => void
  branchOptions: BranchOut[]
  branchLoading: boolean
  onBranchSearch: (q: string) => void
  firmaId: string | null
  setFirmaId: (v: string | null) => void
  firmaOptions: CustomerOut[]
  firmaLoading: boolean
  onFirmaSearch: (q: string) => void
  markaId: string | null
  setMarkaId: (v: string | null) => void
  markaOptions: TrademarkOut[]
  markaLoading: boolean
  onMarkaSearch: (q: string) => void
  canStart: boolean
  onStart: () => void
}

function ScopeScreen({
  branchId,
  setBranchId,
  branchOptions,
  branchLoading,
  onBranchSearch,
  firmaId,
  setFirmaId,
  firmaOptions,
  firmaLoading,
  onFirmaSearch,
  markaId,
  setMarkaId,
  markaOptions,
  markaLoading,
  onMarkaSearch,
  canStart,
  onStart,
}: ScopeScreenProps) {
  return (
    <Box sx={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 80px' }}>
      <Group spacing={6} sx={{ color: '#868e96', marginBottom: 16, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
        <IconAdjustmentsHorizontal size={14} />
        Kapsam Belirle
      </Group>

      <Title
        order={1}
        sx={{
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1.05,
          color: PRIMARY,
          marginBottom: 12,
          letterSpacing: -0.5,
        }}
      >
        Uzman İncelemesi için
        <br />
        <Text component="span" sx={{ color: '#868e96', fontStyle: 'italic' }}>
          kapsamını seç.
        </Text>
      </Title>
      <Text sx={{ color: '#495057', fontSize: 16, marginBottom: 32, maxWidth: 560 }}>
        Şube zorunludur. İstersen firma veya marka bazında daraltarak tek tek inceleme moduna
        geçebilirsin.
      </Text>

      <Box
        sx={{
          backgroundColor: '#fff',
          border: `1px solid ${BORDER}`,
          borderRadius: 12,
          padding: 24,
          marginBottom: 20,
        }}
      >
        <Text sx={{ fontSize: 11, fontWeight: 700, color: '#868e96', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 16 }}>
          Filtreler
        </Text>

        <Stack spacing={14}>
          <ScopeSelect
            label="Şube"
            required
            placeholder="Şube seç (zorunlu)"
            value={branchId || null}
            onChange={(v) => setBranchId(v ?? '')}
            onSearchChange={onBranchSearch}
            loading={branchLoading}
            data={branchOptions.map((b) => ({ value: b.id, label: b.title }))}
          />
          <ScopeSelect
            label="Firma"
            placeholder="Tüm firmalar"
            value={firmaId}
            onChange={setFirmaId}
            onSearchChange={onFirmaSearch}
            loading={firmaLoading}
            data={firmaOptions.map((c) => ({ value: c.id, label: c.name }))}
          />
          <ScopeSelect
            label="Marka"
            placeholder="Tüm markalar"
            value={markaId}
            onChange={setMarkaId}
            onSearchChange={onMarkaSearch}
            loading={markaLoading}
            data={markaOptions.map((t) => ({ value: t.id, label: t.name }))}
          />
        </Stack>
      </Box>

      <Box
        sx={{
          backgroundColor: PRIMARY,
          color: '#fff',
          borderRadius: 12,
          padding: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Text sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 4 }}>Hazır mısın?</Text>
          <Text sx={{ fontSize: 20, fontWeight: 600 }}>
            {canStart ? 'Uzman inceleme kuyruğunu aç' : 'Önce şubeni seç'}
          </Text>
        </Box>
        <Button
          disabled={!canStart}
          onClick={onStart}
          rightIcon={<IconArrowRight size={16} />}
          sx={{
            backgroundColor: '#fff',
            color: PRIMARY,
            fontWeight: 600,
            height: 44,
            paddingLeft: 20,
            paddingRight: 20,
            '&:hover': { backgroundColor: '#e9ecef' },
            '&:disabled': { backgroundColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' },
          }}
        >
          Değerlendirmeye Başla
        </Button>
      </Box>
    </Box>
  )
}

interface ScopeSelectProps {
  label: string
  required?: boolean
  placeholder: string
  value: string | null
  onChange: (v: string | null) => void
  onSearchChange: (q: string) => void
  loading: boolean
  data: { value: string; label: string }[]
}

function ScopeSelect({
  label,
  required,
  placeholder,
  value,
  onChange,
  onSearchChange,
  loading,
  data,
}: ScopeSelectProps) {
  return (
    <Box>
      <Text sx={{ fontSize: 12, fontWeight: 600, color: '#495057', marginBottom: 6 }}>
        {label}
        {required && (
          <Text component="span" sx={{ color: '#e03131', marginLeft: 4 }}>
            *
          </Text>
        )}
      </Text>
      <Select
        size="md"
        radius="md"
        placeholder={placeholder}
        icon={loading ? <Loader size={14} color="violet" /> : <IconSearch size={14} />}
        searchable
        clearable
        limit={5}
        value={value}
        onChange={onChange}
        onSearchChange={onSearchChange}
        data={data}
        filter={() => true}
        nothingFound={!loading ? 'Sonuç bulunamadı' : ''}
        withinPortal
        styles={{
          input: {
            borderColor: BORDER,
            '&:focus': { borderColor: BORDER },
          },
        }}
      />
    </Box>
  )
}

/* ============================================================
   EKRAN 2 — Değerlendirme
   ============================================================ */

interface EvaluationScreenProps {
  currentBrand: ExpertQueueV2Group
  currentBrandIndex: number
  totalBrands: number
  brandProgress: { done: number; total: number }
  stats: { total: number; decided: number; approved: number; rejected: number }
  activeReviewId: string | null
  onSelectReview: (id: string) => void
  onDecide: (decision: Exclude<DecisionValue, 'pending'>) => void
  onUndo: () => void
  canUndo: boolean
  actionId: string | null
  onNavigateBrand: (dir: 1 | -1) => void
  prevBrandName?: string
  nextBrandName?: string
  onExit: () => void
  onRefresh: () => void
  page: number
  totalPages: number
  onPageChange: (p: number) => void
}

function EvaluationScreen({
  currentBrand,
  currentBrandIndex,
  totalBrands,
  brandProgress,
  stats,
  activeReviewId,
  onSelectReview,
  onDecide,
  onUndo,
  canUndo,
  actionId,
  onNavigateBrand,
  prevBrandName,
  nextBrandName,
  onExit,
  onRefresh,
  page,
  totalPages,
  onPageChange,
}: EvaluationScreenProps) {
  const canPrev = currentBrandIndex > 0
  const canNext = currentBrandIndex < totalBrands - 1
  const sessionPct = stats.total ? (stats.decided / stats.total) * 100 : 0

  return (
    <>
      {/* Üst bar */}
      <Box
        sx={{
          position: 'sticky',
          top: HEADER_HEIGHT,
          zIndex: 50,
          backgroundColor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: `1.5px solid ${BORDER}`,
          padding: '10px 24px',
        }}
      >
        <Group position="apart" align="center" spacing={16}>
          <Group spacing={12}>
            <UnstyledButton
              onClick={onExit}
              sx={{
                width: 36,
                height: 36,
                borderRadius: 8,
                backgroundColor: PRIMARY,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': { backgroundColor: PRIMARY_HOVER },
              }}
              title="Kapsam ekranına dön"
            >
              <IconTag size={16} />
            </UnstyledButton>
            <Box>
              <Text sx={{ fontSize: 11, color: '#868e96', letterSpacing: 0.5, textTransform: 'uppercase', fontWeight: 600 }}>
                Uzman İnceleme
              </Text>
              <Text sx={{ fontSize: 13, color: PRIMARY, fontWeight: 600 }}>
                {currentBrandIndex + 1} / {totalBrands} marka
              </Text>
            </Box>
          </Group>

          <Box sx={{ flex: 1, maxWidth: 360 }}>
            <Group position="apart" spacing={0} sx={{ fontSize: 11, color: '#868e96', marginBottom: 4 }}>
              <Text>Oturum ilerlemesi</Text>
              <Text sx={{ color: PRIMARY, fontWeight: 700 }}>
                {stats.decided} / {stats.total}
              </Text>
            </Group>
            <Progress value={sessionPct} size="sm" radius="xl" color="indigo" />
          </Box>

          <Group spacing={8}>
            <StatBadge value={stats.approved} label="Benzer" color="rose" />
            <StatBadge value={stats.rejected} label="Değil" color="green" />
            <Tooltip label="Son kararı geri al (U)" withArrow>
              <UnstyledButton
                onClick={onUndo}
                disabled={!canUndo || !!actionId}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: `1px solid ${BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: PRIMARY,
                  backgroundColor: '#fff',
                  opacity: !canUndo || !!actionId ? 0.4 : 1,
                  cursor: !canUndo || !!actionId ? 'not-allowed' : 'pointer',
                  '&:hover': !canUndo || !!actionId ? {} : { backgroundColor: LIGHT_BG },
                }}
              >
                <IconCornerUpLeft size={15} />
              </UnstyledButton>
            </Tooltip>
            <Tooltip label="Yenile" withArrow>
              <UnstyledButton
                onClick={onRefresh}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: `1px solid ${BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: PRIMARY,
                  backgroundColor: '#fff',
                  '&:hover': { backgroundColor: LIGHT_BG },
                }}
              >
                <IconRefresh size={15} />
              </UnstyledButton>
            </Tooltip>
          </Group>
        </Group>
      </Box>

      {/* Yan navigasyon butonları */}
      <EdgeNavButton side="left" disabled={!canPrev} onClick={() => onNavigateBrand(-1)} hint={prevBrandName ?? 'İlk marka'} />
      <EdgeNavButton side="right" disabled={!canNext} onClick={() => onNavigateBrand(1)} hint={nextBrandName ?? 'Son marka'} />

      {/* İçerik */}
      <Box sx={{ maxWidth: 920, margin: '0 auto', padding: '32px 96px 100px', minHeight: '60vh' }}>
        <SourceBrandCard brand={currentBrand} index={currentBrandIndex} total={totalBrands} progress={brandProgress} />

        <Box sx={{ marginTop: 28 }}>
          <Group position="apart" align="center" sx={{ marginBottom: 14 }}>
            <Group spacing={10}>
              <Title order={3} sx={{ fontSize: 20, fontWeight: 600, color: PRIMARY, letterSpacing: -0.3 }}>
                Benzer Bulunan Adaylar
              </Title>
              <Box
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: PRIMARY,
                  backgroundColor: LIGHT_BG,
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                {currentBrand.reviews.length}
              </Box>
            </Group>
            <Group spacing={6} sx={{ fontSize: 11, color: '#868e96' }}>
              <Text>Aday seç</Text>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
            </Group>
          </Group>

          <Stack spacing={10}>
            {currentBrand.reviews.map((review) => (
              <CandidateCard
                key={review.id}
                review={review}
                active={review.id === activeReviewId}
                disabled={!!actionId && actionId !== review.id}
                loading={actionId === review.id}
                onSelect={() => onSelectReview(review.id)}
                onDecide={(d) => {
                  onSelectReview(review.id)
                  onDecide(d)
                }}
              />
            ))}
          </Stack>
        </Box>

        {totalPages > 1 && (
          <Group position="center" spacing={8} sx={{ marginTop: 40 }}>
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              leftIcon={<IconArrowLeft size={14} />}
              sx={{ borderColor: BORDER, color: PRIMARY }}
            >
              Önceki sayfa
            </Button>
            <Text sx={{ fontSize: 13, color: '#868e96', paddingLeft: 12, paddingRight: 12 }}>
              Sayfa {page} / {totalPages}
            </Text>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              rightIcon={<IconArrowRight size={14} />}
              sx={{ borderColor: BORDER, color: PRIMARY }}
            >
              Sonraki sayfa
            </Button>
          </Group>
        )}
      </Box>

      {/* Alt kısayol barı */}
      <Box
        sx={{
          position: 'sticky',
          bottom: FOOTER_HEIGHT,
          zIndex: 50,
          backgroundColor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(8px)',
          borderTop: `1px solid ${BORDER}`,
          padding: '8px 24px',
        }}
      >
        <Group position="apart" align="center">
          <Group spacing={6} sx={{ color: '#868e96', fontSize: 12 }}>
            <IconKeyboard size={13} />
            <Text>Klavye</Text>
          </Group>
          <Group spacing={14} sx={{ flexWrap: 'wrap' }}>
            <ShortcutHint keys={['S']}>Benzer</ShortcutHint>
            <ShortcutHint keys={['N']}>Değil</ShortcutHint>
            <ShortcutHint keys={['U']}>Geri al</ShortcutHint>
            <ShortcutHint keys={['↑', '↓']}>Aday</ShortcutHint>
            <ShortcutHint keys={['←', '→']}>Marka</ShortcutHint>
          </Group>
        </Group>
      </Box>
    </>
  )
}

/* ============================================================
   Alt Bileşenler
   ============================================================ */

function SourceBrandCard({
  brand,
  index,
  total,
  progress,
}: {
  brand: ExpertQueueV2Group
  index: number
  total: number
  progress: { done: number; total: number }
}) {
  const pct = progress.total ? (progress.done / progress.total) * 100 : 0
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <Box
      sx={{
        position: 'relative',
        backgroundColor: '#fff',
        border: `1px solid ${BORDER}`,
        borderRadius: 16,
        padding: '24px 28px 22px',
        overflow: 'hidden',
      }}
    >
      <Progress value={pct} size={3} radius={0} color="indigo" sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />

      <Group position="apart" align="flex-start" spacing={16} sx={{ marginBottom: 14, flexWrap: 'wrap' }}>
        <Group spacing={8}>
          <Box
            sx={{
              backgroundColor: PRIMARY,
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 6,
              letterSpacing: 0.3,
            }}
          >
            {index + 1} / {total}
          </Box>
          <Text sx={{ fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase', color: '#868e96', fontWeight: 600 }}>
            İncelenen Portföy Markası
          </Text>
        </Group>
        <Text sx={{ fontSize: 12, color: '#495057' }}>
          <Text component="span" sx={{ fontWeight: 700, color: PRIMARY }}>
            {progress.done}/{progress.total}
          </Text>{' '}
          aday işlendi
        </Text>
      </Group>

      <Group align="center" spacing={20} sx={{ flexWrap: 'wrap' }}>
        <Box
          sx={{
            width: 96,
            height: 96,
            flexShrink: 0,
            border: `1px solid ${BORDER}`,
            borderRadius: 10,
            overflow: 'hidden',
            backgroundColor: '#f0f0f8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {!logoFailed && (
            <img
              src={trademarkLogoUrl(brand.trademark_id)}
              alt={brand.trademark_name}
              onError={() => setLogoFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          )}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Title
            order={1}
            sx={{
              fontSize: 38,
              fontWeight: 600,
              lineHeight: 1.05,
              color: PRIMARY,
              letterSpacing: -0.8,
              marginBottom: 8,
              wordBreak: 'break-word',
            }}
          >
            {brand.trademark_name}
          </Title>
          <Group spacing={16} sx={{ fontSize: 13, color: '#495057', flexWrap: 'wrap' }}>
            <InfoPair label="Firma" value={brand.customer_name} />
            <InfoPair label="Max. Skor" value={`${toPercent(brand.max_score)}%`} />
            <Group spacing={6}>
              <Text sx={{ color: '#868e96' }}>Nice:</Text>
              <Group spacing={4}>
                {brand.trademark_nice_classes.map((n) => (
                  <ClassBadge key={n} cls={n} />
                ))}
              </Group>
            </Group>
          </Group>
        </Box>
      </Group>
    </Box>
  )
}

function InfoPair({ label, value }: { label: string; value: string }) {
  return (
    <Group spacing={4}>
      <Text sx={{ color: '#868e96' }}>{label}:</Text>
      <Text sx={{ fontWeight: 600, color: PRIMARY }}>{value}</Text>
    </Group>
  )
}

function ClassBadge({ cls }: { cls: number }) {
  return (
    <Box
      sx={{
        fontSize: 11,
        fontWeight: 600,
        backgroundColor: PRIMARY,
        color: '#fff',
        padding: '1px 7px',
        borderRadius: 4,
        lineHeight: 1.5,
      }}
    >
      {cls}
    </Box>
  )
}

interface CandidateCardProps {
  review: ExpertQueueV2Review
  active: boolean
  disabled: boolean
  loading: boolean
  onSelect: () => void
  onDecide: (d: Exclude<DecisionValue, 'pending'>) => void
}

function CandidateCard({ review, active, disabled, loading, onSelect, onDecide }: CandidateCardProps) {
  const [logoFailed, setLogoFailed] = useState(false)
  const risk = riskMeta(review.risk_level)
  const decided = review.status !== DECISIONS.PENDING
  const dmeta = decisionMeta[review.status as DecisionValue] ?? decisionMeta.pending

  return (
    <Box
      onClick={onSelect}
      sx={{
        position: 'relative',
        backgroundColor: '#fff',
        border: active ? `2px solid ${PRIMARY}` : `1px solid ${BORDER}`,
        borderRadius: 12,
        padding: active ? 15 : 16,
        cursor: 'pointer',
        opacity: decided && !active ? 0.75 : 1,
        transition: 'border-color 120ms, box-shadow 120ms',
        boxShadow: active ? '0 4px 14px rgba(42, 36, 89, 0.12)' : 'none',
        '&:hover': {
          borderColor: active ? PRIMARY : 'rgba(42, 36, 89, 0.8)',
        },
      }}
    >
      {active && (
        <Box
          sx={{
            position: 'absolute',
            left: -2,
            top: 14,
            bottom: 14,
            width: 4,
            borderRadius: 999,
            backgroundColor: PRIMARY,
          }}
        />
      )}

      <Group align="flex-start" spacing={14} sx={{ flexWrap: 'nowrap' }}>
        <Box
          sx={{
            width: 72,
            height: 72,
            flexShrink: 0,
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: '#f0f0f8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {!logoFailed && (
            <img
              src={logoUrl(review.ba_id)}
              alt={review.ba_mark_name}
              onError={() => setLogoFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          )}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Group spacing={8} sx={{ flexWrap: 'wrap', marginBottom: 4 }}>
            <Tooltip label={review.ba_mark_name} multiline maw={300} withArrow>
              <Text sx={{ fontSize: 17, fontWeight: 600, color: PRIMARY, lineHeight: 1.25, maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {review.ba_mark_name}
              </Text>
            </Tooltip>
            <Box
              sx={{
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                padding: '1px 6px',
                backgroundColor: '#f1f3f5',
                color: '#495057',
                borderRadius: 4,
              }}
            >
              {review.ba_application_number}
            </Box>
            <Box
              sx={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                border: `1px solid ${risk.border}`,
                backgroundColor: risk.bg,
                color: risk.text,
                letterSpacing: 0.3,
              }}
            >
              {risk.label} · {toPercent(review.total_score)}%
            </Box>
            {decided && (
              <Box
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  border: `1px solid ${dmeta.border}`,
                  backgroundColor: dmeta.bg,
                  color: dmeta.text,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: dmeta.dot }} />
                {dmeta.label}
              </Box>
            )}
          </Group>

          <Text sx={{ fontSize: 12, color: '#495057', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {review.ba_applicant_name}
            {review.ba_attorney_company ? ` · Vekil: ${review.ba_attorney_company}` : ''}
          </Text>

          <Group spacing={6} sx={{ flexWrap: 'wrap' }}>
            <ScoreChip label="Metin" value={toPercent(review.text_score)} />
            <ScoreChip label="Fonetik" value={toPercent(review.phonetic_score)} />
            <ScoreChip label="Görsel" value={toPercent(review.visual_score)} />
            <ScoreChip label="Şemantik" value={toPercent(review.semantic_score)} />
            <ScoreChip label="Sınıf" value={toPercent(review.nice_class_score)} />
            {review.ba_nice_classes.length > 0 && (
              <Group spacing={4} sx={{ marginLeft: 4 }}>
                <Text sx={{ fontSize: 11, color: '#868e96' }}>Nice:</Text>
                {review.ba_nice_classes.map((n) => (
                  <ClassBadge key={n} cls={n} />
                ))}
              </Group>
            )}
          </Group>

          {active && <ActiveNoteRow review={review} />}
        </Box>

        <Group spacing={6} sx={{ flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
          <Button
            size="xs"
            leftIcon={<IconCheck size={13} />}
            loading={loading && review.status !== DECISIONS.APPROVED}
            disabled={disabled}
            onClick={() => onDecide(DECISIONS.APPROVED)}
            sx={{
              height: 34,
              backgroundColor: review.status === DECISIONS.APPROVED ? '#c92a2a' : '#fff',
              color: review.status === DECISIONS.APPROVED ? '#fff' : '#c92a2a',
              border: `1px solid ${review.status === DECISIONS.APPROVED ? '#c92a2a' : '#ffc9c9'}`,
              fontWeight: 600,
              '&:hover': {
                backgroundColor: review.status === DECISIONS.APPROVED ? '#b02525' : '#fff5f5',
              },
            }}
          >
            Benzer
          </Button>
          <Button
            size="xs"
            leftIcon={<IconX size={13} />}
            loading={loading && review.status !== DECISIONS.REJECTED}
            disabled={disabled}
            onClick={() => onDecide(DECISIONS.REJECTED)}
            sx={{
              height: 34,
              backgroundColor: review.status === DECISIONS.REJECTED ? '#2b8a3e' : '#fff',
              color: review.status === DECISIONS.REJECTED ? '#fff' : '#2b8a3e',
              border: `1px solid ${review.status === DECISIONS.REJECTED ? '#2b8a3e' : '#b2f2bb'}`,
              fontWeight: 600,
              '&:hover': {
                backgroundColor: review.status === DECISIONS.REJECTED ? '#237a35' : '#ebfbee',
              },
            }}
          >
            Değil
          </Button>
        </Group>
      </Group>
    </Box>
  )
}

function ActiveNoteRow({ review }: { review: ExpertQueueV2Review }) {
  const [open, setOpen] = useState(!!review.notes)
  const [note, setNote] = useState(review.notes ?? '')
  return (
    <Box sx={{ marginTop: 10 }} onClick={(e: MouseEvent) => e.stopPropagation()}>
      {!open ? (
        <UnstyledButton
          onClick={() => setOpen(true)}
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#868e96', '&:hover': { color: PRIMARY } }}
        >
          <IconPencil size={12} />
          Not ekle
        </UnstyledButton>
      ) : (
        <Textarea
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          placeholder="Karar gerekçesi (opsiyonel)"
          minRows={2}
          maxRows={4}
          autosize
          styles={{
            input: {
              fontSize: 12,
              borderColor: BORDER,
              backgroundColor: '#fafafa',
              '&:focus': { borderColor: BORDER, backgroundColor: '#fff' },
            },
          }}
        />
      )}
    </Box>
  )
}

function ScoreChip({ label, value }: { label: string; value: number }) {
  const color =
    value >= 85 ? { bg: '#fff5f5', border: '#ffc9c9', text: '#c92a2a' } :
    value >= 70 ? { bg: '#fff4e6', border: '#ffd8a8', text: '#d9480f' } :
    value >= 55 ? { bg: '#fff9db', border: '#ffe066', text: '#b08900' } :
                  { bg: '#f1f3f5', border: '#dee2e6', text: '#495057' }
  return (
    <Box
      sx={{
        fontSize: 10,
        fontWeight: 600,
        padding: '2px 7px',
        borderRadius: 4,
        backgroundColor: color.bg,
        border: `1px solid ${color.border}`,
        color: color.text,
      }}
    >
      {label}: {value}%
    </Box>
  )
}

function StatBadge({ value, label, color }: { value: number; label: string; color: 'rose' | 'green' }) {
  const palette =
    color === 'rose'
      ? { bg: '#fff5f5', border: '#ffc9c9', text: '#c92a2a' }
      : { bg: '#ebfbee', border: '#b2f2bb', text: '#2b8a3e' }
  return (
    <Box
      sx={{
        padding: '4px 10px',
        borderRadius: 8,
        backgroundColor: palette.bg,
        border: `1px solid ${palette.border}`,
        color: palette.text,
        fontSize: 12,
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <Text sx={{ fontVariantNumeric: 'tabular-nums' }}>{value}</Text>
      <Text sx={{ opacity: 0.8, display: 'none', '@media (min-width: 1100px)': { display: 'inline' } }}>{label}</Text>
    </Box>
  )
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <Box
      component="kbd"
      sx={{
        minWidth: 20,
        height: 20,
        padding: '0 5px',
        fontSize: 10,
        fontWeight: 600,
        backgroundColor: '#f1f3f5',
        border: '1px solid #dee2e6',
        borderRadius: 4,
        color: '#495057',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      }}
    >
      {children}
    </Box>
  )
}

function ShortcutHint({ keys, children }: { keys: string[]; children: ReactNode }) {
  return (
    <Group spacing={4}>
      {keys.map((k, i) => (
        <Kbd key={i}>{k}</Kbd>
      ))}
      <Text sx={{ fontSize: 11, color: '#868e96' }}>{children}</Text>
    </Group>
  )
}

function EdgeNavButton({
  side,
  disabled,
  onClick,
  hint,
}: {
  side: 'left' | 'right'
  disabled: boolean
  onClick: () => void
  hint: string
}) {
  const isLeft = side === 'left'
  return (
    <Tooltip label={disabled ? hint : `${hint} (${isLeft ? '←' : '→'})`} position={isLeft ? 'right' : 'left'} withArrow>
      <UnstyledButton
        onClick={onClick}
        disabled={disabled}
        sx={{
          position: 'fixed',
          top: '50%',
          transform: 'translateY(-50%)',
          [isLeft ? 'left' : 'right']: isLeft ? LEFT_SIDEBAR_WIDTH + 12 : 20,
          zIndex: 40,
          width: 42,
          height: 80,
          borderRadius: 12,
          border: `1px solid ${BORDER}`,
          backgroundColor: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(6px)',
          color: PRIMARY,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.3 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          boxShadow: '0 2px 8px rgba(42, 36, 89, 0.06)',
          transition: 'background-color 120ms, color 120ms',
          '&:hover': disabled
            ? {}
            : {
                backgroundColor: PRIMARY,
                color: '#fff',
                boxShadow: '0 6px 16px rgba(42, 36, 89, 0.18)',
              },
        }}
      >
        {isLeft ? <IconChevronLeft size={20} /> : <IconChevronRight size={20} />}
      </UnstyledButton>
    </Tooltip>
  )
}

/* ============================================================
   Durum ekranları (loading / error / empty)
   ============================================================ */

function LoadingScreen() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Group spacing={12}>
        <Loader color="violet" />
        <Text sx={{ color: '#868e96' }}>Kuyruk yükleniyor…</Text>
      </Group>
    </Box>
  )
}

function ErrorScreen({ message, onBack, onRetry }: { message: string; onBack: () => void; onRetry: () => void }) {
  return (
    <Box sx={{ maxWidth: 520, margin: '0 auto', padding: '64px 24px' }}>
      <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md" title="Veri yüklenemedi">
        {message}
      </Alert>
      <Group spacing={8} sx={{ marginTop: 16 }}>
        <Button variant="outline" onClick={onBack} sx={{ borderColor: BORDER, color: PRIMARY }}>
          Kapsama dön
        </Button>
        <Button onClick={onRetry} sx={{ backgroundColor: PRIMARY, '&:hover': { backgroundColor: PRIMARY_HOVER } }}>
          Tekrar dene
        </Button>
      </Group>
    </Box>
  )
}

function EmptyScreen({ onBack }: { onBack: () => void }) {
  return (
    <Box sx={{ maxWidth: 480, margin: '0 auto', padding: '96px 24px', textAlign: 'center' }}>
      <Box
        sx={{
          width: 64,
          height: 64,
          margin: '0 auto 20px',
          borderRadius: '50%',
          backgroundColor: LIGHT_BG,
          color: PRIMARY,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IconTag size={26} />
      </Box>
      <Title order={2} sx={{ fontSize: 24, color: PRIMARY, fontWeight: 600, marginBottom: 8 }}>
        Bu kapsamda bekleyen marka yok
      </Title>
      <Text sx={{ color: '#495057', marginBottom: 20 }}>
        Seçtiğin filtrelere uyan bekleyen inceleme bulunamadı. Filtreleri değiştirerek tekrar dene.
      </Text>
      <Button onClick={onBack} sx={{ backgroundColor: PRIMARY, '&:hover': { backgroundColor: PRIMARY_HOVER } }}>
        Kapsama dön
      </Button>
    </Box>
  )
}

