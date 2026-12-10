import { EMPTY_SEATING_PLAN, parseSeatingPlan, type SeatingPlan } from "@/lib/seating";
import { query } from "./db";

export async function getSeatingPlan(): Promise<SeatingPlan> {
  const result = await query<{ seating_plan: unknown }>(
    "SELECT seating_plan FROM wedding_settings WHERE id = 1",
  );
  if (!result.rowCount) return { ...EMPTY_SEATING_PLAN };
  return parseSeatingPlan(result.rows[0].seating_plan);
}

export async function saveSeatingPlan(plan: SeatingPlan) {
  const current = await getSeatingPlan();
  const looksLikeEmptyDefault =
    plan.tables.length === 0 && plan.nextTableId === 1 && current.tables.length > 0;
  if (looksLikeEmptyDefault) {
    return;
  }
  await query("UPDATE wedding_settings SET seating_plan = $1::jsonb WHERE id = 1", [JSON.stringify(plan)]);
}