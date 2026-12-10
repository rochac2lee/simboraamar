export type MapVenue = {
  name: string;
  lat: number;
  lng: number;
  address: string;
};

export function googleMapsSearchUrl(venue: Pick<MapVenue, "lat" | "lng" | "address">) {
  const query = venue.address?.trim()
    ? encodeURIComponent(venue.address)
    : `${venue.lat},${venue.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function googleMapsEmbedUrl(venue: Pick<MapVenue, "lat" | "lng" | "address">) {
  const query = venue.address?.trim()
    ? encodeURIComponent(venue.address)
    : `${venue.lat},${venue.lng}`;
  return `https://maps.google.com/maps?q=${query}&hl=pt&z=15&output=embed`;
}

export function getGoogleMapsBrowserKey() {
  const key = import.meta.env["VITE_GOOGLE_MAPS_API_KEY"]
    ?? import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
  return typeof key === "string" ? key.trim() : "";
}
