import { createFileRoute } from "@tanstack/react-router";
import { requirePageVisible } from "@/lib/require-page-visible";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SiteShell, PageHero } from "@/components/site-shell";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { useWeddingContent } from "@/lib/use-wedding-content";
import { WeddingImage } from "@/components/wedding-image";
import type { DressCodeColor } from "@/lib/wedding-types";

export const Route = createFileRoute("/traje")({
  beforeLoad: ({ context }) => requirePageVisible(context.queryClient, "traje"),
  component: Page,
});

function DressIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3.5 8.5 7h7L12 3.5ZM7 7.5l-2 13.5h14L17 7.5H7Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M9.5 7.5 12 4.5 14.5 7.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

function BowTieIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 11.5v6M8.5 8.5 12 11.5l3.5-3M8.5 15.5 12 11.5l3.5 4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 7.5 8.5 11 5.5 14.5M18.5 7.5 15.5 11l3 3.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function isLightSwatch(hex: string) {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return false;
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 235;
}

function DressCodeSwatches({ colors }: { colors: DressCodeColor[] }) {
  if (colors.length === 0) return null;

  return (
    <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-5 sm:gap-x-5">
      {colors.map((color) => (
        <li key={`${color.name}-${color.hex}`} className="flex min-w-[3.75rem] max-w-[5rem] flex-col items-center gap-2">
          <span
            className={`h-10 w-10 shrink-0 rounded-full border shadow-sm ${isLightSwatch(color.hex) ? "border-border" : "border-black/10"}`}
            style={{ backgroundColor: color.hex }}
          />
          <span className="text-center text-[11px] leading-tight text-muted-foreground">{color.name}</span>
        </li>
      ))}
    </ul>
  );
}

function GenderDressCodeCard({
  title,
  icon,
  copy,
  colors,
}: {
  title: string;
  icon: ReactNode;
  copy: string;
  colors: DressCodeColor[];
}) {
  return (
    <article className="border-l-2 border-primary bg-secondary p-7 sm:p-9">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-background/70 text-primary">{icon}</span>
        <h2 className="font-sans text-xl uppercase tracking-wide text-primary">{title}</h2>
      </div>
      <p className="mt-4 whitespace-pre-line leading-7 text-muted-foreground">{copy}</p>
      <DressCodeSwatches colors={colors} />
    </article>
  );
}

function Page() {
  const { data, isLoading, isError } = useWeddingContent();
  if (isLoading) return <PageLoading />;
  if (isError || !data) return <SiteShell><PageLoading message="Conteúdo indisponível no momento." /></SiteShell>;

  const copy = data.settings.publicCopy.traje;
  const dressImage = data.dressCodeImages.find((image) => image.url.trim());
  const tips = data.dressCodeTips.filter((tip) => tip.text.trim());
  const palette = data.settings.palette.filter((color) => color.trim());
  const dressCodeWomen = data.settings.dressCodeWomen.trim();
  const dressCodeMen = data.settings.dressCodeMen.trim();
  const womenColors = data.settings.dressCodeWomenColors;
  const menColors = data.settings.dressCodeMenColors;
  const styleTitle = data.settings.dressCodeTitle.trim();
  const heroTitle = styleTitle || "Dress code";
  const heroEyebrow = styleTitle ? "Dress code" : "";
  const heroCopy = data.settings.dressCodeDescription.trim();

  const hasImage = Boolean(dressImage);
  const hasTips = tips.length > 0;
  const hasPalette = palette.length > 0;
  const hasTipsBlock = hasTips || hasPalette;
  const hasGenderBlocks = Boolean(dressCodeWomen || dressCodeMen);
  const hasBody = hasImage || hasTipsBlock || hasGenderBlocks;

  return (
    <SiteShell>
      <WeddingPageMeta pageTitle="Traje" description={heroCopy || undefined} />
      <PageHero eyebrow={heroEyebrow} title={heroTitle} copy={heroCopy} />
      {hasBody ? (
        <main className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          {hasGenderBlocks ? (
            <Reveal>
            <section className="grid gap-6 md:grid-cols-2">
              {dressCodeWomen ? (
                <GenderDressCodeCard
                  title="Damas"
                  icon={<DressIcon className="h-5 w-5" />}
                  copy={dressCodeWomen}
                  colors={womenColors}
                />
              ) : null}
              {dressCodeMen ? (
                <GenderDressCodeCard
                  title="Cavalheiros"
                  icon={<BowTieIcon className="h-5 w-5" />}
                  copy={dressCodeMen}
                  colors={menColors}
                />
              ) : null}
            </section>
            </Reveal>
          ) : null}

          {hasImage || hasTipsBlock ? (
            <Reveal>
            <section
              className={[
                "grid gap-12",
                hasImage && hasTipsBlock ? "md:grid-cols-2 md:items-center" : "",
                hasGenderBlocks ? "mt-12" : "",
              ].filter(Boolean).join(" ")}
            >
              {hasImage ? (
                <WeddingImage
                  src={dressImage!.url}
                  loading="lazy"
                  width={720}
                  height={904}
                  alt={copy.heroImageAlt || ""}
                  objectPosition={dressImage!.objectPosition}
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : null}

              {hasTipsBlock ? (
                <div>
                  {copy.tipsEyebrow ? <p className="text-xs uppercase text-primary">{copy.tipsEyebrow}</p> : null}
                  {copy.tipsTitle ? (
                    <h2 className={`font-sans text-3xl ${copy.tipsEyebrow ? "mt-3" : ""}`}>{copy.tipsTitle}</h2>
                  ) : null}
                  {hasTips ? (
                    <ul className={`space-y-5 ${copy.tipsEyebrow || copy.tipsTitle ? "mt-8" : ""}`}>
                      {tips.map((tip) => (
                        <li key={tip.id} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                          <Check className="mt-1 shrink-0 text-primary" size={17} />
                          {tip.text.trim()}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {hasPalette ? (
                    <div className={hasTips || copy.tipsTitle || copy.tipsEyebrow ? "mt-10" : ""}>
                      {copy.paletteLabel ? (
                        <p className="mb-3 text-xs uppercase text-muted-foreground">{copy.paletteLabel}</p>
                      ) : null}
                      <div className="flex flex-wrap gap-3">
                        {palette.map((color) => (
                          <span key={color} className={`h-12 w-12 rounded-full border border-border ${color}`} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>
            </Reveal>
          ) : null}
        </main>
      ) : null}
    </SiteShell>
  );
}
