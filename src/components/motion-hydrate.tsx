import { useEffect } from "react";

export function MotionHydrate() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("motion-ready");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("reduce-motion");
    }
  }, []);

  return null;
}
