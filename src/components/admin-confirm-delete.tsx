import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AdminAlertDialogContent } from "@/components/admin-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ConfirmDeleteRequest = {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
};

type ConfirmDeleteOptions = {
  title?: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
};

const AdminConfirmDeleteContext = createContext<{
  confirmDelete: (options: ConfirmDeleteOptions) => void;
} | null>(null);

export function useAdminConfirmDelete() {
  const context = useContext(AdminConfirmDeleteContext);
  if (!context) {
    throw new Error("useAdminConfirmDelete deve ser usado dentro de AdminConfirmDeleteProvider.");
  }
  return context;
}

export function AdminConfirmDeleteProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<ConfirmDeleteRequest | null>(null);

  const confirmDelete = useCallback((options: ConfirmDeleteOptions) => {
    setPending({
      title: options.title ?? "Remover item?",
      description:
        options.description ??
        "Tem certeza que deseja remover este item? Salve a seção para aplicar a alteração no site.",
      confirmLabel: options.confirmLabel ?? "Remover",
      onConfirm: options.onConfirm,
    });
  }, []);

  function handleOpenChange(open: boolean) {
    if (!open) setPending(null);
  }

  function handleConfirm() {
    pending?.onConfirm();
    setPending(null);
  }

  return (
    <AdminConfirmDeleteContext.Provider value={{ confirmDelete }}>
      {children}
      <AlertDialog open={Boolean(pending)} onOpenChange={handleOpenChange}>
        <AdminAlertDialogContent className="bg-admin-surface">
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
            <AlertDialogDescription>{pending?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleConfirm}
            >
              {pending?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AdminAlertDialogContent>
      </AlertDialog>
    </AdminConfirmDeleteContext.Provider>
  );
}
