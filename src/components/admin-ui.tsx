import type { ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  ImageIcon,
  MapPin,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";
import { useAdminConfirmDelete } from "@/components/admin-confirm-delete";
import { Button } from "@/components/button";
import { WeddingImage } from "@/components/wedding-image";
import type { PageVisibility, PageVisibilityKey } from "@/lib/page-visibility";
import { PAGE_VISIBILITY_LABELS } from "@/lib/page-visibility";
import type { WeddingContent } from "@/lib/wedding-types";

/* ── Layout primitives ───────────────────────────────────── */

export function AdminSectionIntro({
  title,
  description,
  badge,
  className,
}: {
  title: string;
  description?: string;
  badge?: number | string;
  className?: string;
}) {
  return (
    <AdminSectionHeader
      title={title}
      description={description}
      badge={badge}
      className={className}
    />
  );
}

/** Título e descrição empilhados à esquerda; ações alinhadas ao topo à direita. */
export function AdminSectionHeader({
  title,
  description,
  badge,
  actions,
  status,
  className,
}: {
  title: string;
  description?: string;
  badge?: number | string;
  actions?: ReactNode;
  status?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 ${className ?? ""}`}
    >
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
          {badge != null ? (
            <span className="inline-flex min-w-6 shrink-0 items-center justify-center rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold tabular-nums text-secondary-foreground">
              {badge}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        {status}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center justify-end gap-2 self-start">{actions}</div>
      ) : null}
    </header>
  );
}

export function AdminPanel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 max-w-full space-y-6 ${className ?? ""}`}>
      <AdminSectionIntro title={title} description={description} />
      {children}
    </div>
  );
}

export function AdminEditorSurface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`min-w-0 max-w-full space-y-6 ${className ?? ""}`}>{children}</div>;
}

