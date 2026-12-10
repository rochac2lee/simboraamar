import { createFileRoute } from "@tanstack/react-router";
import { parseSeatingPlan, type SeatingPlan } from "@/lib/seating";
import { requireAdmin } from "@/server/auth";
import { getSeatingPlan, saveSeatingPlan } from "@/server/seating";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/seating")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const seatingPlan = await getSeatingPlan();
        return json({ seatingPlan });
      },
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ seatingPlan?: unknown }>(request);
        const seatingPlan = parseSeatingPlan(body.seatingPlan) satisfies SeatingPlan;
        await saveSeatingPlan(seatingPlan);
        return json({ seatingPlan });
      },
    },
  },
});