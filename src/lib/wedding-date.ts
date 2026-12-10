const WEDDING_TIMEZONE_OFFSET = "-03:00";

export function weddingDateFromIso(dateIso: string): string {
  const match = dateIso.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] ?? dateIso.slice(0, 10);
}

export function weddingTimeFromIso(dateIso: string): string {
  const match = dateIso.match(/T(\d{2}:\d{2})/);
  return match?.[1] ?? "16:00";
}

export function buildWeddingDateIso(date: string, time: string): string {
  const [hours, minutes = "00"] = time.split(":");
  const normalizedTime = `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;
  return `${date}T${normalizedTime}:00${WEDDING_TIMEZONE_OFFSET}`;
}

export function formatWeddingDateLabel(dateIso: string): string {
  const datePart = weddingDateFromIso(dateIso);
  const [year, month, day] = datePart.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