export function AdminCard({
  title,
  description,
  icon,
  children,
  className,
  tone = "default",
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: "default" | "accent" | "muted";
}) {
  const toneClass =
    tone === "accent"
      ? "border-primary/20 bg-admin-surface"
      : tone === "muted"
        ? "border-border/60 bg-admin-surface"
        : "border-border bg-admin-surface";

  return (
    <section className={`min-w-0 max-w-full overflow-hidden rounded-xl border p-4 shadow-sm sm:p-6 ${toneClass} ${className ?? ""}`}>
      {(title || description) ? (
        <header className="mb-5 flex items-start gap-3">
          {icon ? (
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-primary">{icon}</span>
          ) : null}
          <div className="min-w-0">
            {title ? <h3 className="text-base font-semibold">{title}</h3> : null}
            {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
          </div>
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function AdminEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-input bg-admin-surface px-5 py-10 text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-secondary text-primary">
        {icon ?? <Sparkles size={22} aria-hidden="true" />}
      </div>
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/25 bg-background px-5 text-sm font-semibold text-primary transition hover:bg-secondary"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function AdminSaveBar({
  dirty,
  saving,
  onSave,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
}) {
  if (!dirty && !saving) return null;

  return (
    <div
      className="animate-sheet-in fixed inset-x-0 z-30 border-t border-primary/20 bg-admin-surface shadow-[0_-4px_24px_oklch(0.2_0.02_80/8%)] bottom-[calc(4.25rem+env(safe-area-inset-bottom))] md:static md:inset-auto md:mt-4 md:rounded-xl md:border md:shadow-sm md:bottom-auto"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-4 md:px-5 lg:pb-[max(1rem,env(safe-area-inset-bottom))]">
        {saving ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            <span className="text-muted-foreground">Salvando alterações...</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle size={16} className="text-primary" aria-hidden="true" />
            <span className="font-medium text-foreground">Alterações não salvas</span>
          </div>
        )}
        <Button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="min-h-11 w-full rounded-full px-6 sm:w-auto"
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </div>
  );
}

export function AdminStatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        published
          ? "bg-primary/15 text-primary"
          : "bg-muted text-muted-foreground"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${published ? "bg-primary" : "bg-muted-foreground"}`} />
      {published ? "Site publicado" : "Rascunho"}
    </span>
  );
}

/* ── Dashboard ───────────────────────────────────────────── */

export function AdminStatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 rounded-xl border border-border bg-admin-surface p-3 shadow-sm sm:p-5 ${className ?? ""}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-primary sm:h-9 sm:w-9">{icon}</span>
      </div>
      <strong className="mt-2 block text-2xl font-semibold tracking-tight sm:mt-3 sm:text-3xl">{value}</strong>
      {hint ? <p className="mt-1 text-[11px] leading-snug text-muted-foreground sm:mt-1.5 sm:text-xs">{hint}</p> : null}
    </div>
  );
}

export function AdminHeroPreview({
  couple,
  dateLabel,
  welcome,
  heroUrl,
  heroObjectPosition,
}: {
  couple: string;
  dateLabel: string;
  welcome: string;
  heroUrl: string;
  heroObjectPosition?: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border shadow-sm">
      <div className="relative aspect-[16/10] min-h-48">
        <WeddingImage
          src={heroUrl}
          alt=""
          objectPosition={heroObjectPosition}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative flex h-full flex-col items-center justify-end px-5 pb-8 text-center text-on-image">
          <p className="text-[10px] uppercase tracking-widest">Vamos nos casar</p>
          <p className="mt-3 font-couple text-3xl sm:text-4xl">{couple || "Nomes do casal"}</p>
          <p className="mt-3 text-[10px] uppercase tracking-wide">{dateLabel || "Data do casamento"}</p>
        </div>
      </div>
      {welcome ? (
        <p className="border-t border-border bg-admin-surface px-5 py-4 text-center text-sm leading-relaxed text-muted-foreground">
          {welcome}
        </p>
      ) : null}
    </div>
  );
}

type Shortcut = { label: string; reason: string; section: string; tab?: string };

export function computeIncompleteSections(content: WeddingContent, draft: {
  couple: string;
  welcome: string;
  ceremonyName: string;
  receptionName: string;
  dressCode: string;
  rsvpMaxCompanions: number;
}): Shortcut[] {
  const items: Shortcut[] = [];
  if (!draft.couple.trim()) items.push({ label: "Identidade e capa", reason: "Adicione os nomes do casal", section: "Identidade e capa" });
  if (!draft.welcome.trim()) items.push({ label: "Identidade e capa", reason: "Escreva a mensagem de boas-vindas", section: "Identidade e capa" });
  if (!content.settings.heroImageUrl) items.push({ label: "Identidade e capa", reason: "Envie a foto de capa", section: "Identidade e capa" });
  if (!draft.ceremonyName.trim() || !draft.receptionName.trim()) items.push({ label: "Evento", reason: "Complete os locais da cerimônia e recepção", section: "Evento" });
  if (content.schedule.length === 0) items.push({ label: "Evento", reason: "Monte o cronograma do dia", section: "Evento" });
  if (content.storyChapters.length === 0) items.push({ label: "História e galeria", reason: "Adicione capítulos da história", section: "História e galeria" });
  if (content.galleryImages.filter((i) => i.url).length === 0) items.push({ label: "História e galeria", reason: "Envie fotos para a galeria", section: "História e galeria" });
  if (content.people.length === 0) items.push({ label: "Pessoas", reason: "Cadastre padrinhos e família", section: "Pessoas" });
  if (!draft.dressCode.trim()) items.push({ label: "Traje", reason: "Defina o estilo de traje", section: "Traje" });
  if (draft.rsvpMaxCompanions < 0) items.push({ label: "Convidados", reason: "Configure o formulário de confirmação", section: "Convidados", tab: "configuracoes" });
  if (content.faq.length === 0) items.push({ label: "Mural e FAQ", reason: "Adicione perguntas frequentes", section: "Mural e FAQ" });
  return items;
}

export function AdminShortcuts({
  items,
  onNavigate,
}: {
  items: Shortcut[];
  onNavigate: (section: string, tab?: string) => void;
}) {
  if (items.length === 0) {
    return (
      <AdminCard title="Conteúdo" description="Tudo pronto para os convidados." icon={<CheckCircle2 size={18} />}>
        <p className="text-sm text-muted-foreground">Nenhuma pendência crítica encontrada. Revise o site antes de publicar.</p>
      </AdminCard>
    );
  }

  const unique = items.slice(0, 6);
  return (
    <AdminCard title="Próximos passos" description="Complete estas seções para deixar o site impecável." icon={<Sparkles size={18} />}>
      <ul className="space-y-2">
        {unique.map((item) => (
          <li key={`${item.section}-${item.reason}`}>
            <button
              type="button"
              onClick={() => onNavigate(item.section, item.tab)}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-admin-surface px-4 py-3 text-left transition hover:border-primary/30 hover:bg-secondary/40"
            >
              <Circle size={14} className="shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.reason}</p>
              </div>
              <ArrowRight size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}

export function AdminMessageCard({
  author,
  text,
  onApprove,
  onReject,
}: {
  author: string;
  text: string;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <article className="rounded-lg border border-border bg-admin-surface p-4">
      <p className="text-sm leading-relaxed">{text}</p>
      <footer className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
        <p className="text-xs text-muted-foreground">— {author}</p>
        <div className="flex gap-2">
          <button type="button" onClick={onApprove} className="min-h-9 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
            Aprovar
          </button>
          <button type="button" onClick={onReject} className="min-h-9 rounded-full border border-border px-4 text-xs font-semibold text-destructive">
            Rejeitar
          </button>
        </div>
      </footer>
    </article>
  );
}

/* ── Tabs ───────────────────────────────────────────────────── */

export function AdminTabs({
  tabs,
  value,
  onChange,
  ariaLabel = "Seções",
}: {
  tabs: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      className="flex gap-1 overflow-x-auto border-b border-border [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => {
        const selected = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition sm:px-4 ${
              selected
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function AdminTabPanel({
  children,
  hidden,
}: {
  children: ReactNode;
  hidden?: boolean;
}) {
  if (hidden) return null;
  return (
    <div role="tabpanel" className="min-w-0 max-w-full pt-6">
      {children}
    </div>
  );
}

/* ── Venue & schedule ─────────────────────────────────────── */

export function AdminVenueCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <AdminCard title={title} icon={icon} className="h-full">
      {children}
    </AdminCard>
  );
}

export function AdminScheduleTimeline({ children }: { children: ReactNode }) {
  return <ol className="relative space-y-0 border-l-2 border-primary/20 pl-6 sm:pl-8">{children}</ol>;
}

export function AdminScheduleItem({
  time,
  title,
  description,
  index,
  total,
  actions,
}: {
  time: string;
  title: string;
  description: string;
  index: number;
  total: number;
  actions: ReactNode;
}) {
  return (
    <li className="relative pb-6 last:pb-0">
      <span className="absolute -left-[1.65rem] top-1 grid h-5 w-5 place-items-center rounded-full border-2 border-primary bg-background sm:-left-[1.85rem]">
        <span className="h-2 w-2 rounded-full bg-primary" />
      </span>
      <div className="rounded-xl border border-border bg-admin-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Horário {index + 1} de {total}
          </span>
          <div className="flex flex-wrap gap-1.5">{actions}</div>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{time || "—"}</p>
          <p className="font-medium text-foreground">{title || "Sem título"}</p>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
    </li>
  );
}

/* ── Story timeline ────────────────────────────────────────── */

export function AdminStoryChapter({
  year,
  title,
  description,
  index,
  actions,
}: {
  year: string;
  title: string;
  description: string;
  index: number;
  actions: ReactNode;
}) {
  return (
    <li className="relative flex gap-4 pb-8 last:pb-0">
      <div className="flex w-16 shrink-0 flex-col items-center">
        <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-primary/30 bg-secondary text-sm font-bold text-primary">
          {year || "—"}
        </span>
        {index > 0 ? <span className="mt-2 w-0.5 flex-1 bg-primary/15" /> : null}
      </div>
      <div className="min-w-0 flex-1 rounded-xl border border-border bg-admin-surface p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Capítulo {index + 1}</span>
          <div className="flex flex-wrap gap-1.5">{actions}</div>
        </div>
        <div className="space-y-1">
          <p className="font-medium text-foreground">{title || "Sem título"}</p>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
    </li>
  );
}

/* ── Person card ───────────────────────────────────────────── */

export function AdminPersonCard({
  name,
  role,
  description,
  photoUrl,
  photoObjectPosition,
  actions,
}: {
  name: string;
  role: string;
  description: string;
  photoUrl: string | null;
  photoObjectPosition: string | null;
  actions: ReactNode;
}) {
  return (
    <article className="rounded-xl border border-border bg-admin-surface p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Users size={16} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate text-sm font-semibold">{name || "Nova pessoa"}</span>
          {role ? <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-primary">{role}</span> : null}
        </div>
        <div className="flex flex-wrap gap-1.5">{actions}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
        <div className="aspect-[3/4] overflow-hidden rounded-lg border border-border bg-secondary/40">
          {photoUrl ? (
            <WeddingImage src={photoUrl} alt="" objectPosition={photoObjectPosition} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">Sem foto</div>
          )}
        </div>
        <div className="min-w-0 space-y-1">
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : <p className="text-sm text-muted-foreground">Sem descrição</p>}
        </div>
      </div>
    </article>
  );
}

/* ── Travel card ───────────────────────────────────────────── */

const travelCategoryIcons: Record<string, ReactNode> = {
  hospedagem: <MapPin size={16} />,
  beleza: <Sparkles size={16} />,
  transporte: <Globe size={16} />,
};

export function AdminTravelCard({
  category,
  name,
  location,
  note,
  linkUrl,
  actions,
  onCategoryChange,
  onNameChange,
  onLocationChange,
  onNoteChange,
  onLinkChange,
}: {
  category: string;
  name: string;
  location: string;
  note: string;
  linkUrl: string;
  actions: ReactNode;
  onCategoryChange: (v: string) => void;
  onNameChange: (v: string) => void;
  onLocationChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onLinkChange: (v: string) => void;
}) {
  const catKey = category.toLowerCase();
  const icon = travelCategoryIcons[catKey] ?? <MapPin size={16} />;

  return (
    <article className="rounded-xl border border-border bg-admin-surface p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-primary">{icon}</span>
          <span className="text-sm font-semibold">{name || "Nova sugestão"}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">{actions}</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Categoria</span>
          <input
            type="text"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            placeholder="Hospedagem"
            className="h-11 w-full rounded-lg border border-admin-input-border bg-admin-input px-3 text-base outline-none placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Nome</span>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-admin-input-border bg-admin-input px-3 text-base outline-none placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Local</span>
          <input
            type="text"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-admin-input-border bg-admin-input px-3 text-base outline-none placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Link (opcional)</span>
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => onLinkChange(e.target.value)}
            placeholder="https://"
            className="h-11 w-full rounded-lg border border-admin-input-border bg-admin-input px-3 text-base outline-none placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Observação</span>
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            className="min-h-20 w-full rounded-lg border border-admin-input-border bg-admin-input p-3 text-base outline-none placeholder:text-muted-foreground/65 focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
          />
        </label>
      </div>
    </article>
  );
}

/* ── RSVP ──────────────────────────────────────────────────── */

export function AdminCompanionStepper({
  value,
  onChange,
  min = 0,
  max = 10,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-label="Diminuir"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="grid h-11 w-11 place-items-center rounded-lg border border-input bg-background text-lg font-semibold disabled:opacity-40"
      >
        −
      </button>
      <div className="min-w-[4rem] text-center">
        <strong className="text-2xl font-semibold">{value}</strong>
        <p className="text-xs text-muted-foreground">{value === 1 ? "criança" : "crianças"}</p>
      </div>
      <button
        type="button"
        aria-label="Aumentar"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="grid h-11 w-11 place-items-center rounded-lg border border-input bg-background text-lg font-semibold disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

export function AdminMenuChip({
  value,
  onChange,
  onRemove,
  index,
}: {
  value: string;
  onChange: (v: string) => void;
  onRemove: () => void;
  index: number;
}) {
  const { confirmDelete } = useAdminConfirmDelete();

  return (
    <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-primary/25 bg-secondary/50 py-1.5 pl-4 pr-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Opção ${index + 1}`}
        className="min-w-[5rem] max-w-[10rem] bg-transparent text-base font-medium outline-none"
      />
      <button
        type="button"
        aria-label="Remover opção"
        onClick={() =>
          confirmDelete({
            title: "Remover opção?",
            description: "Tem certeza que deseja remover esta opção de menu da confirmação de presença? Salve a seção para aplicar a alteração no site.",
            onConfirm: onRemove,
          })
        }
        className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition hover:bg-background hover:text-destructive"
      >
        ×
      </button>
    </div>
  );
}

