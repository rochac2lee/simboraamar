import { useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PublicPageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div key={pathname} className={cn("public-page-enter min-w-0 overflow-x-hidden")}>
      {children}
    </div>
  );
}
