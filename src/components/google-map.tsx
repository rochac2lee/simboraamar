import { useEffect, useId, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import {
  getGoogleMapsBrowserKey,
  googleMapsEmbedUrl,
  googleMapsSearchUrl,
  type MapVenue,
} from "@/lib/google-maps-url";

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, options: object) => {
          addListener: (event: string, handler: () => void) => void;
        };
        Marker: new (options: object) => unknown;
      };
    };
  }
}

type VenueMapProps = {
  ceremony: MapVenue;
  reception?: MapVenue;
  className?: string;
  showAddress?: boolean;
};

function MapEmbed({ venue, className }: { venue: MapVenue; className?: string }) {
  const mapsUrl = googleMapsSearchUrl(venue);

  return (
    <a
      href={mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative block overflow-hidden bg-muted ${className ?? ""}`}
      aria-label={`Abrir ${venue.name} no Google Maps`}
    >
      <iframe
        title={`Mapa de ${venue.name}`}
        src={googleMapsEmbedUrl(venue)}
        className="pointer-events-none h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <span className="absolute inset-0 bg-foreground/0 transition group-hover:bg-foreground/5" aria-hidden="true" />
    </a>
  );
}

function InteractiveMap({
  ceremony,
  reception,
  className,
}: {
  ceremony: MapVenue;
  reception?: MapVenue;
  className?: string;
}) {
  const mapId = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const mapsUrl = googleMapsSearchUrl(ceremony);

  useEffect(() => {
    const key = getGoogleMapsBrowserKey();
    if (!key) {
      setFailed(true);
      return;
    }

    const centerLat = reception ? (ceremony.lat + reception.lat) / 2 : ceremony.lat;
    const centerLng = reception ? (ceremony.lng + reception.lng) / 2 : ceremony.lng;
    const callbackName = `initWeddingMap_${mapId}`;

    const initMap = () => {
      if (!ref.current || !window.google) return;
      const map = new window.google.maps.Map(ref.current, {
        center: { lat: centerLat, lng: centerLng },
        zoom: reception ? 14 : 15,
        clickableIcons: false,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      });
      new window.google.maps.Marker({
        map,
        position: { lat: ceremony.lat, lng: ceremony.lng },
        title: ceremony.name,
      });
      if (reception) {
        new window.google.maps.Marker({
          map,
          position: { lat: reception.lat, lng: reception.lng },
          title: reception.name,
        });
      }
      map.addListener("click", () => {
        window.open(mapsUrl, "_blank", "noopener,noreferrer");
      });
    };

    (window as unknown as Record<string, () => void>)[callbackName] = initMap;

    if (window.google) {
      initMap();
      return;
    }

    const channel = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"];
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=${callbackName}${channel ? `&channel=${channel}` : ""}`;
    script.async = true;
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);

    return () => {
      delete (window as unknown as Record<string, unknown>)[callbackName];
    };
  }, [ceremony.lat, ceremony.lng, ceremony.name, reception?.lat, reception?.lng, reception?.name, mapId, mapsUrl]);

  if (failed) {
    return <MapEmbed venue={ceremony} className={className} />;
  }

  return (
    <div
      ref={ref}
      className={`cursor-pointer bg-muted ${className ?? ""}`}
      role="link"
      tabIndex={0}
      aria-label={`Abrir ${ceremony.name} no Google Maps`}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.open(mapsUrl, "_blank", "noopener,noreferrer");
        }
      }}
    />
  );
}

export function GoogleMap({ ceremony, reception, className, showAddress = false }: VenueMapProps) {
  const hasJsKey = Boolean(getGoogleMapsBrowserKey());
  const heightClass = className ?? "h-64 sm:h-72";

  return (
    <div className="overflow-hidden bg-background">
      {hasJsKey ? (
        <InteractiveMap ceremony={ceremony} reception={reception} className={`w-full ${heightClass}`} />
      ) : (
        <MapEmbed venue={ceremony} className={`w-full ${heightClass}`} />
      )}
      {showAddress ? (
        <a
          href={googleMapsSearchUrl(ceremony)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2 border-t border-border/60 px-4 py-3 text-sm text-muted-foreground transition hover:text-primary"
        >
          <MapPin size={15} className="mt-0.5 shrink-0 text-primary/70" aria-hidden="true" />
          <span>{ceremony.address}</span>
        </a>
      ) : null}
    </div>
  );
}
