import { Check, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMoney, remainingBalance, type Supplier } from "@/lib/suppliers";

export function AdminSupplierMobileCard({
  supplier: s,
  onPaid,
  onReceived,
  onEdit,
  onDelete,
}: {
  supplier: Supplier;
  onPaid: (paid: boolean) => void;
  onReceived: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article
      aria-label={`Fornecedor ${s.name}`}
      className="rounded-lg border border-border bg-admin-surface p-3"
    >
      <div className="relative mb-3 min-h-5 pr-11">
        <h2 className="text-sm font-semibold leading-5 break-words">{s.name}</h2>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="absolute -top-3 -right-2 size-11 text-muted-foreground"
              variant="ghost"
              size="icon"
              aria-label={`Ações de ${s.name}`}
            >
              <MoreVertical className="size-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40 rounded-xl border-border">
            <DropdownMenuItem className="min-h-11 px-3" onSelect={onEdit}>
              <Pencil />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11 px-3 text-destructive focus:text-destructive"
              onSelect={onDelete}
            >
              <Trash2 />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <dl className="grid grid-cols-3 gap-2 pb-3 text-xs">
        <div className="min-w-0">
          <dt className="text-muted-foreground">Total</dt>
          <dd className="mt-1 font-medium tabular-nums break-words">{formatMoney(s.total)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-muted-foreground">Entrada</dt>
          <dd className="mt-1 font-medium tabular-nums break-words">{formatMoney(s.deposit)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-muted-foreground">Restante</dt>
          <dd
            className={`mt-1 font-semibold tabular-nums break-words ${remainingBalance(s) === 0 ? "text-primary" : ""}`}
          >
            {formatMoney(remainingBalance(s))}
          </dd>
        </div>
      </dl>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-2">
        <div className="flex min-w-0 items-center gap-2">
          <label htmlFor={`mobile-paid-${s.id}`} className="flex min-h-11 items-center text-xs font-medium">
            Quitado
          </label>
          <span className="flex min-h-11 min-w-11 items-center">
            <Switch
              id={`mobile-paid-${s.id}`}
              aria-label={`Pagamento quitado de ${s.name}`}
              checked={s.paid}
              onCheckedChange={onPaid}
            />
          </span>
        </div>
        <button
          type="button"
          aria-label={`Recebido de ${s.name}`}
          aria-pressed={s.received}
          onClick={onReceived}
          className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${s.received ? "border-primary/20 bg-accent text-primary" : "border-border bg-secondary text-secondary-foreground"}`}
        >
          <Check className={`size-3.5 shrink-0 ${s.received ? "opacity-100" : "opacity-40"}`} />
          {s.received ? "Recebido" : "Marcar recebido"}
        </button>
      </div>
    </article>
  );
}