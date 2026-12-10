import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { Baby, Check, FileDown, Plus, Search, Trash2, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAdminFeedback } from "@/components/admin-feedback-modal";
import { AdminEmptyState } from "@/components/admin-ui";
import {
  collectSeatedGuestIds,
  createTable,
  firstName,
  removeTable,
  guestsFromRsvpResponses,
  initials,
  moveGuest,
  sanitizeSeatingPlan,
  SEATS_PER_TABLE,
  type Location,
  type SeatingGuest,
  type SeatingPlan,
  type SeatTable,
} from "@/lib/seating";
import { exportSeatingPdf } from "@/lib/seating-pdf";
import { saveAdminSeatingPlan } from "@/lib/wedding-api";
import type { AdminRsvpResponse } from "@/lib/wedding-types";

/** Igual ao protótipo mesa-perfeita: o ícone de bebê ganha do lugar principal no drop. */
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  if (hits.length === 0) return rectIntersection(args);
  const baby = hits.find((h) => String(h.id).startsWith("baby:"));
  return baby ? [baby] : hits;
};

function guestName(guests: SeatingGuest[], id: string) {
  return guests.find((g) => g.id === id)?.name ?? "";
}

function GuestRow({ id, name, seated }: { id: string; name: string; seated: boolean }) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: `list:${id}`, data: { guestId: id } });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex cursor-grab touch-none items-center gap-3 rounded-lg border border-border/80 bg-admin-input px-3 py-2.5 select-none active:cursor-grabbing ${isDragging ? "opacity-40" : ""} ${seated ? "opacity-60" : ""}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
        {initials(name)}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium uppercase tracking-wide">{name}</span>
      {seated ? (
        <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
          Na mesa
        </span>
      ) : null}
    </div>
  );
}

function BabySpot({
  tableId,
  seat,
  babyId,
  babyLabel,
  onRemove,
}: {
  tableId: string;
  seat: number;
  babyId: string | null;
  babyLabel: string;
  onRemove: () => void;
}) {
  const { setNodeRef: dropRef, isOver } = useDroppable({
    id: `baby:${tableId}:${seat}`,
    data: { tableId, seat, baby: true },
  });
  const drag = useDraggable({
    id: `baby-guest:${tableId}:${seat}`,
    data: { guestId: babyId },
    disabled: !babyId,
  });
  return (
    <div
      ref={dropRef}
      title={babyId ? `Cadeira de bebê: ${babyLabel}` : "Arraste um convidado para a cadeira de bebê"}
      className={`absolute -bottom-3 -left-3 z-10 flex h-7 items-center gap-1 rounded-full border shadow-sm transition-colors ${
        isOver ? "border-primary bg-accent ring-2 ring-primary" : babyId
          ? "border-primary bg-accent text-accent-foreground"
          : "border-border bg-card text-muted-foreground"
      } ${babyId ? "max-w-36 pr-1 pl-1.5" : "w-7 justify-center"}`}
    >
      {babyId ? (
        <>
          <div
            ref={drag.setNodeRef}
            {...drag.listeners}
            {...drag.attributes}
            className={`flex min-w-0 flex-1 cursor-grab touch-none items-center gap-1 select-none ${drag.isDragging ? "opacity-40" : ""}`}
          >
            <Baby className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate text-[11px] font-medium">{firstName(babyLabel)}</span>
          </div>
          <button
            type="button"
            aria-label={`Remover ${babyLabel} da cadeira de bebê`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onRemove}
            className="flex size-4 shrink-0 items-center justify-center rounded-full hover:bg-card"
          >
            <X className="size-2.5" />
          </button>
        </>
      ) : (
        <Baby className="size-3.5" aria-label="Cadeira de bebê" />
      )}
    </div>
  );
}

