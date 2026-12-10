import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";
import { DEFAULT_PAGE_VISIBILITY } from "@/lib/page-visibility";
import { defaultPublicCopy } from "@/lib/public-copy";

if (typeof window !== "undefined") {
  Object.defineProperty(window, "scrollTo", {
    writable: true,
    value: () => {},
  });
}

const weddingPayload = {
  settings: {
    couple: "Marina & Rafael",
    dateIso: "2027-05-22T16:00:00-03:00",
    dateLabel: "22 de maio de 2027",
    locationLabel: "Curitiba, PR",
    metaDescription: "Todos os detalhes para celebrar este dia conosco.",
    publicCopy: defaultPublicCopy(),
    welcome: "Vamos celebrar o amor.",
    dressCodeTitle: "Esporte fino",
    dressCodeDescription: "Elegância leve.",
    dressCodeWomen: "Vestidos longos nas cores: rosa claro, lilás, terracota ou mostarda.",
    dressCodeMen: "Esporte fino nas cores: cinza, bege, branco ou azul marinho.",
    dressCodeWomenColors: [
      { name: "Rosa claro", hex: "#F2B8C6" },
      { name: "Lilás", hex: "#B8A9D4" },
      { name: "Terracota", hex: "#D4845F" },
      { name: "Mostarda", hex: "#C9A227" },
    ],
    dressCodeMenColors: [
      { name: "Cinza", hex: "#8A8A88" },
      { name: "Bege", hex: "#D4C4A8" },
      { name: "Branco", hex: "#FFFFFF" },
      { name: "Azul marinho", hex: "#1E3A5F" },
    ],
    published: true,
    palette: ["bg-swatch-1"],
    heroImageUrl: null,
    heroObjectPosition: null,
    storyImageUrl: null,
    storyObjectPosition: null,
    chapelImageUrl: null,
    chapelObjectPosition: null,
    receptionImageUrl: null,
    receptionObjectPosition: null,
    ceremony: { name: "Capela", time: "16:00", address: "São Roque", lat: -23.5, lng: -47.1 },
    reception: { name: "Villa", time: "18:30", address: "São Roque", lat: -23.5, lng: -47.1 },
    pageVisibility: DEFAULT_PAGE_VISIBILITY,
    rsvpMaxCompanions: 5,
    rsvpMenuOptions: ["carne"],
    rsvpSuccessMessage: "Obrigado!",
  },
  schedule: [],
  storyChapters: [],
  galleryImages: [],
  people: [],
  dressCodeTips: [],
  dressCodeImages: [],
  travelItems: [],
  messages: [],
  faq: [
    {
      id: 1,
      question: "Com quem falar sobre dúvidas de última hora?",
      answer: "Cleber: (41) 99209-6998",
      sortOrder: 1,
    },
  ],
};

vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
  const url = String(input);
  if (url.includes("/api/wedding")) {
    return new Response(JSON.stringify(weddingPayload), { status: 200 });
  }
  return new Response(JSON.stringify({}), { status: 404 });
});

if (typeof window !== "undefined") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });
}
