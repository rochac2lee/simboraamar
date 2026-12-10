import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { useAdminConfirmDelete } from "@/components/admin-confirm-delete";

export function AdminLogoutButton({
  onLogout,
  className,
  children,
}: {
  onLogout: () => void | Promise<void>;
  className?: string;
  children?: ReactNode;
}) {
  const { confirmDelete } = useAdminConfirmDelete();

  return (
    <button
      type="button"
      onClick={() =>
        confirmDelete({
          title: "Sair da conta?",
          description: "Tem certeza que deseja sair do painel administrativo?",
          confirmLabel: "Sair",
          onConfirm: onLogout,
        })
      }
      className={className}
    >
      {children ?? (
        <>
          <LogOut size={14} aria-hidden="true" />
          Sair
        </>
      )}
    </button>
  );
}
