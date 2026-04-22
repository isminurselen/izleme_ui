import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Text,
  Badge,
  Progress,
  Button,
  Modal,
  Stack,
  TextInput,
  Select,
  NumberInput,
  Group,
} from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { MantineReactTable } from "mantine-react-table";
import type { MRT_ColumnDef } from "mantine-react-table";
import { HEADER_HEIGHT } from "../components/Header.tsx";
import { LEFT_SIDEBAR_WIDTH } from "../components/LeftSidebar.tsx";
import { similarityApi, customersApi } from "../api";
import type { BenzerlikArastirmasiTabloVerisi, CustomerOut } from "../api";
import { useBulletin } from "../context/BulletinContext.tsx";

const DURUM_MAP: Record<string, { label: string; color: string }> = {
  completed: { label: "Tamamlandı", color: "green" },
  running: { label: "İşlemde", color: "blue" },
  pending: { label: "Beklemede", color: "yellow" },
  error: { label: "Hata", color: "red" },
};

const ARASTIRMA_TURLERI = [
  { value: "kapsam_ici", label: "Kapsam İçi" },
  { value: "kapsam_disi", label: "Kapsam Dışı" },
];

function calcDuration(
  started: string | null,
  completed: string | null,
): string {
  if (!started) return "—";
  const end = completed ? new Date(completed) : new Date();
  const totalMin = Math.floor(
    (end.getTime() - new Date(started).getTime()) / 60000,
  );
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}s ${String(m).padStart(2, "0")}d`;
}

function NumCell({ value }: { value: number }) {
  return (
    <Text sx={{ fontVariantNumeric: "tabular-nums", fontSize: 13 }}>
      {value === 0 ? (
        <span style={{ color: "#adb5bd" }}>—</span>
      ) : (
        value.toLocaleString("tr-TR")
      )}
    </Text>
  );
}

function getPersonel(): string {
  try {
    const saved = localStorage.getItem("dp_remember");
    if (saved) return (JSON.parse(saved) as { email: string }).email;
  } catch {
    /* ignore */
  }
  return "admin@admin.com";
}

const INITIAL_FORM = {
  customerId: null as string | null,
  trademarkIds: [] as string[],
  tur: null as string | null,
  bultenId: null as string | null,
  minBenzerlik: 70,
};

export default function BenzerlikArastirmasiPage() {
  const { bulletins } = useBulletin();

  const [data, setData] = useState<BenzerlikArastirmasiTabloVerisi[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const [customers, setCustomers] = useState<CustomerOut[]>([]);
  const [firmaLoading, setFirmaLoading] = useState(false);
  const firmaDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchCustomers = (q: string) => {
    if (firmaDebounce.current) clearTimeout(firmaDebounce.current);
    firmaDebounce.current = setTimeout(() => {
      setFirmaLoading(true);
      customersApi
        .list({ q: q || undefined, page_size: 100 })
        .then((res) => setCustomers(res.items))
        .catch(() => setCustomers([]))
        .finally(() => setFirmaLoading(false));
    }, 300);
  };

  useEffect(() => {
    if (modalOpen) fetchCustomers("");
  }, [modalOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setIsLoading(true);
    similarityApi
      .listScanTable({
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
      })
      .then((res) => {
        setData(res.items);
        setRowCount(res.count);
      })
      .catch((err) =>
        console.error("[BenzerlikArastirmasiPage] listScanTable →", err),
      )
      .finally(() => setIsLoading(false));
  }, [pagination.pageIndex, pagination.pageSize]);

  const bultenOptions = bulletins.map((b) => ({
    value: b.id,
    label: `Bülten ${b.bulletin_number}`,
  }));

  const handleClose = () => {
    setModalOpen(false);
    setForm(INITIAL_FORM);
  };

  const columns = useMemo<MRT_ColumnDef<BenzerlikArastirmasiTabloVerisi>[]>(
    () => [
      {
        accessorKey: "bulletin_number",
        header: "Bülten",
        size: 100,
        Cell: ({ cell }) => (
          <Text sx={{ color: "#2A2459", fontWeight: 600, fontSize: 13 }}>
            {cell.getValue<number>()}
          </Text>
        ),
      },
      {
        accessorKey: "status",
        header: "Durum",
        size: 130,
        Cell: ({ cell }) => {
          const key = cell.getValue<string>();
          const d = DURUM_MAP[key];
          return (
            <Badge color={d?.color ?? "gray"} variant="light" size="sm">
              {d?.label ?? key}
            </Badge>
          );
        },
      },
      {
        id: "ilerleme",
        header: "İlerleme",
        size: 150,
        Cell: ({ row }) => {
          const { scanned_trademarks, total_trademarks } = row.original;
          const pct =
            total_trademarks > 0
              ? Math.round((scanned_trademarks / total_trademarks) * 100)
              : 0;
          return (
            <Box sx={{ minWidth: 110 }}>
              <Text size="xs" color="dimmed" sx={{ marginBottom: 2 }}>
                %{pct}
              </Text>
              <Progress
                value={pct}
                size="sm"
                radius="xl"
                color={
                  pct === 100
                    ? "green"
                    : pct > 50
                      ? "blue"
                      : pct > 0
                        ? "yellow"
                        : "gray"
                }
              />
            </Box>
          );
        },
      },
      {
        id: "sure",
        header: "Süre",
        size: 100,
        Cell: ({ row }) => {
          const dur = calcDuration(
            row.original.started_at,
            row.original.completed_at,
          );
          return (
            <Text
              sx={{
                fontVariantNumeric: "tabular-nums",
                fontSize: 13,
                color: dur === "—" ? "#adb5bd" : "#333",
              }}
            >
              {dur}
            </Text>
          );
        },
      },
      {
        accessorKey: "total_applications",
        header: "Başvuru",
        size: 100,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
      {
        accessorKey: "results_created",
        header: "Benzerlik",
        size: 110,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
      {
        accessorKey: "auto_confirmed",
        header: "Oto Onay",
        size: 110,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
      {
        accessorKey: "review_created",
        header: "Uzman",
        size: 95,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
      {
        accessorKey: "bisk_created",
        header: "BISK",
        size: 85,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
      {
        accessorKey: "suppressed",
        header: "Dedup",
        size: 90,
        Cell: ({ cell }) => <NumCell value={cell.getValue<number>()} />,
      },
    ],
    [],
  );

  const { pageIndex, pageSize } = pagination;
  const from = rowCount === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, rowCount);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        paddingTop: HEADER_HEIGHT,
        paddingBottom: 50,
        backgroundColor: "#f5f6fa",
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
              typeof updater === "function" ? updater(prev) : updater,
            )
          }
          state={{ pagination, isLoading }}
          enableColumnFilters={false}
          enableGlobalFilter={false}
          enableSorting={false}
          enableColumnOrdering
          enableColumnResizing
          columnResizeMode="onChange"
          enableDensityToggle={false}
          enableFullScreenToggle={false}
          renderTopToolbarCustomActions={() => (
            <Button
              leftIcon={<IconPlus size={15} stroke={2} />}
              onClick={() => setModalOpen(true)}
              sx={{
                backgroundColor: "#2A2459",
                "&:hover": { backgroundColor: "#3B3570" },
                fontSize: 13,
                height: 36,
              }}
            >
              Yeni Araştırma
            </Button>
          )}
          mantinePaperProps={{
            shadow: "xs",
            radius: "md",
            sx: { overflow: "hidden" },
          }}
          mantineTableProps={{
            striped: true,
            highlightOnHover: true,
            withBorder: false,
            withColumnBorders: true,
            sx: {
              "& thead tr th": {
                backgroundColor: "#2A2459",
                color: "#fff",
                fontWeight: 600,
                fontSize: 13,
                whiteSpace: "nowrap",
              },
              "& tbody tr:nth-of-type(even) td": { backgroundColor: "#f5f6fd" },
            },
          }}
          mantineTableHeadCellProps={{
            sx: {
              padding: "12px 14px",
              fontFamily: "'Figtree', system-ui, sans-serif",
            },
          }}
          mantineTableBodyCellProps={{
            sx: {
              fontSize: 13,
              padding: "10px 14px",
              fontFamily: "'Figtree', system-ui, sans-serif",
            },
          }}
          renderBottomToolbarCustomActions={() => (
            <Text size="sm" color="dimmed" sx={{ alignSelf: "center" }}>
              {rowCount} kayıttan {from}–{to} arasındaki kayıtlar
              gösterilmektedir
            </Text>
          )}
          localization={{
            rowsPerPage: "Sayfa başına satır",
            noRecordsToDisplay: "Gösterilecek kayıt bulunamadı.",
            goToFirstPage: "İlk Sayfa",
            goToLastPage: "Son Sayfa",
            goToNextPage: "Sonraki Sayfa",
            goToPreviousPage: "Önceki Sayfa",
            showHideColumns: "Sütunları Düzenle",
            columnActions: "Sütun İşlemleri",
            hideColumn: "Sütunu Gizle",
            showAllColumns: "Tüm Sütunları Göster",
            clearSort: "Sıralamayı Temizle",
            sortByColumnAsc: "{column} → Artan Sırala",
            sortByColumnDesc: "{column} → Azalan Sırala",
          }}
        />
      </Box>

      {/* Yeni Araştırma Modalı */}
      <Modal
        opened={modalOpen}
        onClose={handleClose}
        withCloseButton={false}
        closeOnClickOutside
        closeOnEscape
        size="lg"
        padding={0}
        radius="md"
        overlayProps={{ opacity: 0.35, blur: 2, color: "#2A2459" }}
        styles={{
          inner: {
            paddingLeft: LEFT_SIDEBAR_WIDTH,
            paddingTop: HEADER_HEIGHT,
          },
        }}
      >
        {/* Başlık */}
        <Box
          sx={{
            backgroundColor: "#2A2459",
            padding: "18px 28px",
          }}
        >
          <Text color="white" size="sm" weight={500}>
            Yeni Araştırma
          </Text>
        </Box>

        {/* Form */}
        <Box px={32} pt={28} pb={8}>
          <Stack spacing={20}>
            {/* Adı */}
            <Group align="center" noWrap>
              <Text
                sx={{ width: 200, flexShrink: 0, fontSize: 13, color: "#555" }}
              >
                Adı{" "}
                <Text component="span" size="xs" color="dimmed">
                  (İsteğe Bağlı)
                </Text>
              </Text>
              <TextInput
                sx={{ flex: 1 }}
                size="sm"
                styles={{
                  input: {
                    borderColor: "#dddbe9",
                    "&:focus": { borderColor: "#2A2459" },
                  },
                }}
              />
            </Group>

            {/* Firmalar */}
            <Group align="center" noWrap>
              <Text
                sx={{ width: 200, flexShrink: 0, fontSize: 13, color: "#555" }}
              >
                Firmalar{" "}
                <Text component="span" size="xs" color="dimmed">
                  (İsteğe Bağlı)
                </Text>
              </Text>
              <Select
                sx={{ flex: 1 }}
                size="sm"
                placeholder="Firma seçiniz"
                data={customers.map((c) => ({ value: c.id, label: c.name }))}
                value={form.customerId}
                onChange={(val) => setForm((f) => ({ ...f, customerId: val }))}
                searchable
                clearable
                disabled={firmaLoading}
                onSearchChange={fetchCustomers}
                nothingFound={firmaLoading ? "Yükleniyor…" : "Firma bulunamadı"}
                maxDropdownHeight={200}
                styles={{
                  input: {
                    borderColor: "#dddbe9",
                    "&:focus": { borderColor: "#2A2459" },
                  },
                }}
              />
            </Group>

            {/* Araştırma Türü */}
            <Group align="center" noWrap>
              <Text
                sx={{ width: 200, flexShrink: 0, fontSize: 13, color: "#555" }}
              >
                Araştırma Türü
              </Text>
              <Select
                sx={{ flex: 1 }}
                size="sm"
                placeholder="Seçim Yapınız"
                data={ARASTIRMA_TURLERI}
                value={form.tur}
                onChange={(val) => setForm((f) => ({ ...f, tur: val }))}
                styles={{
                  input: {
                    borderColor: "#dddbe9",
                    "&:focus": { borderColor: "#2A2459" },
                  },
                }}
              />
            </Group>

            {/* Bülten Kitabı */}
            <Group align="center" noWrap>
              <Text
                sx={{ width: 200, flexShrink: 0, fontSize: 13, color: "#555" }}
              >
                Bülten Kitabı
              </Text>
              <Select
                sx={{ flex: 1 }}
                size="sm"
                placeholder="Seçim Yapınız"
                data={bultenOptions}
                value={form.bultenId}
                onChange={(val) => setForm((f) => ({ ...f, bultenId: val }))}
                searchable
                nothingFound="Bülten bulunamadı"
                styles={{
                  input: {
                    borderColor: "#dddbe9",
                    "&:focus": { borderColor: "#2A2459" },
                  },
                }}
              />
            </Group>

            {/* Minimum Benzerlik Oranı */}
            <Group align="center" noWrap>
              <Text
                sx={{ width: 200, flexShrink: 0, fontSize: 13, color: "#555" }}
              >
                Minimum Benzerlik Oranı
              </Text>
              <NumberInput
                sx={{ flex: 1 }}
                size="sm"
                min={0}
                max={100}
                value={form.minBenzerlik}
                onChange={(val) =>
                  setForm((f) => ({
                    ...f,
                    minBenzerlik: typeof val === "number" ? val : 70,
                  }))
                }
                styles={{
                  input: {
                    borderColor: "#dddbe9",
                    "&:focus": { borderColor: "#2A2459" },
                  },
                }}
              />
            </Group>
          </Stack>
        </Box>

        {/* Butonlar */}
        <Group position="center" spacing={12} py={24}>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClose}
            sx={{
              borderColor: "#2A2459",
              color: "#2A2459",
              backgroundColor: "#fff",
              minWidth: 100,
              "&:hover": { backgroundColor: "#EEEDF7" },
            }}
          >
            İptal
          </Button>
          <Button
            size="sm"
            sx={{
              backgroundColor: "#2A2459",
              minWidth: 100,
              "&:hover": { backgroundColor: "#3B3570" },
            }}
          >
            Kaydet
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}
