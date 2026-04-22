import jsPDF from "jspdf";
import type { FinalReportOut, FinalReportTrademark, FinalReportSimilarMark } from "../api/types/similarity.ts";
import { logoUrl, trademarkLogoUrl } from "../api";

/* ================================================================== */
/*  Helpers                                                           */
/* ================================================================== */

async function loadAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function tryLoadImage(url: string): Promise<string | null> {
  try {
    return await loadAsBase64(url);
  } catch {
    return null;
  }
}

async function loadAsArrayBuffer(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  return res.arrayBuffer();
}

async function registerFigtree(doc: jsPDF) {
  const buf = await loadAsArrayBuffer("/Figtree-Regular.ttf");
  const binary = Array.from(new Uint8Array(buf))
    .map((b) => String.fromCharCode(b))
    .join("");
  doc.addFileToVFS("Figtree-Regular.ttf", btoa(binary));
  doc.addFont("Figtree-Regular.ttf", "Figtree", "normal");
}

// jsPDF 4.x TTF bold registration üretim ortamında çalışmadığı için
// metni iki kez ince ofsetle çizerek pseudo-bold oluşturuyoruz.
function pseudoBoldText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
) {
  doc.text(text, x, y);
  doc.text(text, x + 0.28, y);
}

function truncate(text: string, max: number): string {
  if (!text || text.length <= max) return text || "—";
  return text.substring(0, max - 2) + "..";
}

function addImgSafe(
  doc: jsPDF,
  img: string | null,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!img) return;
  // jsPDF 4.x: ikinci argüman sayı ise format belirtilmemiş sayılır (auto-detect)
  try {
    doc.addImage(img, x, y, w, h);
  } catch {
    try { doc.addImage(img, "JPEG", x, y, w, h); } catch { /* skip */ }
  }
}

/* ================================================================== */
/*  Layout constants                                                  */
/* ================================================================== */

const MARGIN      = 15;
const HEADER_ZONE = 24;
const FOOTER_ZONE = 24;
const CONTENT_W   = 180;  // 210 - 2×15
const LOGO_W      = 38;
const INFO_PX     = 4;
const INFO_PY     = 3;
const LH          = 4.3;
const BD: [number, number, number] = [185, 185, 185];

/* ================================================================== */
/*  Header & Footer                                                   */
/* ================================================================== */

const FOOTER_LINES = [
  "Adres: Spine Tower, Saat Sokak, No:5, Kat:13",
  "Maslak-Sarıyer 34485 İstanbul/Türkiye",
  "Tel: 0212 329 00 00",
  "www.destekpatent.com",
];

function drawHeader(doc: jsPDF, logo: string) {
  const pw = doc.internal.pageSize.getWidth();
  doc.addImage(logo, "PNG", 15, 10, 42, 12);
  doc.setDrawColor(42, 36, 89);
  doc.setLineWidth(0.3);
  doc.line(15, 25, pw - 15, 25);
}

function drawFooter(doc: jsPDF) {
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const fy = ph - FOOTER_ZONE;
  doc.setDrawColor(42, 36, 89);
  doc.setLineWidth(0.3);
  doc.line(15, fy, pw - 15, fy);
  doc.setFont("Figtree", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  FOOTER_LINES.forEach((l, i) => {
    doc.text(l, pw - 15, fy + 4 + i * 3.2, { align: "right" });
  });
}

/* ================================================================== */
/*  Cover page                                                        */
/* ================================================================== */

function drawCoverPage(doc: jsPDF, data: FinalReportOut) {
  const pw = doc.internal.pageSize.getWidth();
  const m = 20;
  const cw = pw - m * 2;

  let y = 32;
  doc.setFont("Figtree", "normal");
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);
  doc.text(data.customer_name.toUpperCase(), m, y);
  if (data.customer_address) {
    doc.setFontSize(8);
    doc.setTextColor(30, 30, 30);
    doc.text(data.customer_address, m, y + 5);
    y += 5;
  }

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`KRİTİK TARİH: ${data.critical_date}`, pw - m, 32, { align: "right" });

  y = 62;
  doc.setFontSize(12);
  doc.setTextColor(30, 30, 30);
  doc.text("MARKA İZLEME HİZMETİ", pw / 2, y, { align: "center" });
  doc.text("-RAPOR-", pw / 2, y + 6, { align: "center" });

  y = 80;
  doc.setFontSize(10);
  doc.text(`Tarih: ${data.report_date}`, m, y);

  y += 12;
  const sayin = data.contact_name ? `Sayın ${data.contact_name}` : "Sayın Yetkili,";
  doc.text(sayin, m, y);

  y += 12;
  doc.setFontSize(9);
  doc.setTextColor(50, 50, 50);
  const p1 = `Aşağıda bilgileri yer alan marka/markalarınızın "Marka İzleme Hizmeti" kapsamında ${data.bulletin_number} sayılı Resmi Marka Bülten takip ve benzerlik araştırması yapılmış ve değerlendirmelerinize sunulmuştur.`;
  const p1L = doc.splitTextToSize(p1, cw) as string[];
  p1L.forEach((l) => { doc.text(l, m, y); y += 4.5; });

  y += 12;
  const p2 =
    "Raporda bildirilen marka tescil başvurularına itiraz etme hakkınız bulunmaktadır. Raporda yer alan markalara itiraz etmek istiyorsanız, itiraz etmek istediğiniz markaları tarafımıza ileterek; teklif sürecinizi başlatabilirsiniz veya akabinde sizlerle iletişime geçip itiraz talebinize yönelik fiyat teklifimizi ileteceğiz.";
  const p2L = doc.splitTextToSize(p2, cw) as string[];
  p2L.forEach((l) => { doc.text(l, m, y); y += 4.5; });

  y += 8;
  doc.setTextColor(30, 30, 30);
  doc.text("Saygılarımızla,", m, y);

  y += 10;
  doc.setFontSize(10);
  doc.text("Dilara KARA", m, y);
  doc.text("Bayram OKLAN", pw - m, y, { align: "right" });
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("Dijital Müşteri Danışmanı", m, y);
  doc.text("Özel Müşteri Danışmanı", pw - m, y, { align: "right" });

  y += 14;
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  doc.text(`İTİRAZ İÇİN SON TARİH: ${data.opposition_deadline}`, pw / 2, y, { align: "center" });

  y += 5;
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.2);
  doc.line(m, y, pw - m, y);

  y += 6;
  doc.setFontSize(9);
  doc.text("Ek : Marka İzleme Raporu", m, y);

  y += 8;
  doc.setFontSize(7.5);
  doc.setTextColor(220, 50, 50);
  doc.text("●", m + 6, y);
  doc.setTextColor(80, 80, 80);
  const on =
    "ÖNEMLİ: Belirtilen sürede itiraz edilmediği takdirde ilgili marka/markalar tescil edilecektir. Tescil edilen markanın iptali ancak mahkeme kararıyla mümkündür.";
  const onL = doc.splitTextToSize(on, cw - 12) as string[];
  onL.forEach((l, i) => { doc.text(l, m + 10, y + i * 3.5); });
}

