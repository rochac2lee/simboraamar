export type AdminSectionSlug =
  | "identidade"
  | "evento"
  | "historia"
  | "pessoas"
  | "traje"
  | "convidados"
  | "fornecedores"
  | "mural";

export const ADMIN_SECTIONS: Array<{
  slug: AdminSectionSlug | null;
  label: string;
  description: string;
}> = [
  { slug: null, label: "Visão geral", description: "Acompanhe confirmações, revise recados e veja o que falta publicar." },
  { slug: "identidade", label: "Identidade e capa", description: "Defina nomes, data e as imagens que recebem seus convidados na página inicial." },
  { slug: "evento", label: "Evento", description: "Organize cerimônia, recepção e a programação do grande dia." },
  { slug: "historia", label: "História e galeria", description: "Conte a história do casal e monte a galeria de memórias." },
  { slug: "pessoas", label: "Pessoas", description: "Padrinhos, família e cortejo — cada pessoa com foto e papel." },
  { slug: "traje", label: "Traje", description: "Estilo, orientações práticas e referências visuais para os convidados." },
  { slug: "convidados", label: "Convidados", description: "Confirmações de presença, mapa de mesas e configurações do formulário." },
  { slug: "fornecedores", label: "Fornecedores", description: "Controle de pagamentos e recebimentos dos fornecedores do casamento." },
  { slug: "mural", label: "Mural e FAQ", description: "Perguntas frequentes e moderação de recados dos convidados." },
];

const sectionBySlug = new Map(
  ADMIN_SECTIONS.filter((section) => section.slug).map((section) => [section.slug!, section.label]),
);

const slugByLabel = new Map(
  ADMIN_SECTIONS.filter((section) => section.slug).map((section) => [section.label, section.slug!]),
);

export function isValidAdminSlug(slug: string) {
  return sectionBySlug.has(slug as AdminSectionSlug);
}

export function adminSectionLabelFromSlug(slug?: string) {
  if (!slug) return "Visão geral";
  return sectionBySlug.get(slug as AdminSectionSlug) ?? "Visão geral";
}

export function adminPathFromLabel(label: string): "/admin" | `/admin/${AdminSectionSlug}` {
  const slug = slugByLabel.get(label);
  return slug ? `/admin/${slug}` : "/admin";
}

export function adminPathFromSlug(slug: AdminSectionSlug | null): "/admin" | `/admin/${AdminSectionSlug}` {
  return slug ? `/admin/${slug}` : "/admin";
}

export function adminSlugFromPath(pathname: string): string | undefined {
  if (pathname === "/admin" || pathname === "/admin/") return undefined;
  const match = pathname.match(/^\/admin\/([^/]+)/);
  return match?.[1];
}

export function adminSectionDescriptionFromLabel(label: string) {
  return ADMIN_SECTIONS.find((section) => section.label === label)?.description ?? "";
}
