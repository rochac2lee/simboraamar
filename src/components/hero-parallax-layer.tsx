import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function HeroParallaxLayer({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (document.documentElement.classList.contains("reduce-motion")) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const offset = Math.min(window.scrollY * 0.12, 48);
        element.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={ref} className={cn("hero-parallax-layer", className)}>
      {children}
    </div>
  );
}