/* ================================================================== */
/*  Tablo düzeni — yeni kart yapısı                                  */
/* ================================================================== */

function drawSectionHeader(doc: jsPDF, x: number, y: number, idx: number): number {
  const h = 7;
  doc.setFillColor(220, 220, 220);
  doc.rect(x, y, CONTENT_W, h, "F");
  doc.setFont("Figtree", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(40, 40, 40);
  doc.text(`${idx}. İzlenen Markanız`, x + 3, y + 5);
  return h;
}

function drawInfoRow(
  doc: jsPDF,
  x: number,
  y: number,
  lines: Array<[string, string]>,
  logo: string | null,
  minH = 28,
  bold = false,
): number {
  const fontSize = bold ? 9.5 : 7.5;
  const lineH = bold ? LH + 0.8 : LH;
  const textH = lines.length * lineH + INFO_PY * 2;
  const rowH = Math.max(textH, minH);

  doc.setDrawColor(...BD);
  doc.setLineWidth(0.25);
  doc.rect(x, y, CONTENT_W, rowH, "S");
  doc.line(x + LOGO_W, y, x + LOGO_W, y + rowH);

  // Logo
  const sz = Math.min(LOGO_W - 6, rowH - 4);
  addImgSafe(doc, logo, x + (LOGO_W - sz) / 2, y + (rowH - sz) / 2, sz, sz);

  // Bilgi satırları
  doc.setFont("Figtree", "normal");
  let ty = y + INFO_PY + lineH;
  for (const [label, value] of lines) {
    doc.setFontSize(fontSize);
    doc.setTextColor(100, 100, 100);
    if (bold) {
      pseudoBoldText(doc, label, x + LOGO_W + INFO_PX, ty);
    } else {
      doc.text(label, x + LOGO_W + INFO_PX, ty);
    }
    const lw = doc.getTextWidth(label);
    doc.setTextColor(20, 20, 20);
    if (bold) {
      pseudoBoldText(doc, value, x + LOGO_W + INFO_PX + lw, ty);
    } else {
      doc.text(value, x + LOGO_W + INFO_PX + lw, ty);
    }
    ty += lineH;
  }

  return rowH;
}

function drawSimilarHeader(doc: jsPDF, x: number, y: number, idx: number): number {
  const h = 6;
  doc.setFont("Figtree", "normal");
  doc.setFontSize(10);
  doc.setTextColor(200, 30, 30);
  pseudoBoldText(doc, `${idx}.Benzer Marka`, x, y + h - 1);
  return h;
}

function drawNoMatchRow(doc: jsPDF, x: number, y: number): number {
  const h = 8;
  doc.setDrawColor(...BD);
  doc.setLineWidth(0.25);
  doc.rect(x, y, CONTENT_W, h, "S");
  doc.setFont("Figtree", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(50, 50, 50);
  doc.text(
    "İZLENEN BÜLTENDE BENZER MARKAYA RASTLANMAMIŞTIR.",
    x + CONTENT_W / 2,
    y + h / 2 + 1.2,
    { align: "center" },
  );
  return h;
}

/* ------------------------------------------------------------------ */
/*  Yükseklik tahmini — sayfa kırma kararı için                       */
/* ------------------------------------------------------------------ */

function estimateSectionH(smCount: number): number {
  const portfolioH = Math.max(7 * LH + INFO_PY * 2, 28);
  const sectionHeaderH = 7;
  if (smCount === 0) return sectionHeaderH + portfolioH + 8;
  return sectionHeaderH + portfolioH + smCount * (6 + Math.max(5 * LH + INFO_PY * 2, 24));
}

/* ================================================================== */
/*  Public API                                                        */
/* ================================================================== */

export interface ReportOptions {
  reportData: FinalReportOut;
}

export async function generateReport(opts: ReportOptions) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();

  await registerFigtree(doc);
  doc.setFont("Figtree", "normal");

  const logoBase64 = await loadAsBase64("/destekpatent.png");

  // ── Kapak sayfası ──
  drawHeader(doc, logoBase64);
  drawCoverPage(doc, opts.reportData);
  drawFooter(doc);

  // ── Logoları önceden yükle ──
  const imageCache = new Map<string, string | null>();
  for (const mt of opts.reportData.monitored_trademarks) {
    const tmId = mt.trademark.id;
    if (!imageCache.has(tmId))
      imageCache.set(tmId, await tryLoadImage(trademarkLogoUrl(tmId)));
    for (const sm of mt.similar_marks) {
      const baId = sm.bulletin_application.id;
      if (!imageCache.has(baId))
        imageCache.set(baId, await tryLoadImage(logoUrl(baId)));
    }
  }

  const contentTop    = HEADER_ZONE + 4;
  const contentBottom = ph - FOOTER_ZONE - 4;

  // ── İlk rapor sayfası ──
  doc.addPage();
  drawHeader(doc, logoBase64);
  drawFooter(doc);
  doc.setFontSize(12);
  doc.setTextColor(30, 30, 30);
  doc.text("MARKA İZLEME RAPORU", pw / 2, contentTop + 5, { align: "center" });
  doc.setFont("Figtree", "normal");
  let y = contentTop + 14;

  const newPage = () => {
    doc.addPage();
    drawHeader(doc, logoBase64);
    drawFooter(doc);
    y = contentTop;
  };

  for (let i = 0; i < opts.reportData.monitored_trademarks.length; i++) {
    const mt = opts.reportData.monitored_trademarks[i];
    const tm: FinalReportTrademark = mt.trademark;
    const smList: FinalReportSimilarMark[] = mt.similar_marks;

    // Minimum yer: bölüm başlığı + portföy satırı + ilk alt bölüm
    const minNeeded = Math.min(estimateSectionH(smList.length), 55);
    if (y + minNeeded > contentBottom) newPage();

    // ── Bölüm başlığı ──
    y += drawSectionHeader(doc, MARGIN, y, i + 1);

    // ── Portföy markası satırı ──
    const portfolioLines: Array<[string, string]> = [
      ["Marka: ",                  truncate(tm.name, 32)],
      ["Başvuru No: ",             tm.application_number || "—"],
      ["Hizmet Bitiş Tarihi: ",   tm.subscription_end_date ?? "—"],
      ["İzlenen Sınıflar: ",      tm.nice_classes.join(",")],
      ["Tescil Sınıflar: ",       (tm.registration_nice_classes ?? []).join(",") || ""],
      ["Başvuru Tarihi: ",        tm.application_date ?? "—"],
      ["İzlenen Bülten No: ",     String(opts.reportData.bulletin_number)],
    ];
    y += drawInfoRow(doc, MARGIN, y, portfolioLines, imageCache.get(tm.id) ?? null, 32);

    // ── Benzer markalar ──
    if (smList.length === 0) {
      if (y + 8 > contentBottom) newPage();
      y += drawNoMatchRow(doc, MARGIN, y);
    } else {
      for (let si = 0; si < smList.length; si++) {
        const sm = smList[si];
        const ba = sm.bulletin_application;
        const smRowH = Math.max(5 * LH + INFO_PY * 2, 24);

        if (y + 6 + smRowH > contentBottom) newPage();

        y += drawSimilarHeader(doc, MARGIN, y, si + 1);

        const smLines: Array<[string, string]> = [
          ["Marka: ",           truncate(ba.mark_name, 32)],
          ["Başvuru Sahibi: ",  truncate(ba.applicant_name, 28)],
          ["Sınıflar: ",        ba.nice_classes.join(",") + " /"],
          ["Başvuru No: ",      ba.application_number || "—"],
          ["Başvuru Tarihi: ",  ba.application_date || "—"],
        ];
        y += drawInfoRow(doc, MARGIN, y, smLines, imageCache.get(ba.id) ?? null, 24, true);
      }
    }

    y += 5; // bölümler arası boşluk
  }

  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `marka-izleme-raporu-${opts.reportData.bulletin_number}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
