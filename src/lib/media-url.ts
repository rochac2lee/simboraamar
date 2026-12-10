/** Normalize Vite asset imports, strings, and other values into an img src. */
export function resolveMediaSrc(src: unknown): string {
  if (src == null || src === "") return "";

  if (typeof src === "string") {
    const trimmed = src.trim();
    if (!trimmed || trimmed === "[object Object]") return "";
    return trimmed;
  }

  if (typeof src === "object") {
    const record = src as Record<string, unknown>;
    if (typeof record.default === "string") return record.default;
    if (typeof record.src === "string") return record.src;
  }

  return "";
}
