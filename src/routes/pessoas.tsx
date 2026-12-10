import { createFileRoute } from "@tanstack/react-router";
import { requirePageVisible } from "@/lib/require-page-visible";
import { Heart } from "lucide-react";
import { SectionComingSoon } from "@/components/section-coming-soon";
import { Reveal } from "@/components/reveal";
import { SiteShell, PageHero } from "@/components/site-shell";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { WeddingImage } from "@/components/wedding-image";
import { useWeddingContent } from "@/lib/use-wedding-content";
import type { Person } from "@/lib/wedding-types";

export const Route = createFileRoute("/pessoas")({
  beforeLoad: ({ context }) => requirePageVisible(context.queryClient, "pessoas"),
  component: Page,
});

function personHasContent(person: Person) {
  return Boolean(
    person.name.trim()
    || person.role.trim()
    || person.description.trim()
    || person.photoUrl?.trim(),
  );
}

function Page() {
  const { data, isLoading, isError } = useWeddingContent();
  if (isLoading) return <PageLoading />;
  if (isError || !data) return <SiteShell><PageLoading message="Conteúdo indisponível no momento." /></SiteShell>;

  const copy = data.settings.publicCopy.pessoas;
  const people = data.people.filter(personHasContent);

  return (
    <SiteShell>
      <WeddingPageMeta pageTitle={copy.heroTitle} description={copy.heroCopy} />
      <PageHero eyebrow={copy.heroEyebrow} title={copy.heroTitle} copy={copy.heroCopy} />
      <main className="min-w-0 overflow-x-hidden">
        {people.length === 0 ? (
          <SectionComingSoon message="Em breve apresentaremos as pessoas especiais do nosso dia." />
        ) : (
          <div className="mx-auto grid max-w-7xl gap-px bg-border px-5 py-20 lg:px-8 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person, index) => (
              <Reveal key={person.id} delay={Math.min(index * 70, 280)}>
              <article className="bg-background p-8 text-center">
                {person.photoUrl ? (
                  <WeddingImage src={person.photoUrl} alt={person.name} objectPosition={person.photoObjectPosition} className="mx-auto h-20 w-20 rounded-full object-cover" />
                ) : (
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-secondary font-sans text-xl text-primary">
                    {person.name.split(" ").filter((x) => x !== "&").map((x) => x.charAt(0)).join("").slice(0, 2)}
                  </div>
                )}
                <p className="mt-5 text-xs uppercase text-primary">{person.role}</p>
                <h2 className="mt-2 font-sans text-2xl">{person.name}</h2>
                <Heart size={14} className="mx-auto my-4 text-primary" />
                <p className="text-sm leading-6 text-muted-foreground">{person.description}</p>
              </article>
              </Reveal>
            ))}
          </div>
        )}
      </main>
    </SiteShell>
  );
}
