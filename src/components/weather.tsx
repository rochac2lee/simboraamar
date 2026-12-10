import { useEffect, useState } from "react";
import { Cloud, CloudSun, Droplets } from "lucide-react";
import { getWeddingWeather } from "@/lib/weather.functions";

export function Weather({ locationLabel }: { locationLabel: string }) {
  const [data, setData] = useState<{ available: boolean; temperature?: number; condition?: string; humidity?: number } | null>(null);

  useEffect(() => {
    getWeddingWeather().then(setData).catch(() => setData({ available: false }));
  }, []);

  const loading = !data;
  const available = data?.available === true;

  return (
    <div className="flex min-h-32 items-center justify-between border-y border-border py-6">
      <div>
        <p className="text-xs uppercase text-muted-foreground">Clima agora em {locationLabel}</p>
        {loading ? (
          <p className="mt-2 font-sans text-sm text-muted-foreground">Consultando…</p>
        ) : available ? (
          <p className="mt-2 font-sans text-xl">{data.condition}</p>
        ) : (
          <div className="mt-3 flex items-center gap-2.5 text-muted-foreground/75">
            <Cloud size={18} strokeWidth={1.5} className="shrink-0 opacity-60" aria-hidden="true" />
            <p className="font-sans text-sm italic">Em breve, a previsão do dia</p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 text-primary">
        {available ? (
          <>
            <CloudSun size={34} aria-hidden="true" />
            <div>
              <strong className="text-2xl">{data.temperature}°</strong>
              <span className="flex text-xs">
                <Droplets size={14} aria-hidden="true" />
                {data.humidity}%
              </span>
            </div>
          </>
        ) : (
          <CloudSun size={28} className="text-muted-foreground/25" strokeWidth={1.25} aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
