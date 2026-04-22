import { useState } from "react";
import {
  Box,
  Text,
  Group,
  Stack,
  Progress,
  Button,
  Textarea,
} from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import type { BiskQueueOut } from "../api/types/similarity.ts";
import { logoUrl, trademarkLogoUrl } from "../api";

function toPercent(score: number): number {
  return Math.round((score > 1 ? score / 100 : score) * 100);
}

function getRiskColor(riskLevel: string): string {
  const r = riskLevel?.toLowerCase();
  if (r === "high" || r?.includes("yüksek")) return "#e03131";
  if (r === "medium" || r?.includes("orta")) return "#f76707";
  return "#37b24d";
}

function getRiskLabel(riskLevel: string): string {
  const r = riskLevel?.toLowerCase();
  if (r === "high" || r?.includes("yüksek")) return "YÜKSEK";
  if (r === "medium" || r?.includes("orta")) return "ORTA";
  return "DÜŞÜK";
}

function getSourceLabel(source: string): string {
  const s = (source ?? "").toLowerCase();
  if (s === "auto" || s === "auto_detected" || s.includes("oto"))
    return "Otomatik Tespit";
  if (s === "expert" || s.includes("uzman")) return "Uzman Onayı";
  if (s === "bisk") return "BISK Onayı";
  return source ?? "-";
}

interface ScoreBarProps {
  label: string;
  value: number;
  color: string;
  labelColor: string;
}

function ScoreBar({ label, value, color, labelColor }: ScoreBarProps) {
  return (
    <Group spacing={6} noWrap sx={{ width: "100%" }}>
      <Text sx={{ fontSize: 10, color: labelColor, width: 56, flexShrink: 0 }}>
        {label}
      </Text>
      <Progress value={value} color={color} size={6} radius="xl" sx={{ flex: 1 }} />
      <Text sx={{ fontSize: 10, color: "#868e96", width: 28, textAlign: "right" }}>
        {value}%
      </Text>
    </Group>
  );
}

