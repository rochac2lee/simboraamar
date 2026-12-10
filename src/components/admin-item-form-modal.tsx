import { useCallback, useState, type ReactNode } from "react";
import { Button } from "@/components/button";
import { AdminDialogContent } from "@/components/admin-dialog";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type AdminCrudModalState =
  | { mode: "create" }
  | { mode: "edit"; index: number }
  | null;

export function useAdminCrudModal<T extends object>(defaultForm: T) {
  const [state, setState] = useState<AdminCrudModalState>(null);
  const [form, setForm] = useState<T>(defaultForm);

  const openCreate = useCallback(() => {
    setForm({ ...defaultForm });
    setState({ mode: "create" });
  }, [defaultForm]);

  const openEdit = useCallback((index: number, values: T) => {
    setForm({ ...values });
    setState({ mode: "edit", index });
  }, []);

  const close = useCallback(() => setState(null), []);

  return {
    state,
    form,
    setForm,
    openCreate,
    openEdit,
    close,
    isOpen: state !== null,
    isCreate: state?.mode === "create",
    editIndex: state?.mode === "edit" ? state.index : undefined,
  };
}

export function AdminItemFormModal({
  open,
  title,
  children,
  error,
  saving = false,
  saveDisabled = false,
  saveLabel = "Salvar",
  onClose,
  onSave,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  error?: string;
  saving?: boolean;
  saveDisabled?: boolean;
  saveLabel?: string;
  onClose: () => void;
  onSave: () => void | Promise<void>;
}) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <AdminDialogContent className="max-h-[90dvh] overflow-y-auto rounded-md border-border bg-admin-surface sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <DialogFooter className="gap-2 sm:gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border px-5 text-sm font-semibold sm:w-auto"
          >
            Cancelar
          </button>
          <Button
            type="button"
            onClick={onSave}
            disabled={saving || saveDisabled}
            className="w-full sm:w-auto"
          >
            {saving ? "Salvando..." : saveLabel}
          </Button>
        </DialogFooter>
      </AdminDialogContent>
    </Dialog>
  );
}
