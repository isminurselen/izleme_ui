import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Paper,
  Text,
  Group,
  Select,
  Loader,
  Alert,
  SimpleGrid,
} from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { HEADER_HEIGHT } from "../components/Header.tsx";
import { reportingApi } from "../api";
import type {
  OverviewStats,
  BulletinStat,
  NiceClassStat,
  CountryStat,
  GazetteStat,
  GazetteEntryTypeStat,
  GazetteTrendItem,
  AgentPivotOut,
} from "../api";

/* ------------------------------------------------------------------ */
/*  Stat card                                                         */
/* ------------------------------------------------------------------ */

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Paper
      sx={{
        border: "2px solid rgba(42, 36, 89, 0.5)",
        backgroundColor: "#ffffff",
        borderRadius: 10,
        padding: "10px 18px",
        minWidth: 120,
        flexShrink: 0,
      }}
    >
      <Text
        size={10}
        weight={700}
        color="#2A2459"
        sx={{ letterSpacing: 0.8, textTransform: "uppercase", lineHeight: 1.3 }}
      >
        {label}
      </Text>
      <Text size="xl" weight={700} color="#2A2459" mt={4} lh={1.1}>
        {value ?? "—"}
      </Text>
    </Paper>
  );
}

/* ------------------------------------------------------------------ */
/*  Mini tablo bileşeni                                               */
/* ------------------------------------------------------------------ */

function MiniTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}) {
  return (
    <Paper
      radius="md"
      sx={{
        border: "1.5px solid rgba(42, 36, 89, 0.5)",
        backgroundColor: "#fff",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          padding: "10px 16px",
          borderBottom: "1.5px solid rgba(42, 36, 89, 0.5)",
        }}
      >
        <Text
          size={12}
          weight={700}
          color="#2A2459"
          sx={{ letterSpacing: 1, textTransform: "uppercase" }}
        >
          {title}
        </Text>
      </Box>

      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <Box component="thead" sx={{ backgroundColor: "#2A2459" }}>
          <tr>
            {headers.map((h, i) => (
              <Box
                key={h}
                component="th"
                sx={{
                  padding: "8px 16px",
                  textAlign: i === 0 ? "left" : "right",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                {h}
              </Box>
            ))}
          </tr>
        </Box>
        <Box component="tbody">
          {rows.map((row, ri) => (
            <Box
              component="tr"
              key={ri}
              sx={{
                backgroundColor: ri % 2 === 0 ? "#fff" : "#f5f6fd",
                "&:hover": { backgroundColor: "#EEEDF7" },
                borderBottom: "1px solid rgba(42, 36, 89, 0.5)",
              }}
            >
              {row.map((cell, ci) => (
                <Box
                  key={ci}
                  component="td"
                  sx={{
                    padding: "8px 16px",
                    fontSize: 12,
                    color: "#2A2459",
                    textAlign: ci === 0 ? "left" : "right",
                    fontWeight: ci === row.length - 1 ? 700 : 400,
                  }}
                >
                  {typeof cell === "number"
                    ? cell.toLocaleString("tr-TR")
                    : cell}
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
}

/* ------------------------------------------------------------------ */
/*  Nice Sınıf çift sütun tablosu                                    */
/* ------------------------------------------------------------------ */

function NiceClassTwoColTable({
  title,
  items,
}: {
  title: string;
  items: NiceClassStat[];
}) {
  const mid = Math.ceil(items.length / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);
  const rowCount = Math.max(left.length, right.length);

  const tdBase = {
    padding: "7px 10px",
    fontSize: 12,
    color: "#2A2459",
  } as const;
  const tdRight = { ...tdBase, textAlign: "right" as const, fontWeight: 700 };
  const tdPct = {
    ...tdBase,
    textAlign: "right" as const,
    color: "#6c6891",
    fontSize: 11,
  };
  const divider = { borderLeft: "1px solid rgba(42, 36, 89, 0.15)" };

  return (
    <Paper
      radius="md"
      sx={{
        border: "1.5px solid rgba(42, 36, 89, 0.5)",
        backgroundColor: "#fff",
        overflow: "hidden",
        gridColumn: "span 2",
      }}
    >
      <Box
        sx={{
          padding: "10px 16px",
          borderBottom: "1.5px solid rgba(42, 36, 89, 0.5)",
        }}
      >
        <Text
          size={12}
          weight={700}
          color="#2A2459"
          sx={{ letterSpacing: 1, textTransform: "uppercase" }}
        >
          {title}
        </Text>
      </Box>
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
        <Box component="thead" sx={{ backgroundColor: "#2A2459" }}>
          <tr>
            {[
              { label: "Sınıf", align: "left", w: "16%" },
              { label: "Başvuru", align: "right", w: "13%" },
              { label: "%", align: "right", w: "9%" },
              { label: "Sınıf", align: "left", w: "16%", border: true },
              { label: "Başvuru", align: "right", w: "13%" },
              { label: "%", align: "right", w: "9%" },
            ].map((col, i) => (
              <Box
                key={i}
                component="th"
                sx={{
                  padding: "8px 10px",
                  textAlign: col.align as "left" | "right",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 12,
                  width: col.w,
                  ...(col.border ? divider : {}),
                }}
              >
                {col.label}
              </Box>
            ))}
          </tr>
        </Box>
        <Box component="tbody">
          {Array.from({ length: rowCount }).map((_, ri) => {
            const l = left[ri];
            const r = right[ri];
            return (
              <Box
                component="tr"
                key={ri}
                sx={{
                  backgroundColor: ri % 2 === 0 ? "#fff" : "#f5f6fd",
                  "&:hover": { backgroundColor: "#EEEDF7" },
                  borderBottom: "1px solid rgba(42, 36, 89, 0.5)",
                }}
              >
                <Box component="td" sx={tdBase}>
                  {l ? `Sınıf ${l.nice_class}` : ""}
                </Box>
                <Box component="td" sx={tdRight}>
                  {l ? (l.application_count ?? 0).toLocaleString("tr-TR") : ""}
                </Box>
                <Box component="td" sx={tdPct}>
                  {l ? `%${(l.share_pct ?? 0).toFixed(1)}` : ""}
                </Box>
                <Box component="td" sx={{ ...tdBase, ...divider }}>
                  {r ? `Sınıf ${r.nice_class}` : ""}
                </Box>
                <Box component="td" sx={tdRight}>
                  {r ? (r.application_count ?? 0).toLocaleString("tr-TR") : ""}
                </Box>
                <Box component="td" sx={tdPct}>
                  {r ? `%${(r.share_pct ?? 0).toFixed(1)}` : ""}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Paper>
  );
}

/* ------------------------------------------------------------------ */
/*  Top N Select                                                      */
/* ------------------------------------------------------------------ */

const TOP_OPTIONS = [
  { value: "10", label: "10" },
  { value: "20", label: "20" },
  { value: "50", label: "50" },
  { value: "100", label: "100" },
];

/* ------------------------------------------------------------------ */
/*  Dashboard Page                                                    */
/* ------------------------------------------------------------------ */

interface DashboardData {
  overview: OverviewStats | null;
  bulletins: BulletinStat[];
  niceClasses: NiceClassStat[];
  countries: CountryStat[];
  gazettes: GazetteStat[];
  gazetteEntryTypes: GazetteEntryTypeStat[];
  gazetteTrend: GazetteTrendItem[];
  agentsPivot: AgentPivotOut | null;
}

const EMPTY: DashboardData = {
  overview: null,
  bulletins: [],
  niceClasses: [],
  countries: [],
  gazettes: [],
  gazetteEntryTypes: [],
  gazetteTrend: [],
  agentsPivot: null,
};

export default function MarkaDashboardPage() {
  const [data, setData] = useState<DashboardData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topN, setTopN] = useState<string>("20");

  const fetchAll = useCallback(async (agentTopN: number) => {
    setLoading(true);
    setError(null);
    try {
      const [
        overview,
        bulletins,
        niceClasses,
        countries,
        gazettes,
        gazetteEntryTypes,
        gazetteTrend,
        agentsPivot,
      ] = await Promise.all([
        reportingApi.overview(),
        reportingApi.bulletins(),
        reportingApi.niceClasses(),
        reportingApi.countries(),
        reportingApi.gazettes(),
        reportingApi.gazetteEntryTypes(),
        reportingApi.gazetteTrend(),
        reportingApi.agentsPivot({ top_n: agentTopN }),
      ]);

      const toArray = <T,>(v: unknown): T[] =>
        Array.isArray(v) ? (v as T[]) : ((v as { items?: T[] })?.items ?? []);

      setData({
        overview,
        bulletins: toArray(bulletins),
        niceClasses: toArray(niceClasses),
        countries: toArray(countries),
        gazettes: toArray(gazettes),
        gazetteEntryTypes: toArray(gazetteEntryTypes),
        gazetteTrend: toArray(gazetteTrend),
        agentsPivot: agentsPivot,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Veriler yüklenirken hata oluştu.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll(Number(topN));
  }, [fetchAll, topN]);

  const { overview } = data;

  const bulletinNumbers = data.agentsPivot?.bulletins.map(String).sort() ?? [];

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
        {/* Hata */}
        {error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            radius="md"
            mb={16}
            sx={{ maxWidth: 520 }}
          >
            {error}
          </Alert>
        )}

        {loading && (
          <Group position="center" py={60}>
            <Loader color="violet" />
          </Group>
        )}

        {!loading && !error && (
          <>
            {/* ── Platform Özeti ── */}
            <Paper
              shadow="xs"
              radius="md"
              sx={{
                backgroundColor: "#fff",
                padding: "16px 20px",
                marginBottom: 20,
              }}
            >
              <Text
                size={11}
                weight={700}
                color="#2A2459"
                sx={{
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Platform Özeti
              </Text>
              <Group spacing={10} align="flex-end" sx={{ flexWrap: "wrap" }}>
                <StatCard
                  label="Toplam Bülten"
                  value={overview?.total_bulletins?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Toplam Başvuru"
                  value={overview?.total_applications?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Vekilsiz Başvuru"
                  value={overview?.no_agent_count?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Vekilsiz Oranı"
                  value={
                    overview?.no_agent_pct != null
                      ? `%${overview.no_agent_pct.toFixed(1)}`
                      : undefined
                  }
                />
                <StatCard
                  label="Logolu"
                  value={overview?.with_logo_count?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Şerh"
                  value={overview?.total_annotations?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Madrid"
                  value={overview?.madrid_count?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Vekil Sayısı"
                  value={overview?.unique_agents?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Ülke Sayısı"
                  value={(
                    overview?.unique_countries ??
                    (data.countries.length || 0)
                  ).toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Toplam Gazete"
                  value={overview?.total_gazettes?.toLocaleString("tr-TR")}
                />
                <StatCard
                  label="Gazete Kayıtları"
                  value={overview?.total_gazette_entries?.toLocaleString(
                    "tr-TR",
                  )}
                />
              </Group>
            </Paper>

            {/* ── Vekil Firma Pivot Tablosu ── */}
            <Paper
              radius="md"
              mb={20}
              sx={{
                border: "1.5px solid rgba(42, 36, 89, 0.5)",
                backgroundColor: "#fff",
                overflow: "hidden",
              }}
            >
              <Group
                position="apart"
                noWrap
                sx={{
                  padding: "10px 16px",
                  borderBottom: "1.5px solid rgba(42, 36, 89, 0.5)",
                }}
              >
                <Text
                  size={12}
                  weight={700}
                  color="#2A2459"
                  sx={{ letterSpacing: 1, textTransform: "uppercase" }}
                >
                  Vekil Firma - Toplam &amp; Bülten Bazında
                </Text>
                <Group spacing={8} noWrap align="center">
                  <Text size={12} weight={600} color="#2A2459">
                    Top
                  </Text>
                  <Select
                    data={TOP_OPTIONS}
                    value={topN}
                    onChange={(v) => setTopN(v ?? "20")}
                    size="xs"
                    radius="md"
                    withinPortal
                    sx={{ width: 72 }}
                    styles={{
                      input: {
                        borderColor: "rgba(42, 36, 89, 0.5)",
                        color: "#2A2459",
                        fontWeight: 600,
                        fontSize: 12,
                        textAlign: "center",
                      },
                    }}
                  />
                  <Text size={12} weight={600} color="#2A2459">
                    Firma
                  </Text>
                </Group>
              </Group>

              <Box sx={{ overflowX: "auto" }}>
                <Box
                  component="table"
                  sx={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: 600,
                  }}
                >
                  <Box component="thead" sx={{ backgroundColor: "#2A2459" }}>
                    <tr>
                      <Box
                        component="th"
                        sx={{
                          padding: "10px 16px",
                          textAlign: "left",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: 13,
                          width: "40%",
                        }}
                      >
                        Vekil Firma
                      </Box>
                      {bulletinNumbers.map((bn) => (
                        <Box
                          key={bn}
                          component="th"
                          sx={{
                            padding: "10px 16px",
                            textAlign: "right",
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 13,
                          }}
                        >
                          B.{bn}
                        </Box>
                      ))}
                      <Box
                        component="th"
                        sx={{
                          padding: "10px 16px",
                          textAlign: "right",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        Toplam
                      </Box>
                    </tr>
                  </Box>
                  <Box component="tbody">
                    {(data.agentsPivot?.rows ?? []).map((row, i) => (
                      <Box
                        component="tr"
                        key={row.agent}
                        sx={{
                          backgroundColor: i % 2 === 0 ? "#fff" : "#f5f6fd",
                          "&:hover": { backgroundColor: "#EEEDF7" },
                          borderBottom: "1px solid rgba(42, 36, 89, 0.5)",
                        }}
                      >
                        <Box
                          component="td"
                          sx={{
                            padding: "9px 16px",
                            fontSize: 13,
                            color: "#2A2459",
                          }}
                        >
                          {row.agent}
                        </Box>
                        {bulletinNumbers.map((bn) => (
                          <Box
                            key={bn}
                            component="td"
                            sx={{
                              padding: "9px 16px",
                              fontSize: 13,
                              color: "#2A2459",
                              textAlign: "right",
                            }}
                          >
                            {((row.counts as Record<string, number>)[bn] ?? 0).toLocaleString("tr-TR")}
                          </Box>
                        ))}
                        <Box
                          component="td"
                          sx={{
                            padding: "9px 16px",
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#2A2459",
                            textAlign: "right",
                          }}
                        >
                          {row.total.toLocaleString("tr-TR")}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
            </Paper>

            {/* ── Alt grid: 2'li ── */}
            <SimpleGrid cols={2} spacing={20} mb={20}>
              {/* Bülten İstatistikleri */}
              <MiniTable
                title="Bülten İstatistikleri"
                headers={[
                  "Bülten",
                  "Vekilli",
                  "Vekilsiz",
                  "Logolu",
                  "Ulusal",
                  "Madrid",
                  "Mahkeme",
                  "Toplam",
                ]}
                rows={data.bulletins.map((b) => [
                  `B.${b.bulletin_number}`,
                  b.with_agent,
                  b.no_agent,
                  b.with_logo,
                  b.ulusal,
                  b.madrid,
                  b.mahkeme,
                  b.total,
                ])}
              />

              {/* Nice Sınıf Dağılımı — tüm sınıflar, çift sütun */}
              <NiceClassTwoColTable
                title="Nice Sınıf Dağılımı"
                items={data.niceClasses}
              />

              {/* Ülke Dağılımı */}
              <MiniTable
                title="Ülke Dağılımı"
                headers={["Ülke", "Başvuru Sayısı"]}
                rows={data.countries
                  .slice(0, 20)
                  .map((c) => [c.country, c.count])}
              />

              {/* Gazete İstatistikleri */}
              <MiniTable
                title="Gazete İstatistikleri"
                headers={["Gazete", "Toplam", "Logolu"]}
                rows={data.gazettes.map((g) => [
                  `G.${g.gazette_number}`,
                  g.total,
                  g.with_logo,
                ])}
              />

              {/* Gazete Kayıt Tipi Dağılımı */}
              <MiniTable
                title="Gazete Kayıt Tipi Dağılımı"
                headers={["Kayıt Tipi", "Adet"]}
                rows={data.gazetteEntryTypes.map((e) => [
                  e.entry_type,
                  e.count,
                ])}
              />

              {/* Gazete Trend */}
              <MiniTable
                title="Gazete Tescil Trendi"
                headers={["Gazete", "Ulusal", "Madrid", "Kümülatif"]}
                rows={data.gazetteTrend.map((t) => [
                  `G.${t.gazette_number}`,
                  t.national,
                  t.madrid,
                  t.cumulative,
                ])}
              />
            </SimpleGrid>
          </>
        )}
      </Box>
    </Box>
  );
}
