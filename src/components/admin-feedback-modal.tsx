import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/button";
import { AdminDialogContent } from "@/components/admin-dialog";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FeedbackState = {
  variant: "success" | "error";
  title: string;
  message: string;
} | null;

type AdminFeedbackContextValue = {
  showSuccess: (options?: { title?: string; message?: string }) => void;
  showError: (options: { title?: string; message: string }) => void;
};

const AdminFeedbackContext = createContext<AdminFeedbackContextValue | null>(null);

export function AdminFeedbackProvider({ children }: { children: ReactNode }) {
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const showSuccess = useCallback((options?: { title?: string; message?: string }) => {
    setFeedback({
      variant: "success",
      title: options?.title ?? "Salvo com sucesso",
      message: options?.message ?? "As alterações foram salvas.",
    });
  }, []);

  const showError = useCallback((options: { title?: string; message: string }) => {
    setFeedback({
      variant: "error",
      title: options?.title ?? "Não foi possível salvar",
      message: options.message,
    });
  }, []);

  const value = useMemo(() => ({ showSuccess, showError }), [showSuccess, showError]);

  return (
    <AdminFeedbackContext.Provider value={value}>
      {children}
      <AdminFeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback() {
  const context = useContext(AdminFeedbackContext);
  if (!context) {
    throw new Error("useAdminFeedback must be used within AdminFeedbackProvider");
  }
  return context;
}

function AdminFeedbackModal({
  feedback,
  onClose,
}: {
  feedback: FeedbackState;
  onClose: () => void;
}) {
  const open = feedback !== null;
  const isSuccess = feedback?.variant === "success";

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <AdminDialogContent className="max-h-[90dvh] max-w-sm overflow-y-auto rounded-md border-border bg-admin-surface p-6 sm:max-w-sm">
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <div
            className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${
              isSuccess ? "bg-secondary text-primary" : "bg-destructive/10 text-destructive"
            }`}
          >
            {isSuccess ? <Check size={28} aria-hidden="true" /> : <AlertCircle size={28} aria-hidden="true" />}
          </div>
          <DialogTitle className="mt-4 font-sans text-2xl">{feedback?.title}</DialogTitle>
          <DialogDescription className="text-muted-foreground">{feedback?.message}</DialogDescription>
        </DialogHeader>
        <Button type="button" onClick={onClose} className="mt-2 w-full">
          OK
        </Button>
      </AdminDialogContent>
    </Dialog>
  );
}
