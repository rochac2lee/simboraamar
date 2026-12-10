import { createFileRoute, redirect } from "@tanstack/react-router";
import { isValidAdminSlug } from "@/lib/admin-sections";

export const Route = createFileRoute("/admin/$section")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: search.tab === "configuracoes"
      ? "configuracoes" as const
      : search.tab === "mapa"
        ? "mapa" as const
        : search.tab === "lista"
          ? "lista" as const
          : undefined,
  }),
  beforeLoad: ({ params }) => {
    if (params.section === "rsvp") {
      throw redirect({ to: "/admin/convidados", search: { tab: "configuracoes" } });
    }
    if (!isValidAdminSlug(params.section)) {
      throw redirect({ to: "/admin" });
    }
  },
  component: () => null,
});
