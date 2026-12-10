import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionHydrate } from "@/components/motion-hydrate";
import { PublicPageTransition } from "@/components/public-page-transition";
import { Reveal } from "@/components/reveal";
import { DEFAULT_PAGE_VISIBILITY, isPageVisible, type PageVisibilityKey } from "@/lib/page-visibility";
import { useWeddingContent } from "@/lib/use-wedding-content";
import { cn } from "@/lib/utils";

const links: Array<{ path: `/${string}`; label: string; key: PageVisibilityKey }> = [
  { path: "/historia", label: "Nossa história", key: "historia" },
  { path: "/pessoas", label: "Pessoas especiais", key: "pessoas" },
  { path: "/traje", label: "Traje", key: "traje" },
  { path: "/mural", label: "Mural & FAQ", key: "mural" },
];

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isPublicShell = !pathname.startsWith("/admin");
  const { data } = useWeddingContent();

  useEffect(() => {
    if (!isPublicShell) return;
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPublicShell]);
  const couple = data?.settings.couple ?? "";
  const dateLabel = data?.settings.dateLabel ?? "";
  const locationLabel = data?.settings.locationLabel ?? "";
  const visibility = data?.settings.pageVisibility ?? DEFAULT_PAGE_VISIBILITY;
  const visibleLinks = useMemo(
    () => links.filter((link) => isPageVisible(visibility, link.path)),
    [visibility],
  );
  const showRsvp = visibility.rsvp;
  const footerLine = [dateLabel, locationLabel].filter(Boolean).join(" — ");
  const initials = couple
    ? `${couple.split("&")[0]?.trim().charAt(0) ?? ""} & ${couple.split("&")[1]?.trim().charAt(0) ?? ""}`
    : "";

  const body = isPublicShell ? <PublicPageTransition>{children}</PublicPageTransition> : children;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {isPublicShell ? <MotionHydrate /> : null}
      <header
        className={cn(
          "sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur transition-[box-shadow,background-color] duration-300 ease-out",
          isPublicShell && "site-header",
          isPublicShell && scrolled && "is-scrolled border-border/90 bg-background/98 shadow-[0_6px_28px_-8px_rgba(15,23,42,0.12)]",
        )}
      >
        <div className="mx-auto grid h-18 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:px-8">
          <Link to="/" className="shrink-0 font-couple text-3xl leading-none sm:text-3xl">{initials || couple}</Link>
          <nav className="hidden min-w-0 items-center justify-end gap-4 lg:flex xl:gap-5">
            {visibleLinks.map((link) => (
              <Link key={link.path} to={link.path} className="text-xs uppercase text-muted-foreground hover:text-foreground" activeProps={{ className: "text-xs uppercase text-primary" }}>
                {link.label}
              </Link>
            ))}
            {showRsvp ? (
              <Link to="/rsvp" className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold uppercase text-primary-foreground">Confirmar presença</Link>
            ) : null}
          </nav>
          <button aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center lg:hidden">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 animate-overlay-in lg:hidden" role="presentation">
          <button aria-label="Fechar menu" onClick={() => setOpen(false)} className="absolute inset-0 h-full w-full bg-overlay/60" />
          <nav aria-label="Menu principal" className="animate-sheet-in absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-lg border-t border-border bg-background px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center pb-2">
              <p className="truncate font-couple text-2xl sm:text-3xl">{couple}</p>
              <button aria-label="Fechar menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            {visibleLinks.map((link) => (
              <Link key={link.path} to={link.path} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-sm">
                {link.label}
              </Link>
            ))}
            {showRsvp ? (
              <Link to="/rsvp" onClick={() => setOpen(false)} className="mt-5 block rounded-full bg-primary px-5 py-3.5 text-center text-sm text-primary-foreground">
                Confirmar presença
              </Link>
            ) : null}
          </nav>
        </div>
      )}
      {body}
      <footer className="border-t border-border bg-secondary px-5 py-12 text-center">
        <p className="font-couple text-2xl sm:text-3xl">{couple}</p>
        {footerLine ? <p className="mt-2 text-xs uppercase text-muted-foreground">{footerLine}</p> : null}
        <Link to="/admin" className="mt-6 inline-block text-xs text-muted-foreground underline">Acessar painel administrativo</Link>
      </footer>
    </div>
  );
}

export function PageHero({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  const isPublicShell = !useRouterState({ select: (state) => state.location.pathname.startsWith("/admin") });
  const section = (
    <section className="paper-edge bg-secondary px-5 py-20 text-center sm:py-28">
      {eyebrow ? <p className="mb-4 text-xs uppercase text-primary">{eyebrow}</p> : null}
      <h1 className="font-display pb-1 text-4xl leading-[1.25] sm:text-5xl sm:leading-[1.2]">{title}</h1>
      {copy ? <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">{copy}</p> : null}
    </section>
  );

  return isPublicShell ? <Reveal>{section}</Reveal> : section;
}
