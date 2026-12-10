import { createFileRoute } from "@tanstack/react-router";
import { parseSuppliers, type Supplier } from "@/lib/suppliers";
import { requireAdmin } from "@/server/auth";
import { getSuppliers, saveSuppliers } from "@/server/suppliers";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/suppliers")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const suppliers = await getSuppliers();
        return json({ suppliers });
      },
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ suppliers?: unknown }>(request);
        const raw = body.suppliers;
        const suppliers = parseSuppliers(raw) satisfies Supplier[];
        if (Array.isArray(raw) && raw.length > 0 && suppliers.length === 0) {
          return json({ error: "Lista de fornecedores inválida." }, { status: 400 });
        }
        await saveSuppliers(suppliers);
        const saved = await getSuppliers();
        return json({ suppliers: saved });
      },
    },
  },
});