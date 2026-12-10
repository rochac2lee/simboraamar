import { parseSuppliers, sanitizeSuppliers, type Supplier } from "@/lib/suppliers";
import { query } from "./db";

export async function getSuppliers(): Promise<Supplier[]> {
  const result = await query<{ suppliers: unknown }>(
    "SELECT suppliers FROM wedding_settings WHERE id = 1",
  );
  if (!result.rowCount) return [];
  return parseSuppliers(result.rows[0].suppliers);
}

export async function saveSuppliers(suppliers: Supplier[]) {
  const list = sanitizeSuppliers(suppliers);
  if (list.length === 0) {
    const current = await getSuppliers();
    if (current.length > 0) return;
  }
  const result = await query(
    "UPDATE wedding_settings SET suppliers = $1::jsonb WHERE id = 1 RETURNING suppliers",
    [JSON.stringify(list)],
  );
  if (!result.rowCount) {
    throw new Error("Configurações do casamento não encontradas.");
  }
}