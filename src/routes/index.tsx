import { createFileRoute, Link } from "@tanstack/react-router";
import { HeroParallaxLayer } from "@/components/hero-parallax-layer";
import { Reveal } from "@/components/reveal";
import { SiteShell } from "@/components/site-shell";
import { Countdown } from "@/components/countdown";
import { WeddingDetails } from "@/components/wedding-details";
import { Weather } from "@/components/weather";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { useWeddingContent } from "@/lib/use-wedding-content";
import { WeddingImage } from "@/components/wedding-image";
import { DEFAULT_PAGE_VISIBILITY } from "@/lib/page-visibility";
import { defaultImages } from "@/lib/default-images";
import { imagePositionWithYOffset } from "@/lib/image-position";

const HERO_DESKTOP_FOCAL_Y_OFFSET = 26;

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data, isLoading, isError } = useWeddingContent();
  if (isLoading) return <PageLoading />;
  if (isError || !data) return <SiteShell><PageLoading message="Conteúdo indisponível no momento." /></SiteShell>;

  const { settings } = data;
  const copy = settings.publicCopy.home;
  const hasStoryHeading = Boolean(copy.storyEyebrow.trim() || copy.storyTitle.trim());
  const hero = settings.heroImageUrl ?? defaultImages.hero;
  const story = settings.storyImageUrl ?? defaultImages.story;
  const heroLine = [settings.dateLabel, settings.locationLabel].filter(Boolean).join(" — ");
  const pageVisibility = settings.pageVisibility ?? DEFAULT_PAGE_VISIBILITY;
  const heroObjectPositionDesktop = imagePositionWithYOffset(settings.heroObjectPosition, HERO_DESKTOP_FOCAL_Y_OFFSET);

  return (
    <SiteShell>
      <WeddingPageMeta pageTitle="Nosso casamento" />
      <main>
        <div className="max-lg:flex max-lg:min-h-[calc(100svh-4.5rem)] max-lg:flex-col">
          <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden lg:min-h-[72svh] lg:flex-none">
            <WeddingImage src={hero} alt={`${settings.couple}`} width={1440} height={1808} objectPosition={settings.heroObjectPosition} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover lg:hidden" />
            <HeroParallaxLayer className="absolute inset-0 hidden overflow-hidden lg:block">
              <WeddingImage src={hero} alt="" width={1440} height={1808} objectPosition={heroObjectPositionDesktop} fetchPriority="high" decoding="async" className="absolute inset-0 h-[112%] w-full max-w-none -translate-y-[6%] object-cover" />
            </HeroParallaxLayer>
            <div className="absolute inset-0 bg-hero-overlay" />
            <div className="relative mx-auto flex w-full min-h-0 max-w-7xl flex-1 flex-col items-center justify-end px-5 lg:px-8 pb-8 text-center text-on-image sm:pb-10 lg:pb-20">
              <p className="hero-fade-in mb-2 text-xs uppercase lg:mb-4">{copy.heroEyebrow}</p>
              <h1 className="hero-fade-in hero-fade-in-delay-1 font-couple text-5xl sm:text-7xl">{settings.couple}</h1>
              {heroLine ? <p className="hero-fade-in hero-fade-in-delay-2 mt-3 text-sm uppercase lg:mt-5">{heroLine}</p> : null}
              {pageVisibility.rsvp ? (
                <Link to="/rsvp" className="hero-fade-in hero-fade-in-delay-3 mt-5 rounded-full bg-background px-7 py-3 text-sm font-semibold text-foreground lg:mt-8">Confirmar presença</Link>
              ) : null}
            </div>
          </section>
          <Reveal>
            <section className="paper-edge relative z-10 -mt-4 shrink-0 bg-background px-5 py-6 lg:py-12">
              <div className="mx-auto max-w-4xl">
                <p className="mb-4 text-center font-sans text-xl italic lg:mb-6">{copy.countdownIntro}</p>
                <Countdown dateIso={settings.dateIso} />
              </div>
            </section>
          </Reveal>
        </div>
        <section id="o-grande-dia" className="scroll-mt-20 bg-secondary pt-20 pb-8">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Reveal>
              <div className="mb-10 text-center">
                <p className="text-xs uppercase text-primary">{copy.venueEyebrow}</p>
                <h2 className="mt-3 font-sans text-4xl">{copy.venueTitle}</h2>
              </div>
            </Reveal>
            <WeddingDetails data={data} />
          </div>
        </section>
        <section className={`mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:items-center lg:px-8 ${hasStoryHeading ? "pt-20 pb-12" : "pt-10 pb-12"}`}>
          <Reveal className="md:col-span-2">
            <p className="text-xs uppercase text-primary">Nossa história</p>
            <h2 className="mt-3 font-sans text-4xl">Sobre nós</h2>
          </Reveal>
          <Reveal>
          <WeddingImage src={story} loading="lazy" width={1600} height={1008} alt={copy.storyImageAlt || ""} objectPosition={settings.storyObjectPosition} className="aspect-[4/3] w-full object-cover" />
          </Reveal>
          <Reveal delay={80}>
          <div className="md:px-10">
            {copy.storyEyebrow ? <p className="text-xs uppercase text-primary">{copy.storyEyebrow}</p> : null}
            {copy.storyTitle ? (
              <h2 className={`font-sans text-4xl ${copy.storyEyebrow ? "mt-3" : ""}`}>{copy.storyTitle}</h2>
            ) : null}
            <p className={`whitespace-pre-line leading-7 text-muted-foreground ${copy.storyEyebrow || copy.storyTitle ? "mt-5" : ""}`}>{settings.welcome}</p>
          </div>
          </Reveal>
        </section>
        <section className="pb-20">
          <Reveal>
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Weather locationLabel={settings.locationLabel} />
          </div>
          </Reveal>
        </section>
      </main>
    </SiteShell>
  );
}