function LogoBox({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box
      sx={{
        width: 96,
        height: 96,
        flexShrink: 0,
        border: "1px solid rgba(42, 36, 89, 0.5)",
        borderRadius: 8,
        overflow: "hidden",
        backgroundColor: "#f8f9fc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {!failed && (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      )}
    </Box>
  );
}

export interface BiskCardProps {
  item: BiskQueueOut;
  onApprove: (id: string, note: string) => void;
  onReject: (id: string, note: string) => void;
  isLoading?: boolean;
}

export default function BiskCard({ item, onApprove, onReject, isLoading }: BiskCardProps) {
  const [note, setNote] = useState("");

  const sim       = item.similarity;
  const score     = toPercent(sim.total_score);
  const riskColor = getRiskColor(sim.risk_level);

  return (
    <Box
      sx={{
        border: "1px solid rgba(42, 36, 89, 0.5)",
        borderRadius: 10,
        padding: "14px 20px",
        backgroundColor: "#fff",
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      {/* 1. Bilgiler */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Group spacing={8} mb={8} align="center">
          <Box
            sx={{
              backgroundColor: riskColor,
              color: "#fff",
              fontWeight: 700,
              fontSize: 11,
              borderRadius: 20,
              padding: "3px 10px",
              whiteSpace: "nowrap",
              display: "inline-block",
            }}
          >
            {getRiskLabel(sim.risk_level)} {score}%
          </Box>
          <Text sx={{ fontSize: 12, color: "#868e96" }}>
            {getSourceLabel(item.source)}
          </Text>
        </Group>

        <Group spacing={6} mb={4} noWrap>
          <Text
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: "#2A2459",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {sim.tm_name}
          </Text>
          <IconArrowRight size={14} color="#868e96" style={{ flexShrink: 0 }} />
          <Text
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: "#e03131",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {sim.ba_mark_name}
          </Text>
        </Group>

        {/* Sınıf badge'leri */}
        {((sim.tm_nice_classes?.length ?? 0) > 0 || (sim.ba_nice_classes?.length ?? 0) > 0) && (() => {
          const tmSet = new Set(sim.tm_nice_classes ?? [])
          const baSet = new Set(sim.ba_nice_classes ?? [])
          const all = Array.from(new Set([...tmSet, ...baSet])).sort((a, b) => a - b)
          return (
            <Group spacing={4} mb={4} sx={{ flexWrap: 'wrap' }}>
              {all.map((cls) => {
                const matched = tmSet.has(cls) && baSet.has(cls)
                return (
                  <Box
                    key={cls}
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 4,
                      padding: '2px 7px',
                      backgroundColor: matched ? '#2A2459' : '#fff',
                      color: matched ? '#fff' : '#2A2459',
                      border: '1px solid rgba(42, 36, 89, 0.5)',
                      lineHeight: 1.4,
                    }}
                  >
                    {cls}
                  </Box>
                )
              })}
            </Group>
          )
        })()}

        <Text sx={{ fontSize: 12, fontWeight: 600, color: "#1c1c2e", marginBottom: 2 }}>
          {sim.ba_application_number} - Bülten {sim.ba_bulletin_number} -{" "}
          {sim.ba_applicant_name}
        </Text>
        <Text sx={{ fontSize: 12, color: "#868e96" }}>
          Müşteri: {sim.customer_name}
        </Text>
      </Box>

      {/* 2. Görseller */}
      <Group spacing={16} noWrap align="center" sx={{ flex: 1, justifyContent: "center" }}>
        <LogoBox src={trademarkLogoUrl(sim.tm_id)} alt={sim.tm_name} />
        <LogoBox src={logoUrl(sim.ba_id)} alt={sim.ba_mark_name} />
      </Group>

      {/* 3. Input alanı */}
      <Box sx={{ flex: 1, display: "flex", alignItems: "center" }}>
        <Textarea
          placeholder="Açıklama (isteğe bağlı)"
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          minRows={2}
          maxRows={3}
          autosize
          disabled={isLoading}
          sx={{ width: "100%" }}
          styles={{
            input: {
              fontSize: 12,
              borderColor: "rgba(42, 36, 89, 0.5)",
              "&:focus": { borderColor: "rgba(42, 36, 89, 0.5)" },
            },
          }}
        />
      </Box>

      {/* 4. Skor çubukları + Butonlar */}
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: 16 }}>
        <Stack spacing={4} sx={{ flex: 1 }}>
          <ScoreBar label="Metin"      value={toPercent(sim.text_score)}      color="teal"   labelColor="#37b24d" />
          <ScoreBar label="Fonetik"    value={toPercent(sim.phonetic_score)}   color="indigo" labelColor="#364fc7" />
          <ScoreBar label="Görsel"     value={toPercent(sim.visual_score)}     color="grape"  labelColor="#ae3ec9" />
          <ScoreBar label="Şemantik"   value={toPercent(sim.semantic_score)}   color="orange" labelColor="#e8590c" />
          <ScoreBar label="Nice Sınıf" value={toPercent(sim.nice_class_score)} color="teal"   labelColor="#37b24d" />
        </Stack>

        <Stack spacing={8} sx={{ minWidth: 90, flexShrink: 0 }}>
          <Button
            size="sm"
            fullWidth
            disabled={isLoading}
            onClick={() => onApprove(item.id, note)}
            sx={{
              backgroundColor: "#2A2459",
              "&:hover": { backgroundColor: "#3B3570" },
            }}
          >
            Onayla
          </Button>
          <Button
            size="sm"
            fullWidth
            variant="outline"
            disabled={isLoading}
            onClick={() => onReject(item.id, note)}
            sx={{
              borderColor: "rgba(42, 36, 89, 0.5)",
              color: "#495057",
              "&:hover": { backgroundColor: "#f8f9fa" },
            }}
          >
            Reddet
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