/* ── FAQ ───────────────────────────────────────────────────── */

export function AdminFaqCard({
  question,
  answer,
  index,
  actions,
}: {
  question: string;
  answer: string;
  index: number;
  actions: ReactNode;
}) {
  return (
    <article className="rounded-xl border border-border bg-admin-surface shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary">Pergunta {index + 1}</span>
        <div className="flex flex-wrap gap-1.5">{actions}</div>
      </div>
      <div className="space-y-2 p-4">
        <p className="font-medium text-foreground">{question || "Sem pergunta"}</p>
        <p className="text-sm text-muted-foreground">{answer || "Sem resposta"}</p>
      </div>
    </article>
  );
}

export function AdminDressTipCard({
  text,
  index,
  actions,
}: {
  text: string;
  index: number;
  actions: ReactNode;
}) {
  return (
    <article className="flex gap-3 rounded-xl border border-border bg-admin-surface p-4 shadow-sm">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-primary">{index + 1}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-foreground">{text || "Sem texto"}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-1.5 self-start">{actions}</div>
    </article>
  );
}

export function AdminMediaItemCard({
  label,
  imageUrl,
  objectPosition,
  caption,
  actions,
}: {
  label: string;
  imageUrl: string | null;
  objectPosition: string | null;
  caption?: string;
  actions: ReactNode;
}) {
  return (
    <article className="rounded-xl border border-border bg-admin-surface p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{label}</p>
          {caption ? <p className="mt-1 text-xs text-muted-foreground">{caption}</p> : null}
        </div>
        <div className="flex shrink-0 flex-wrap gap-1.5">{actions}</div>
      </div>
      <div className="aspect-[4/3] overflow-hidden rounded-lg border border-border bg-secondary/40">
        {imageUrl ? (
          <WeddingImage src={imageUrl} alt="" objectPosition={objectPosition} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">Sem imagem</div>
        )}
      </div>
    </article>
  );
}

