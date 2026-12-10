import { createFileRoute } from "@tanstack/react-router";
import { requirePageVisible } from "@/lib/require-page-visible";
import { useState } from "react";
import { X } from "lucide-react";
import { SectionComingSoon } from "@/components/section-coming-soon";
import { Reveal } from "@/components/reveal";
import { SiteShell, PageHero } from "@/components/site-shell";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { useWeddingContent } from "@/lib/use-wedding-content";
import { WeddingImage } from "@/components/wedding-image";
import type { GalleryImage, StoryChapter } from "@/lib/wedding-types";

export const Route = createFileRoute("/historia")({
  beforeLoad: ({ context }) => requirePageVisible(context.queryClient, "historia"),
  component: Page,
});

function chapterHasContent(chapter: StoryChapter) {
  return Boolean(chapter.year.trim() || chapter.title.trim() || chapter.description.trim());
}

function galleryImageHasContent(image: GalleryImage) {
  return Boolean(image.url.trim());
}

function Page() {
  const { data, isLoading, isError } = useWeddingContent();
  const [open, setOpen] = useState<string | null>(null);
  if (isLoading) return <PageLoading />;
  if (isError || !data) return <SiteShell><PageLoading message="Conteúdo indisponível no momento." /></SiteShell>;

  const copy = data.settings.publicCopy.historia;
  const heroEyebrow = copy.heroEyebrow || data.settings.couple.replace(" & ", " + ");
  const storyChapters = data.storyChapters.filter(chapterHasContent);
  const galleryImages = data.galleryImages.filter(galleryImageHasContent);
  const hasContent = storyChapters.length > 0 || galleryImages.length > 0;

  return (
    <SiteShell>
      <WeddingPageMeta pageTitle="Nossa história" description={copy.heroCopy} />
      <PageHero eyebrow={heroEyebrow} title={copy.heroTitle} copy={copy.heroCopy} />
      <main className="min-w-0 overflow-x-hidden">
        {!hasContent ? (
          <SectionComingSoon message="Estamos escrevendo nossa história por aqui." />
        ) : (
          <>
            {storyChapters.length > 0 ? (
              <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
                {storyChapters.map((moment, index) => (
                  <Reveal key={moment.id} delay={Math.min(index * 70, 280)}>
                  <article className="grid gap-4 border-t border-border py-10 sm:grid-cols-[120px_1fr]">
                    <span className="font-sans text-2xl text-primary">{moment.year}</span>
                    <div className="min-w-0">
                      <h2 className="font-sans text-2xl">{moment.title}</h2>
                      <p className="mt-3 max-w-xl leading-7 text-muted-foreground">{moment.description}</p>
                    </div>
                  </article>
                  </Reveal>
                ))}
              </section>
            ) : null}
            {galleryImages.length > 0 ? (
              <section className="bg-secondary py-20">
                <div className="mx-auto max-w-7xl min-w-0 px-5 lg:px-8">
                  <Reveal>
                  <h2 className="mb-8 text-center font-sans text-4xl">{copy.galleryTitle}</h2>
                  </Reveal>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {galleryImages.map((image, i) => (
                      <Reveal key={`${image.id}-${image.url}`} delay={Math.min(i * 50, 300)}>
                      <button
                        type="button"
                        onClick={() => setOpen(image.url)}
                        aria-label={`Ampliar foto ${i + 1}`}
                        className={i % 3 === 0 ? "row-span-2" : ""}
                      >
                        <WeddingImage
                          src={image.url}
                          loading="lazy"
                          width={700}
                          height={900}
                          alt={image.caption || `Memória ${i + 1}`}
                          objectPosition={image.objectPosition}
                          className="h-full min-h-52 w-full object-cover"
                        />
                      </button>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
            ) : null}
          </>
        )}
        {open && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] grid place-items-center bg-overlay p-5" onClick={() => setOpen(null)}>
            <button aria-label="Fechar foto" className="absolute right-6 top-6 text-on-image" onClick={() => setOpen(null)}><X /></button>
            <img src={open} alt="Foto ampliada" className="max-h-[85vh] max-w-full object-contain" />
          </div>
        )}
      </main>
    </SiteShell>
  );
}
