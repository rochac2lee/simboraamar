export type PublicCopy = {
  home: {
    heroEyebrow: string;
    countdownIntro: string;
    storyEyebrow: string;
    storyTitle: string;
    venueEyebrow: string;
    venueTitle: string;
    highlightTitle: string;
    highlightCopy: string;
    storyImageAlt: string;
    ceremonyImageAlt: string;
  };
  historia: {
    heroEyebrow: string;
    heroTitle: string;
    heroCopy: string;
    galleryTitle: string;
  };
  casamento: {
    heroTitle: string;
    heroCopy: string;
    scheduleEyebrow: string;
    scheduleTitle: string;
  };
  pessoas: {
    heroEyebrow: string;
    heroTitle: string;
    heroCopy: string;
  };
  traje: {
    tipsEyebrow: string;
    tipsTitle: string;
    paletteLabel: string;
    heroImageAlt: string;
  };
  mural: {
    heroEyebrow: string;
    heroTitle: string;
    heroCopy: string;
    formTitle: string;
    faqEyebrow: string;
    faqTitle: string;
  };
  rsvp: {
    heroEyebrow: string;
    heroTitle: string;
    heroCopy: string;
  };
};

export function defaultPublicCopy(): PublicCopy {
  return {
    home: {
      heroEyebrow: "Vamos nos casar",
      countdownIntro: "Faltam apenas",
      storyEyebrow: "",
      storyTitle: "",
      venueEyebrow: "Onde estaremos",
      venueTitle: "O grande dia",
      highlightTitle: "Curitiba nos espera",
      highlightCopy: "Reunimos endereços, rotas e sugestões para você aproveitar cada momento com tranquilidade.",
      storyImageAlt: "",
      ceremonyImageAlt: "Local da cerimônia",
    },
    historia: {
      heroEyebrow: "",
      heroTitle: "Nossa história",
      heroCopy: "",
      galleryTitle: "Nossas memórias",
    },
    casamento: {
      heroTitle: "O casamento",
      heroCopy: "Tudo o que você precisa saber para chegar, celebrar e aproveitar cada instante.",
      scheduleEyebrow: "Programa",
      scheduleTitle: "O ritmo do nosso dia",
    },
    pessoas: {
      heroEyebrow: "Ao nosso lado",
      heroTitle: "Pessoas especiais",
      heroCopy: "Aqueles que seguraram nossas mãos em tantos capítulos estarão bem perto no nosso sim.",
    },
    traje: {
      tipsEyebrow: "",
      tipsTitle: "",
      paletteLabel: "",
      heroImageAlt: "",
    },
    mural: {
      heroEyebrow: "Com carinho",
      heroTitle: "Mural de recados",
      heroCopy: "Palavras que guardaremos para sempre e respostas para deixar tudo mais fácil.",
      formTitle: "Deixe sua mensagem",
      faqEyebrow: "Antes de perguntar",
      faqTitle: "Dúvidas frequentes",
    },
    rsvp: {
      heroEyebrow: "Sua presença",
      heroTitle: "Confirme sua presença",
      heroCopy: "Conte para a gente se poderá celebrar conosco.",
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const PRESERVE_EMPTY_KEYS = new Set([
  "home.storyEyebrow",
  "home.storyTitle",
  "home.storyImageAlt",
  "historia.heroCopy",
  "traje.tipsEyebrow",
  "traje.tipsTitle",
  "traje.paletteLabel",
  "traje.heroImageAlt",
]);

function mergeSection<T extends Record<string, string>>(
  defaults: T,
  stored: unknown,
  section: string,
): T {
  if (!isRecord(stored)) return defaults;
  const next = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = stored[key as string];
    if (typeof value !== "string") continue;
    const path = `${section}.${String(key)}`;
    if (PRESERVE_EMPTY_KEYS.has(path) || value.trim()) {
      next[key] = value;
    }
  }
  return next;
}

export function mergePublicCopy(stored: unknown): PublicCopy {
  const defaults = defaultPublicCopy();
  if (!isRecord(stored)) return defaults;
  return {
    home: mergeSection(defaults.home, stored.home, "home"),
    historia: mergeSection(defaults.historia, stored.historia, "historia"),
    casamento: mergeSection(defaults.casamento, stored.casamento, "casamento"),
    pessoas: mergeSection(defaults.pessoas, stored.pessoas, "pessoas"),
    traje: mergeSection(defaults.traje, stored.traje, "traje"),
    mural: mergeSection(defaults.mural, stored.mural, "mural"),
    rsvp: mergeSection(defaults.rsvp, stored.rsvp, "rsvp"),
  };
}
