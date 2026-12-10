import { useEffect, useMemo, useState } from "react";

export function Countdown({ dateIso }: { dateIso: string }) {
  const target = useMemo(() => new Date(dateIso).getTime(), [dateIso]);
  const [left, setLeft] = useState(Math.max(0, target - Date.now()));

  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(id);
  }, [target]);

  const d = Math.floor(left / 86400000);
  const h = Math.floor(left / 3600000) % 24;
  const m = Math.floor(left / 60000) % 60;
  const s = Math.floor(left / 1000) % 60;

  return (
    <div className="grid grid-cols-4 divide-x divide-border">
      {[[d, "dias"], [h, "horas"], [m, "min"], [s, "seg"]].map(([v, l]) => (
        <div key={l} className="px-2 text-center sm:px-6">
          <strong className="font-sans text-2xl font-normal sm:text-4xl">{String(v).padStart(2, "0")}</strong>
          <span className="mt-1 block text-[10px] uppercase text-muted-foreground">{l}</span>
        </div>
      ))}
    </div>
  );
}