/* ── Page visibility ───────────────────────────────────────── */

function AdminPageToggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={`relative h-11 w-[3.25rem] shrink-0 rounded-full transition-colors ${enabled ? "bg-primary" : "bg-muted"}`}
    >
      <span
        className={`absolute top-1 left-1 h-9 w-9 rounded-full bg-background shadow transition-transform ${
          enabled ? "translate-x-7" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function AdminPageVisibilityPanel({
  value,
  onChange,
}: {
  value: PageVisibility;
  onChange: (next: PageVisibility) => void;
}) {
  const keys = Object.keys(PAGE_VISIBILITY_LABELS).filter((key) => key !== "casamento") as PageVisibilityKey[];

  return (
    <AdminCard title="Páginas do site" description="Ative ou desative páginas públicas. A home permanece sempre visível.">
      <ul className="divide-y divide-border/70">
        {keys.map((key) => (
          <li key={key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-medium text-foreground">{PAGE_VISIBILITY_LABELS[key]}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {value[key] ? "Visível no menu e acessível pelo link direto" : "Oculta do menu; link direto volta para a home"}
              </p>
            </div>
            <AdminPageToggle
              label={PAGE_VISIBILITY_LABELS[key]}
              enabled={value[key]}
              onChange={(enabled) => onChange({ ...value, [key]: enabled })}
            />
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}

/* ── Publish settings ──────────────────────────────────────── */

export function AdminPublishPanel({
  published,
  onChange,
}: {
  published: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <AdminCard>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <AdminStatusBadge published={published} />
          <h3 className="mt-3 text-lg font-semibold">
            {published ? "Convidados podem ver o site" : "Site oculto para visitantes"}
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {published
              ? "O site está acessível publicamente. Desative para revisar alterações em privado."
              : "Apenas administradores veem o conteúdo. Ative quando estiver pronto para compartilhar."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={published}
          onClick={() => onChange(!published)}
          className={`relative h-12 w-[3.25rem] shrink-0 rounded-full transition-colors ${
            published ? "bg-primary" : "bg-muted"
          }`}
        >
          <span
            className={`absolute top-1.5 left-1.5 h-9 w-9 rounded-full bg-background shadow transition-transform ${
              published ? "translate-x-7" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    </AdminCard>
  );
}

export const adminSectionIcons = {
  ceremony: <MapPin size={18} aria-hidden="true" />,
  reception: <Sparkles size={18} aria-hidden="true" />,
  gallery: <ImageIcon size={18} aria-hidden="true" />,
  messages: <MessageSquare size={18} aria-hidden="true" />,
};
