import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Plus, Search, Truck, SlidersHorizontal, Check, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AdminDialogContent } from "@/components/admin-dialog";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminFeedback } from "@/components/admin-feedback-modal";
import { AdminSectionHeader } from "@/components/admin-ui";
import { AdminSupplierMobileCard } from "@/components/admin-supplier-mobile-card";
import {
  formatMoney,
  maskMoney,
  parseMoney,
  remainingBalance,
  createSupplierId,
  sanitizeSuppliers,
  validateSupplier,
  type Supplier,
} from "@/lib/suppliers";
import { saveAdminSuppliers } from "@/lib/wedding-api";

function SupplierForm({
  supplier,
  onSave,
  onCancel,
}: {
  supplier: Supplier | null;
  onSave: (supplier: Supplier) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(supplier?.name ?? "");
  const [total, setTotal] = useState(supplier?.total ? formatMoney(supplier.total) : "");
  const [deposit, setDeposit] = useState(supplier?.deposit ? formatMoney(supplier.deposit) : "");
  const [paid, setPaid] = useState(supplier?.paid ?? false);
  const [error, setError] = useState<string | null>(null);
  const totalCents = parseMoney(total);
  const depositCents = parseMoney(deposit);
  const balance = remainingBalance({ total: totalCents ?? 0, deposit: depositCents ?? 0, paid });

  function submit(event: FormEvent) {
    event.preventDefault();
    const validation =
      validateSupplier(name, totalCents, depositCents) ??
      (totalCents === null ? "Informe um valor total válido." : null) ??
      (depositCents === null ? "Informe uma entrada válida." : null);
    setError(validation);
    if (validation) return;
    onSave({
      id: supplier?.id ?? createSupplierId(),
      name: name.trim(),
      total: totalCents,
      deposit: depositCents,
      paid,
      received: supplier?.received ?? false,
    });
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5 [&_input]:h-12 sm:[&_input]:h-9">
      <div className="space-y-2">
        <label htmlFor="supplier-name" className="text-sm font-medium">
          Nome do fornecedor
        </label>
        <Input
          id="supplier-name"
          placeholder="Ex.: Buffet do casamento"
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          className="border-admin-input-border bg-admin-input"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="supplier-total" className="text-sm font-medium">
            Valor total (R$)
          </label>
          <Input
            id="supplier-total"
            inputMode="decimal"
            placeholder="R$ 0,00"
            value={total}
            onChange={(e) => setTotal(maskMoney(e.target.value))}
            className="border-admin-input-border bg-admin-input"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="supplier-deposit" className="text-sm font-medium">
            Entrada paga (R$)
          </label>
          <Input
            id="supplier-deposit"
            inputMode="decimal"
            placeholder="R$ 0,00"
            value={deposit}
            onChange={(e) => setDeposit(maskMoney(e.target.value))}
            className="border-admin-input-border bg-admin-input"
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-admin-input/50 p-4">
        <div>
          <label htmlFor="supplier-paid" className="text-sm font-semibold">
            Pagamento quitado
          </label>
          <p className="mt-1 text-xs text-muted-foreground">Marque quando todo o valor estiver pago.</p>
        </div>
        <Switch id="supplier-paid" checked={paid} onCheckedChange={setPaid} />
      </div>
      <div className="flex items-center justify-between rounded-xl bg-secondary p-4">
        <span className="text-sm text-secondary-foreground">Restante a pagar</span>
        <output className="text-xl font-semibold tabular-nums">{formatMoney(balance)}</output>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="grid grid-cols-[auto_1fr] gap-3 sm:flex sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{supplier ? "Salvar alterações" : "Cadastrar fornecedor"}</Button>
      </div>
    </form>
  );
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function AdminSuppliersPanel({
  sectionTitle,
  sectionDescription,
  initialSuppliers,
  onSuppliersChange,
}: {
  sectionTitle: string;
  sectionDescription: string;
  initialSuppliers: Supplier[];
  onSuppliersChange?: (suppliers: Supplier[]) => void;
}) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => sanitizeSuppliers(initialSuppliers));
  const [open, setOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const lastSyncedJsonRef = useRef<string | null>(null);
  const onChangeRef = useRef(onSuppliersChange);
  onChangeRef.current = onSuppliersChange;
  const { showError } = useAdminFeedback();
  const showErrorRef = useRef(showError);
  showErrorRef.current = showError;

  const persistSuppliers = useCallback((next: Supplier[]) => {
    const sanitized = sanitizeSuppliers(next);
    setSuppliers(sanitized);
    void saveAdminSuppliers(sanitized)
      .then(({ suppliers: saved }) => {
        const list = sanitizeSuppliers(saved);
        lastSyncedJsonRef.current = JSON.stringify(list);
        setSuppliers(list);
        onChangeRef.current?.(list);
      })
      .catch((err) => {
        showErrorRef.current({
          title: "Não foi possível salvar fornecedores",
          message: err instanceof Error ? err.message : "Tente novamente.",
        });
      });
  }, []);

  useEffect(() => {
    const next = sanitizeSuppliers(initialSuppliers);
    const nextJson = JSON.stringify(next);
    if (nextJson === lastSyncedJsonRef.current) return;
    lastSyncedJsonRef.current = nextJson;
    setSuppliers(next);
  }, [initialSuppliers]);

  const pending = suppliers.filter((s) => !s.received).length;
  const contractedTotal = suppliers.reduce((sum, s) => sum + s.total, 0);
  const visible = suppliers.filter(
    (s) =>
      normalizeSearch(s.name).includes(normalizeSearch(q)) &&
      (status !== "pendentes" || !s.received) &&
      (status !== "recebidos" || s.received),
  );

  const update = (supplier: Supplier, patch: Partial<Supplier>) =>
    persistSuppliers(suppliers.map((s) => (s.id === supplier.id ? { ...s, ...patch } : s)));

  return (
    <div className="space-y-4 sm:space-y-6">
      <AdminSectionHeader
        title={sectionTitle}
        description={sectionDescription}
        badge={suppliers.length}
        actions={
          <>
          <Popover open={filtersOpen} onOpenChange={setFiltersOpen}>
            <PopoverTrigger asChild>
              <Button
                aria-label="Filtrar fornecedores"
                variant="outline"
                size="icon"
                className={`relative size-11 rounded-xl ${q || status ? "border-primary bg-accent text-primary" : ""}`}
              >
                <SlidersHorizontal className="size-5" />
                {(q || status) && (
                  <span aria-label="Filtros ativos" className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 space-y-4 rounded-2xl">
              <h3 className="text-base font-semibold">Filtros</h3>
              <div className="space-y-2">
                <label htmlFor="supplier-filter-search" className="text-sm font-medium">
                  Buscar fornecedor
                </label>
                <div className="relative">
                  <Search className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
                  <Input
                    id="supplier-filter-search"
                    placeholder="Nome do fornecedor"
                    className="h-11 rounded-xl pl-9"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
              </div>
              <fieldset className="space-y-1">
                <legend className="mb-2 text-sm font-medium">Recebimento</legend>
                {[
                  { value: "", label: "Todos", count: suppliers.length },
                  { value: "pendentes", label: "Falta receber", count: pending },
                  { value: "recebidos", label: "Recebidos", count: suppliers.length - pending },
                ].map((filter) => (
                  <label
                    key={filter.value}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm hover:bg-secondary"
                  >
                    <input
                      type="radio"
                      name="supplier-receipt-filter"
                      value={filter.value}
                      checked={status === filter.value}
                      onChange={() => setStatus(filter.value)}
                      className="size-4 accent-primary"
                    />
                    <span className="flex-1">{filter.label}</span>
                    <span className="text-xs text-muted-foreground">{filter.count}</span>
                  </label>
                ))}
              </fieldset>
              <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Button
                  variant="ghost"
                  className="min-h-11"
                  disabled={!q && !status}
                  onClick={() => {
                    setQ("");
                    setStatus("");
                  }}
                >
                  Limpar
                </Button>
                <Button className="min-h-11" onClick={() => setFiltersOpen(false)}>
                  Concluir
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          <Button
            aria-label="Adicionar fornecedor"
            className="size-11 rounded-xl p-0 sm:w-auto sm:px-4"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus />
            <span className="hidden sm:inline">Adicionar fornecedor</span>
          </Button>
          </>
        }
      />

      <div className="overflow-hidden rounded-xl border border-admin-border/70 bg-admin-surface shadow-sm">
        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
              <Truck className="size-6" />
            </div>
            <h3 className="mt-4 font-semibold">
              {suppliers.length === 0 ? "Seus fornecedores, em um só lugar" : "Nenhum fornecedor neste filtro"}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {suppliers.length === 0
                ? "Cadastre o primeiro para acompanhar o que falta pagar e receber."
                : "Ajuste os filtros para ver mais resultados."}
            </p>
            {suppliers.length === 0 ? (
              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
              >
                <Plus />
                Cadastrar primeiro fornecedor
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="space-y-3 sm:hidden">
              {visible.map((s) => (
                <AdminSupplierMobileCard
                  key={s.id}
                  supplier={s}
                  onPaid={(paid) => update(s, { paid })}
                  onReceived={() => update(s, { received: !s.received })}
                  onEdit={() => {
                    setEditing(s);
                    setOpen(true);
                  }}
                  onDelete={() => setDeleting(s)}
                />
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    {[
                      "Fornecedor",
                      "Valor total",
                      "Entrada paga",
                      "Restante",
                      "Quitado",
                      "Recebimento",
                      "Ações",
                    ].map((title) => (
                      <th key={title} scope="col" className="px-4 py-3 font-medium">
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => (
                    <tr key={s.id} className="border-t border-border">
                      <th scope="row" className="max-w-52 px-4 py-5 font-semibold break-words">
                        {s.name}
                      </th>
                      <td className="px-4 py-5 whitespace-nowrap tabular-nums">{formatMoney(s.total)}</td>
                      <td className="px-4 py-5 whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatMoney(s.deposit)}
                      </td>
                      <td
                        className={`px-4 py-5 whitespace-nowrap font-semibold tabular-nums ${remainingBalance(s) === 0 ? "text-primary" : ""}`}
                      >
                        {formatMoney(remainingBalance(s))}
                      </td>
                      <td className="px-4 py-5">
                        <Switch
                          aria-label={`Pagamento quitado de ${s.name}`}
                          checked={s.paid}
                          onCheckedChange={(paid) => update(s, { paid })}
                        />
                      </td>
                      <td className="px-4 py-5">
                        <button
                          type="button"
                          aria-label={`Recebido de ${s.name}`}
                          aria-pressed={s.received}
                          onClick={() => update(s, { received: !s.received })}
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${s.received ? "border-primary/20 bg-accent text-primary" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`}
                        >
                          <Check className={`size-3.5 ${s.received ? "opacity-100" : "opacity-30"}`} />
                          {s.received ? "Recebido" : "Falta receber"}
                        </button>
                      </td>
                      <td className="px-4 py-5">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground"
                              aria-label={`Ações de ${s.name}`}
                            >
                              <MoreVertical className="size-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-40 rounded-xl border-border">
                            <DropdownMenuItem
                              className="min-h-10 px-3"
                              onSelect={() => {
                                setEditing(s);
                                setOpen(true);
                              }}
                            >
                              <Pencil />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="min-h-10 px-3 text-destructive focus:text-destructive"
                              onSelect={() => setDeleting(s)}
                            >
                              <Trash2 />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {suppliers.length > 0 ? (
          <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:mt-0">
            <span>
              {visible.length} de {suppliers.length} fornecedores
            </span>
            <span>Total contratado: {formatMoney(contractedTotal)}</span>
          </div>
        ) : null}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <AdminDialogContent className="top-auto bottom-0 max-h-[95dvh] w-full translate-y-0 overflow-y-auto rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:top-1/2 sm:bottom-auto sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] sm:-translate-y-1/2 sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar fornecedor" : "Novo fornecedor"}</DialogTitle>
            <DialogDescription>
              Informe os valores para calcular automaticamente o saldo restante.
            </DialogDescription>
          </DialogHeader>
          {open ? (
            <SupplierForm
              key={editing?.id ?? "new"}
              supplier={editing}
              onCancel={() => setOpen(false)}
              onSave={(supplier) => {
                persistSuppliers(
                  editing
                    ? suppliers.map((s) => (s.id === supplier.id ? supplier : s))
                    : [...suppliers, supplier],
                );
                setOpen(false);
              }}
            />
          ) : null}
        </AdminDialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(value) => !value && setDeleting(null)}>
        <AdminDialogContent className="w-[calc(100%-2rem)] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Excluir fornecedor?</DialogTitle>
            <DialogDescription>
              O cadastro de {deleting?.name} será removido. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const id = deleting?.id;
                if (!id) return;
                persistSuppliers(suppliers.filter((s) => s.id !== id));
                setDeleting(null);
              }}
            >
              Excluir fornecedor
            </Button>
          </div>
        </AdminDialogContent>
      </Dialog>
    </div>
  );
}