function Seat({
  tableId,
  seat,
  guestId,
  guestLabel,
  babyId,
  babyLabel,
  onClear,
  onClearBaby,
}: {
  tableId: string;
  seat: number;
  guestId: string | null;
  guestLabel: string;
  babyId: string | null;
  babyLabel: string;
  onClear: () => void;
  onClearBaby: () => void;
}) {
  const { setNodeRef: dropRef, isOver } = useDroppable({
    id: `seat:${tableId}:${seat}`,
    data: { tableId, seat },
  });
  const drag = useDraggable({
    id: `seat-guest:${tableId}:${seat}`,
    data: { guestId },
    disabled: !guestId,
  });

  return (
    <div className="relative">
      <div
        ref={dropRef}
        className={`flex h-16 w-28 items-center justify-center rounded-xl border-2 border-dashed transition-colors ${isOver ? "border-primary bg-accent" : guestId ? "border-transparent" : "border-border bg-seat"}`}
      >
        {guestId ? (
          <div
            ref={drag.setNodeRef}
            {...drag.listeners}
            {...drag.attributes}
            className={`group relative flex h-full w-full cursor-grab touch-none flex-col items-center justify-center rounded-xl bg-primary px-2 text-primary-foreground select-none ${drag.isDragging ? "opacity-40" : ""}`}
          >
            <span className="text-sm font-bold">{initials(guestLabel)}</span>
            <span className="w-full truncate text-center text-[11px] leading-tight">{guestLabel}</span>
            <button
              type="button"
              aria-label={`Remover ${guestLabel} do lugar`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onClear}
              className="absolute -top-2 -right-2 hidden size-5 items-center justify-center rounded-full bg-card text-foreground shadow group-hover:flex"
            >
              <X className="size-3" />
            </button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Lugar {seat + 1}</span>
        )}
      </div>
      {guestId ? (
        <BabySpot tableId={tableId} seat={seat} babyId={babyId} babyLabel={babyLabel} onRemove={onClearBaby} />
      ) : null}
    </div>
  );
}

function TableCard({
  table,
  guests,
  onRename,
  onRemove,
  onClear,
  onClearBaby,
}: {
  table: SeatTable;
  guests: SeatingGuest[];
  onRename: (n: string) => void;
  onRemove: () => void;
  onClear: (seat: number) => void;
  onClearBaby: (seat: number) => void;
}) {
  const seat = (i: number) => {
    const guestId = table.seats[i] ?? null;
    const babyId = table.babySeats[i] ?? null;
    return (
      <Seat
        tableId={table.id}
        seat={i}
        guestId={guestId}
        guestLabel={guestId ? guestName(guests, guestId) : ""}
        babyId={babyId}
        babyLabel={babyId ? guestName(guests, babyId) : ""}
        onClear={() => onClear(i)}
        onClearBaby={() => onClearBaby(i)}
      />
    );
  };
  const filled = table.seats.filter(Boolean).length;
  const babyCount = table.babySeats.filter(Boolean).length;
  const isFull = filled === SEATS_PER_TABLE;
  return (
    <div className="group/table relative rounded-2xl border border-border/70 bg-admin-surface p-4 shadow-sm">
      <button
        type="button"
        aria-label={`Remover ${table.name}`}
        onClick={onRemove}
        className="absolute top-3 right-3 text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="size-4" />
      </button>
      <div className="grid grid-cols-[auto_auto_auto] items-center justify-center gap-2">
        <div />
        {seat(0)}
        <div />
        {seat(3)}
        <div className="relative flex size-28 flex-col items-center justify-center rounded-xl bg-table-surface p-2">
          {isFull ? (
            <span
              className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700"
              title="Mesa completa"
              aria-label="Mesa completa"
            >
              <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
          ) : null}
          <input
            value={table.name}
            onChange={(e) => onRename(e.target.value)}
            aria-label="Nome da mesa"
            className="w-full bg-transparent text-center text-sm font-semibold outline-none"
          />
          <span className="text-[11px] text-muted-foreground">
            {filled}/{SEATS_PER_TABLE} lugares
          </span>
          {babyCount > 0 ? (
            <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[11px] font-medium text-primary">
              <Baby className="size-3" aria-hidden="true" />
              +{babyCount}
            </span>
          ) : null}
        </div>
        {seat(1)}
        <div />
        {seat(2)}
        <div />
      </div>
    </div>
  );
}

