import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  Menu,
  Image,
  LayoutDashboard,
  LogOut,
  UserCheck,
  Truck,
  MessageSquare,
  Palette,
  Shirt,
  Users,
  X,
} from "lucide-react";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { adminPathFromSlug, adminSlugFromPath, type AdminSectionSlug } from "@/lib/admin-sections";

const primaryItems: Array<{ slug: AdminSectionSlug | null; label: string; icon: LucideIcon }> = [
  { slug: null, label: "Início", icon: LayoutDashboard },
  { slug: "identidade", label: "Identidade", icon: Palette },
  { slug: "evento", label: "Evento", icon: Calendar },
  { slug: "pessoas", label: "Pessoas", icon: Users },
];

const moreItems: Array<{ slug: AdminSectionSlug; label: string; icon: LucideIcon }> = [
  { slug: "historia", label: "História e galeria", icon: Image },
  { slug: "traje", label: "Traje", icon: Shirt },
  { slug: "convidados", label: "Convidados", icon: UserCheck },
  { slug: "fornecedores", label: "Fornecedores", icon: Truck },
  { slug: "mural", label: "Mural e FAQ", icon: MessageSquare },
];

const moreSlugs = new Set(moreItems.map((item) => item.slug));

export function AdminBottomNav({ onLogout }: { onLogout: () => void | Promise<void> }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const currentSlug = adminSlugFromPath(pathname);
  const moreActive = currentSlug ? moreSlugs.has(currentSlug as AdminSectionSlug) : false;

  return (
    <>
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 shadow-sm backdrop-blur md:hidden"
      >
        <div className="grid grid-cols-5">
          {primaryItems.map(({ slug, label, icon: Icon }) => {
            const selected = (slug === null && !currentSlug) || currentSlug === slug;
            return (
              <Link
                key={slug ?? "inicio"}
                to={adminPathFromSlug(slug)}
                aria-current={selected ? "page" : undefined}
                className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold transition ${
                  selected ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full transition ${
                    selected ? "bg-primary/12 text-primary" : ""
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            aria-haspopup="dialog"
            className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-semibold transition ${
              moreActive || sheetOpen ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <span
              className={`grid h-8 w-8 place-items-center rounded-full transition ${
                moreActive || sheetOpen ? "bg-primary/12 text-primary" : ""
              }`}
            >
              <Menu size={18} aria-hidden="true" />
            </span>
            <span>Ver mais</span>
          </button>
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 animate-overlay-in bg-overlay/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Todas as opções"
            className="animate-sheet-in absolute inset-x-0 bottom-0 max-h-[70dvh] overflow-y-auto rounded-t-2xl border-t border-admin-border/60 bg-admin-surface px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold">Todas as opções</p>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setSheetOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition hover:bg-secondary"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-1">
              {moreItems.map(({ slug, label, icon: Icon }) => {
                const selected = currentSlug === slug;
                return (
                  <Link
                    key={slug}
                    to={adminPathFromSlug(slug)}
                    onClick={() => setSheetOpen(false)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm transition ${
                      selected ? "bg-primary/10 font-semibold text-primary" : "hover:bg-secondary/70"
                    }`}
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-primary">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    {label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 border-t border-admin-border/60 pt-4">
              <AdminLogoutButton
                onLogout={async () => {
                  setSheetOpen(false);
                  await onLogout();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm text-destructive transition hover:bg-destructive/10"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-destructive/10 text-destructive">
                  <LogOut size={17} aria-hidden="true" />
                </span>
                Sair
              </AdminLogoutButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
