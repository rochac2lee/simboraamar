export type Supplier = {
  id: string;
  name: string;
  total: number;
  deposit: number;
  paid: boolean;
  received: boolean;
};

export function createSupplierId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `supplier-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/** All monetary values are integer centavos to avoid rounding drift. */
export function parseMoney(value: string): number | null {
  const text = value
    .trim()
    .replace(/\u00a0/g, " ")
    .replace(/^\s*R\$\s*/i, "")
    .trim();
  if (!text) return 0;
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function remainingBalance(supplier: Pick<Supplier, "total" | "deposit" | "paid">) {
  return supplier.paid ? 0 : Math.max(0, supplier.total - supplier.deposit);
}

export function validateSupplier(
  name: string,
  total: number | null,
  deposit: number | null,
): string | null {
  if (!name.trim()) return "Informe o nome do fornecedor.";
  if (total === null || total <= 0) return "Informe um valor total maior que zero.";
  if (deposit === null || deposit < 0)
    return "Informe uma entrada válida (use 0 se não houver entrada).";
  if (deposit > total) return "A entrada não pode ser maior que o valor total.";
  return null;
}

export const formatMoney = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);

/** Monetary mask: digits enter from the centavos, with Brazilian separators. */
export function maskMoney(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 15);
  return digits ? formatMoney(Number(digits)) : "";
}

export function parseSuppliers(value: unknown): Supplier[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const id = typeof row.id === "string" ? row.id : "";
    const name = typeof row.name === "string" ? row.name.trim().slice(0, 120) : "";
    const total = typeof row.total === "number" ? Math.floor(row.total) : null;
    const deposit = typeof row.deposit === "number" ? Math.floor(row.deposit) : null;
    if (!id || !name || total === null || deposit === null || total <= 0 || deposit < 0 || deposit > total) {
      return [];
    }
    return [
      {
        id,
        name,
        total,
        deposit,
        paid: Boolean(row.paid),
        received: Boolean(row.received),
      },
    ];
  });
}

export function sanitizeSuppliers(list: Supplier[]): Supplier[] {
  return parseSuppliers(list);
}