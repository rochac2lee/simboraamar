import { Link } from "@tanstack/react-router";
import { DEFAULT_PAGE_VISIBILITY } from "@/lib/page-visibility";
import { Building2, PartyPopper } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { GoogleMap } from "@/components/google-map";
import { useWeddingContent } from "@/lib/use-wedding-content";
import type { MapVenue } from "@/lib/google-maps-url";

type WeddingDetailsProps = {
  data: NonNullable<ReturnType<typeof useWeddingContent>["data"]>;
};

function Place({ type, time, venue }: { type: string; time: string; venue: MapVenue }) {
  return (
    <article className="min-w-0 border-t border-border py-8">
      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <div className="text-primary" aria-hidden="true">{type === "Cerimônia" ? <Building2 size={30} /> : <PartyPopper size={30} />}</div>
        <div className="min-w-0">
          <p className="text-xs uppercase text-muted-foreground">{type} · {time}</p>
          <h3 className="mt-1 font-sans text-2xl">{venue.name}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{venue.address}</p>
        </div>
      </div>
      <div className="mt-6 overflow-hidden">
        <GoogleMap ceremony={venue} className="h-64 sm:h-80" />
      </div>
    </article>
  );
}

export function WeddingDetails({ data }: WeddingDetailsProps) {
  const { settings, schedule } = data;
  const copy = settings.publicCopy.casamento;
  return (
    <>
        <Reveal>
          <Place type="Cerimônia" time={settings.ceremony.time} venue={settings.ceremony} />
        </Reveal>
        <Reveal delay={80}>
          <Place type="Recepção" time={settings.reception.time} venue={settings.reception} />
        </Reveal>
        <Reveal>
        <section className="min-w-0 pt-12 pb-0">
          <div>
            <p className="text-xs uppercase text-primary">{copy.scheduleEyebrow}</p>
            <h2 className="mt-3 font-sans text-3xl">{copy.scheduleTitle}</h2>
            <div className="mt-8 border-l border-primary/40 pl-6">
              {schedule.map((item) => (
                <div className="relative pb-7" key={item.id}>
                  <i className="absolute -left-[29px] top-1 h-2 w-2 rounded-full bg-primary" />
                  <strong className="block text-sm">{item.time}</strong>
                  <p className="mt-1 font-medium text-foreground">{item.title}</p>
                  {item.description ? (
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  ) : null}
                </div>
              ))}
            </div>
            {(settings.pageVisibility ?? DEFAULT_PAGE_VISIBILITY).rsvp ? (
              <div className="mt-8 flex justify-center">
                <Link to="/rsvp" className="inline-flex items-center justify-center rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground">
                  Confirmar presença
                </Link>
              </div>
            ) : null}
          </div>
        </section>
        </Reveal>
    </>
  );
}
