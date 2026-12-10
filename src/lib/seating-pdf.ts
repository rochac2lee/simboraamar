import type { SeatingGuest, SeatTable } from "@/lib/seating";

const COUPLE_FONT = "AlexBrush";
const COUPLE_FONT_FILE = "AlexBrush-Regular.ttf";
/** Mesma família do site (`--font-couple` / Alex Brush no Google Fonts). */
const COUPLE_FONT_URL =
  "https://raw.githubusercontent.com/google/fonts/main/ofl/alexbrush/AlexBrush-Regular.ttf";

let coupleFontRegistration: Promise<boolean> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary);
}

/** Registra Alex Brush no jsPDF (uma vez por sessão). */
async function ensureCoupleFont(doc: InstanceType<Awaited<ReturnType<typeof import("jspdf")>>["jsPDF"]>) {
  if (!coupleFontRegistration) {
    coupleFontRegistration = fetch(COUPLE_FONT_URL)
      .then((res) => {
        if (!res.ok) return false;
        return res.arrayBuffer().then((buf) => {
          doc.addFileToVFS(COUPLE_FONT_FILE, arrayBufferToBase64(buf));
          doc.addFont(COUPLE_FONT_FILE, COUPLE_FONT, "normal");
          return true;
        });
      })
      .catch(() => false);
  }
  return coupleFontRegistration;
}

export async function exportSeatingPdf(tables: SeatTable[], guests: SeatingGuest[], coupleLabel: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const coupleFontOk = await ensureCoupleFont(doc);
  const name = (id: string | null) => (id ? (guests.find((g) => g.id === id)?.name ?? "") : "");
  const W = 210;
  const green: [number, number, number] = [43, 47, 34];
  const olive: [number, number, number] = [107, 111, 74];

  const header = () => {
    if (coupleFontOk) {
      doc.setFont(COUPLE_FONT, "normal");
      doc.setFontSize(26);
    } else {
      doc.setFont("times", "italic");
      doc.setFontSize(22);
    }
    doc.setTextColor(...green);
    doc.text(coupleLabel, W / 2, 20, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...olive);
    doc.text("Mapa de mesas", W / 2, 27, { align: "center" });
  };
  header();

  const cellW = 90;
  const cellH = 78;
  const startY = 38;
  tables.forEach((t, idx) => {
    const perPage = 6;
    const pos = idx % perPage;
    if (idx > 0 && pos === 0) {
      doc.addPage();
      header();
    }
    const col = pos % 2;
    const row = Math.floor(pos / 2);
    const cx = 15 + col * (cellW + 10) + cellW / 2;
    const cy = startY + row * (cellH + 4) + cellH / 2;
    const s = 30;
    doc.setDrawColor(...olive);
    doc.setFillColor(238, 236, 222);
    doc.roundedRect(cx - s / 2, cy - s / 2, s, s, 3, 3, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...green);
    doc.text(t.name, cx, cy + 1.5, { align: "center", maxWidth: s - 4 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    const label = (id: string | null) => name(id) || "— vago —";
    const [top, right, bottom, left] = t.seats;
    doc.text(label(top ?? null), cx, cy - s / 2 - 4, { align: "center", maxWidth: 80 });
    doc.text(label(bottom ?? null), cx, cy + s / 2 + 7, { align: "center", maxWidth: 80 });
    doc.text(doc.splitTextToSize(label(left ?? null), 26), cx - s / 2 - 2, cy, { align: "right" });
    doc.text(doc.splitTextToSize(label(right ?? null), 26), cx + s / 2 + 2, cy);
  });

  const seatedIds = new Set(
    tables.flatMap((t) => [...t.seats, ...(t.babySeats ?? [])].filter((s): s is string => !!s)),
  );
  const freeGuests = guests.filter((g) => !seatedIds.has(g.id));
  doc.addPage();
  header();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...green);
  doc.text(`Resumo (${seatedIds.size} alocados · ${freeGuests.length} sem mesa)`, 15, 42);
  let y = 50;
  doc.setFontSize(9);
  const line = (txt: string, bold = false) => {
    if (y > 280) {
      doc.addPage();
      header();
      y = 40;
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(txt, 15, y);
    y += 5.5;
  };
  tables.forEach((t) => {
    line(t.name, true);
    t.seats.forEach((s, i) => {
      const baby = t.babySeats?.[i] ?? null;
      const babyNote = baby ? ` (+ bebê: ${name(baby).split(/\s+/)[0] || name(baby)})` : "";
      line(`   Lugar ${i + 1}: ${name(s) || "vago"}${babyNote}`);
    });
    y += 2;
  });
  if (freeGuests.length) {
    line("Convidados sem mesa", true);
    freeGuests.forEach((g) => line(`   ${g.name}`));
  }
  doc.save("mapa-de-mesas.pdf");
}