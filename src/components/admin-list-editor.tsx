import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useAdminConfirmDelete } from "@/components/admin-confirm-delete";
import type { ReactNode } from "react";

export const adminInputClass =
  "h-11 w-full min-w-0 rounded-lg border border-admin-input-border bg-admin-input px-3 text-base text-foreground placeholder:text-muted-foreground/65 outline-none transition focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]";
export const adminTextareaClass =
  "min-h-24 w-full min-w-0 rounded-lg border border-admin-input-border bg-admin-input p-3 text-base text-foreground placeholder:text-muted-foreground/65 outline-none transition focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]";

export function AdminField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  className,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
  hint?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={adminInputClass}
      />
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </label>
  );
}

export function AdminTextarea({
  label,
  value,
  onChange,
  placeholder,
  className,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  hint?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={adminTextareaClass}
      />
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </label>
  );
}

export function AdminListSection({
  title,
  description,
  addLabel,
  onAdd,
  children,
  className,
}: {
  title: string;
  description?: string;
  addLabel: string;
  onAdd: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 max-w-full overflow-hidden ${className ?? "mt-8"}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold">{title}</h3>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Plus size={16} aria-hidden="true" />
          {addLabel}
        </button>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function AdminListCard({
  children,
  actions,
  compact,
}: {
  children: ReactNode;
  actions: ReactNode;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="min-w-0 max-w-full overflow-hidden rounded-xl border border-border bg-admin-surface p-3 shadow-sm">
        {children}
        <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-border/70 pt-2">
          {actions}
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-xl border border-border bg-admin-surface p-4 shadow-sm sm:p-5">
      {children}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5 border-t border-border/70 pt-3">
        {actions}
      </div>
    </div>
  );
}

export function AdminRowActions({
  onEdit,
  onMoveUp,
  onMoveDown,
  onRemove,
  canMoveUp,
  canMoveDown,
  removeLabel = "Remover",
  removeConfirmTitle,
  removeConfirmDescription,
  compact,
}: {
  onEdit?: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  removeLabel?: string;
  removeConfirmTitle?: string;
  removeConfirmDescription?: string;
  compact?: boolean;
}) {
  const { confirmDelete } = useAdminConfirmDelete();
  const btnClass = compact
    ? "inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-admin-surface text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
    : "inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-admin-surface text-foreground transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <>
      {onEdit ? (
        <button type="button" aria-label="Editar" onClick={onEdit} className={btnClass}>
          <Pencil size={compact ? 14 : 16} />
        </button>
      ) : null}
      <button type="button" aria-label="Mover para cima" disabled={!canMoveUp} onClick={onMoveUp} className={btnClass}>
        <ChevronUp size={compact ? 14 : 16} />
      </button>
      <button type="button" aria-label="Mover para baixo" disabled={!canMoveDown} onClick={onMoveDown} className={btnClass}>
        <ChevronDown size={compact ? 14 : 16} />
      </button>
      <button
        type="button"
        onClick={() =>
          confirmDelete({
            title: removeConfirmTitle ?? "Remover item?",
            description:
              removeConfirmDescription ??
              "Tem certeza que deseja remover este item? Salve a seção para aplicar a alteração no site.",
            onConfirm: onRemove,
          })
        }
        className={`inline-flex items-center gap-1.5 rounded-md border border-border bg-admin-surface text-destructive transition hover:bg-secondary ${
          compact ? "h-8 px-2 text-xs font-medium" : "min-h-9 px-3 text-sm font-medium"
        }`}
      >
        <Trash2 size={compact ? 12 : 14} aria-hidden="true" />
        {!compact ? removeLabel : null}
      </button>
    </>
  );
}

export function moveListItem<T>(items: T[], from: number, to: number) {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