function GuestListPanel({
  guests,
  seated,
  query,
  onQuery,
  onlyFree,
  onOnlyFree,
}: {
  guests: SeatingGuest[];
  seated: Set<string>;
  query: string;
  onQuery: (value: string) => void;
  onlyFree: boolean;
  onOnlyFree: (value: boolean) => void;
}) {
  const listDrop = useDroppable({ id: "list" });
  const visible = guests.filter(
    (g) => g.name.toLowerCase().includes(query.toLowerCase()) && (!onlyFree || !seated.has(g.id)),
  );

  return (
    <section
      ref={listDrop.setNodeRef}
      className={`flex h-full min-h-0 w-full shrink-0 flex-col rounded-2xl border bg-admin-input/50 p-4 transition-colors lg:w-80 ${listDrop.isOver ? "border-primary bg-accent/40" : "border-border/70"}`}
    >
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Users className="size-4" /> Convidados confirmados
        </h2>
        <span className="text-xs text-muted-foreground">
          {guests.length - seated.size} sem mesa · {seated.size} com mesa
        </span>
      </div>
      <div className="relative mt-3 shrink-0">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Buscar por nome"
          className="h-10 w-full rounded-lg border border-admin-input-border bg-admin-input py-2 pr-3 pl-9 text-sm outline-none focus:border-primary/35 focus:ring-2 focus:ring-[var(--admin-ring)]"
        />
      </div>
      <div className="mt-3 flex shrink-0 items-center gap-2">
        <Switch id="seating-only-free" checked={onlyFree} onCheckedChange={onOnlyFree} />
        <label htmlFor="seating-only-free" className="cursor-pointer text-sm font-normal">
          Mostrar convidados sem mesa
        </label>
      </div>
      <div className="mt-3 -mr-2 max-h-72 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2 lg:max-h-none">
        <div className="flex flex-col gap-2">
        {visible.map((g) => (
          <GuestRow key={g.id} id={g.id} name={g.name} seated={seated.has(g.id)} />
        ))}
        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum convidado encontrado.</p>
        ) : null}
        </div>
      </div>
    </section>
  );
}

