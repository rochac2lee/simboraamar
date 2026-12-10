import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Search, Trash2, User, UserCheck, UserX, Users } from "lucide-react";
import { useAdminConfirmDelete } from "@/components/admin-confirm-delete";
import { useAdminFeedback } from "@/components/admin-feedback-modal";
import { AdminEditorSurface, AdminEmptyState, AdminStatCard } from "@/components/admin-ui";
import { deleteAdminRsvpResponse } from "@/lib/wedding-api";
import type { AdminRsvpResponse } from "@/lib/wedding-types";

function summarizeResponses(responses: AdminRsvpResponse[]) {
  const confirmed = responses.filter((response) => response.attending);
  const declined = responses.filter((response) => !response.attending);
  const confirmedGuests = confirmed.reduce((sum, response) => sum + 1 + response.companions, 0);

  return {
    total: responses.length,
    confirmed: confirmed.length,
    confirmedGuests,
    declined: declined.length,
  };
}

function formatSubmittedAt(value: string) {
  return new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
}

function statusBadge(response: AdminRsvpResponse) {
  if (!response.attending) {
    return { label: "Não vai", className: "bg-destructive/10 text-destructive" };
  }
  return { label: "Confirmado", className: "bg-emerald-500/15 text-emerald-800" };
}

function peopleCount(response: AdminRsvpResponse) {
  if (!response.attending) return null;
  const total = 1 + response.companions;
  return `${total} pessoa${total === 1 ? "" : "s"}`;
}

function GuestResponseCard({
  response,
  onDelete,
}: {
  response: AdminRsvpResponse;
  onDelete: (response: AdminRsvpResponse) => void;
}) {
  const badge = statusBadge(response);
  const people = peopleCount(response);
  const companions = response.attending ? response.companionNames : [];

  return (
    <article className="relative min-w-0 rounded-lg border border-border/70 p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold uppercase tracking-wide text-foreground">{response.guestName}</h3>
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
              {badge.label}
            </span>
          </div>
          {people ? <p className="mt-2 text-sm font-medium text-foreground">{people}</p> : null}
          {companions.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {companions.map((name) => (
                <li
                  key={name}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/80 bg-secondary/40 px-3 py-1 text-xs font-medium uppercase text-foreground"
                >
                  <User size={12} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{name}</span>
                </li>
              ))}
            </ul>
          ) : response.attending && response.companions === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Sem crianças</p>
          ) : null}
          <p className="mt-3 text-xs text-muted-foreground">{formatSubmittedAt(response.submittedAt)}</p>
        </div>
        <button
          type="button"
          aria-label={`Excluir confirmação de ${response.guestName}`}
          onClick={() => onDelete(response)}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-destructive"
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export function AdminConvidadosPanel({ responses }: { responses: AdminRsvpResponse[] }) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { confirmDelete } = useAdminConfirmDelete();
  const { showSuccess, showError } = useAdminFeedback();
  const summary = useMemo(() => summarizeResponses(responses), [responses]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return responses;
    return responses.filter((response) => {
      const haystack = [response.guestName, ...response.companionNames].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }, [responses, search]);

  function handleDeleteRequest(response: AdminRsvpResponse) {
    confirmDelete({
      title: `Excluir confirmação de ${response.guestName}?`,
      description: "Isso remove também as crianças informadas.",
      confirmLabel: "Excluir",
      onConfirm: () => {
        void handleDelete(response.id);
      },
    });
  }

  async function handleDelete(id: number) {
    try {
      await deleteAdminRsvpResponse(id);
      await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
      showSuccess({ title: "Excluído com sucesso", message: "A confirmação foi removida." });
    } catch (err) {
      showError({
        title: "Não foi possível excluir",
        message: err instanceof Error ? err.message : "Tente novamente em instantes.",
      });
    }
  }

  return (
    <AdminEditorSurface>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard label="Respostas" value={summary.total} icon={<Users size={18} />} />
        <AdminStatCard label="Confirmados" value={summary.confirmed} icon={<Check size={18} />} />
        <AdminStatCard label="Pessoas confirmadas" value={summary.confirmedGuests} icon={<UserCheck size={18} />} />
        <AdminStatCard label="Não vão" value={summary.declined} icon={<UserX size={18} />} className="col-span-2 lg:col-span-1" />
      </div>

      <section className="mt-6 min-w-0 max-w-full overflow-hidden">
        <div className="mb-5">
          <h3 className="text-base font-semibold">Confirmações de presença</h3>
          <p className="mt-1 text-sm text-muted-foreground">Respostas enviadas pelo formulário público.</p>
        </div>
        <label className="relative block min-w-0 max-w-md">
          <span className="sr-only">Buscar por nome</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome"
            className="h-11 w-full rounded-lg border border-admin-input-border bg-admin-input py-2 pl-10 pr-3 text-base outline-none focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>

        {filtered.length === 0 ? (
          <div className="mt-6">
            <AdminEmptyState
              icon={<Users size={20} />}
              title={search.trim() ? "Nenhuma resposta encontrada" : "Nenhuma resposta ainda"}
              description={search.trim() ? "Tente outro nome." : "As confirmações aparecerão aqui quando os convidados enviarem o formulário."}
            />
          </div>
        ) : (
          <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((response) => (
              <GuestResponseCard
                key={response.id}
                response={response}
                onDelete={handleDeleteRequest}
              />
            ))}
          </div>
        )}
      </section>
    </AdminEditorSurface>
  );
}