export function AdminSeatingPlanner({
  responses,
  initialPlan,
  coupleLabel,
  onPlanChange,
}: {
  responses: AdminRsvpResponse[];
  initialPlan: SeatingPlan;
  coupleLabel: string;
  onPlanChange?: (plan: SeatingPlan) => void;
}) {
  const guests = useMemo(() => guestsFromRsvpResponses(responses), [responses]);
  const validGuestIds = useMemo(() => new Set(guests.map((g) => g.id)), [guests]);

  const [plan, setPlan] = useState<SeatingPlan>(() => sanitizeSeatingPlan(initialPlan, validGuestIds));
  const [query, setQuery] = useState("");
  const [onlyFree, setOnlyFree] = useState(false);
  const [activeGuest, setActiveGuest] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const skipSaveRef = useRef(false);
  const { showError } = useAdminFeedback();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
  );

  useEffect(() => {
    skipSaveRef.current = true;
    setPlan(sanitizeSeatingPlan(initialPlan, validGuestIds));
  }, [initialPlan, validGuestIds]);

  useEffect(() => {
    skipSaveRef.current = true;
    setPlan((current) => sanitizeSeatingPlan(current, validGuestIds));
  }, [validGuestIds]);

  const seated = useMemo(() => collectSeatedGuestIds(plan.tables), [plan.tables]);

  useEffect(() => {
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    if (plan.tables.length === 0 && initialPlan.tables.length > 0) {
      return;
    }
    const handle = window.setTimeout(() => {
      setSaving(true);
      void saveAdminSeatingPlan(plan)
        .then(() => onPlanChange?.(plan))
        .catch((err) => {
          showError({
            title: "Não foi possível salvar o mapa",
            message: err instanceof Error ? err.message : "Tente novamente.",
          });
        })
        .finally(() => setSaving(false));
    }, 600);
    return () => window.clearTimeout(handle);
  }, [plan, onPlanChange, showError]);

  const onStart = (e: DragStartEvent) => {
    setActiveGuest((e.active.data.current?.["guestId"] as string | undefined) ?? null);
  };

  const onEnd = (e: DragEndEvent) => {
    setActiveGuest(null);
    const guestId = e.active.data.current?.["guestId"] as string | undefined;
    if (!guestId || !e.over) return;
    let target: Location;
    if (e.over.id === "list") target = { kind: "list" };
    else {
      const d = e.over.data.current as { tableId: string; seat: number; baby?: boolean } | undefined;
      if (!d) return;
      target = d.baby ? { kind: "baby", tableId: d.tableId, seat: d.seat } : { kind: "seat", tableId: d.tableId, seat: d.seat };
    }
    setPlan((current) => ({
      ...current,
      tables: moveGuest(current.tables, guestId, target),
    }));
  };

  const addTable = () => setPlan((current) => createTable(current));

  if (guests.length === 0) {
    return (
      <AdminEmptyState
        icon={<Users size={20} />}
        title="Nenhum convidado confirmado"
        description="As confirmações de presença aparecerão na lista quando os convidados responderem ao formulário."
      />
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      onDragStart={onStart}
      onDragEnd={onEnd}
      onDragCancel={() => setActiveGuest(null)}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-sm text-muted-foreground">
          Arraste os convidados para os lugares ou para a cadeira de bebê ao lado (não conta nos 4 lugares).
          As alterações são salvas automaticamente
          {saving ? "…" : "."}
        </p>

        <div className="mt-4 flex min-h-0 flex-col gap-6 lg:h-[calc(100dvh-14rem)] lg:max-h-[calc(100dvh-14rem)] lg:flex-row lg:items-stretch">
          <GuestListPanel
            guests={guests}
            seated={seated}
            query={query}
            onQuery={setQuery}
            onlyFree={onlyFree}
            onOnlyFree={setOnlyFree}
          />

          <section className="flex min-h-[400px] min-w-0 flex-1 flex-col rounded-2xl border border-border/70 bg-admin-surface/80">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5">
              <span className="text-sm text-muted-foreground">
                {plan.tables.length} {plan.tables.length === 1 ? "mesa" : "mesas"} · {plan.tables.length * SEATS_PER_TABLE}{" "}
                lugares
              </span>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={addTable}>
                  <Plus /> Adicionar mesa
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={exporting || plan.tables.length === 0}
                  onClick={async () => {
                    setExporting(true);
                    try {
                      await exportSeatingPdf(plan.tables, guests, coupleLabel);
                    } finally {
                      setExporting(false);
                    }
                  }}
                >
                  <FileDown /> {exporting ? "Gerando…" : "Exportar PDF"}
                </Button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
              {plan.tables.length === 0 ? (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 text-muted-foreground">
                  <p>Nenhuma mesa ainda.</p>
                  <Button type="button" variant="outline" onClick={addTable}>
                    <Plus /> Adicionar mesa
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[repeat(auto-fill,minmax(380px,1fr))]">
                  {plan.tables.map((t) => (
                    <TableCard
                      key={t.id}
                      table={t}
                      guests={guests}
                      onRename={(name) =>
                        setPlan((current) => ({
                          ...current,
                          tables: current.tables.map((x) => (x.id === t.id ? { ...x, name } : x)),
                        }))
                      }
                      onRemove={() => setPlan((current) => removeTable(current, t.id))}
                      onClear={(seat) =>
                        setPlan((current) => ({
                          ...current,
                          tables: current.tables.map((x) =>
                            x.id === t.id
                              ? {
                                  ...x,
                                  seats: x.seats.map((s, i) => (i === seat ? null : s)),
                                  babySeats: x.babySeats.map((s, i) => (i === seat ? null : s)),
                                }
                              : x,
                          ),
                        }))
                      }
                      onClearBaby={(seat) =>
                        setPlan((current) => ({
                          ...current,
                          tables: current.tables.map((x) =>
                            x.id === t.id
                              ? { ...x, babySeats: x.babySeats.map((s, i) => (i === seat ? null : s)) }
                              : x,
                          ),
                        }))
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeGuest ? (
          <div className="flex cursor-grabbing items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg">
            <span className="font-bold">{initials(guestName(guests, activeGuest))}</span>
            {guestName(guests, activeGuest)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}