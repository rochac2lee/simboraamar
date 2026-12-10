import { createFileRoute } from "@tanstack/react-router";
import { requirePageVisible } from "@/lib/require-page-visible";
import { useState } from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown, Heart } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SiteShell, PageHero } from "@/components/site-shell";
import { Button } from "@/components/button";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { submitMessage } from "@/lib/wedding-api";
import { useWeddingContent } from "@/lib/use-wedding-content";
import { useQueryClient } from "@tanstack/react-query";
import { TextWithWhatsAppLinks } from "@/lib/linkify-whatsapp";

export const Route = createFileRoute("/mural")({
  beforeLoad: ({ context }) => requirePageVisible(context.queryClient, "mural"),
  component: Page,
});

function Page() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useWeddingContent();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2 || text.trim().length < 5) return;
    try {
      await submitMessage(name.trim(), text.trim());
      setName("");
      setText("");
      setOk(true);
      await queryClient.invalidateQueries({ queryKey: ["wedding-content"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível enviar o recado.");
    }
  }

  if (isLoading) return <PageLoading />;
  if (isError || !data) return <SiteShell><PageLoading message="Conteúdo indisponível no momento." /></SiteShell>;

  const copy = data.settings.publicCopy.mural;
  const visibleMessages = data.messages.filter((message) => message.text.trim().length > 0);

  return (
    <SiteShell>
      <WeddingPageMeta pageTitle={copy.heroTitle} description={copy.heroCopy} />
      <PageHero eyebrow={copy.heroEyebrow} title={copy.heroTitle} copy={copy.heroCopy} />
      <main className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <Reveal>
        <section className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <form onSubmit={send} className="bg-secondary p-7 sm:p-9">
            <h2 className="font-sans text-2xl">{copy.formTitle}</h2>
            <label htmlFor="author" className="mt-6 block text-sm">Seu nome</label>
            <input id="author" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-12 w-full border border-input bg-background px-4" />
            <label htmlFor="message" className="mt-5 block text-sm">Mensagem</label>
            <textarea id="message" required minLength={5} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} className="mt-2 min-h-32 w-full border border-input bg-background p-4" />
            <Button className="mt-5" type="submit">Enviar recado <Heart size={15} /></Button>
            {ok && <p className="mt-3 text-sm text-primary">Recado enviado e aguardando moderação.</p>}
            {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          </form>
          <div className="space-y-4">
            {visibleMessages.map((message, index) => (
              <Reveal key={message.id} delay={Math.min(index * 60, 240)}>
              <blockquote className="border-l-2 border-primary bg-background p-6">
                <p className="font-sans text-xl italic">“{message.text.trim()}”</p>
                {message.author.trim() ? (
                  <cite className="mt-4 block text-xs not-italic uppercase text-muted-foreground">— {message.author.trim()}</cite>
                ) : null}
              </blockquote>
              </Reveal>
            ))}
          </div>
        </section>
        </Reveal>
        <Reveal>
        <section className="mx-auto mt-24 max-w-3xl">
          <p className="text-center text-xs uppercase text-primary">{copy.faqEyebrow}</p>
          <h2 className="mt-3 text-center font-sans text-4xl">{copy.faqTitle}</h2>
          <Accordion.Root type="single" collapsible className="mt-10">
            {data.faq.map((item, i) => (
              <Accordion.Item value={String(i)} key={item.id} className="border-t border-border">
                <Accordion.Header>
                  <Accordion.Trigger className="group grid w-full grid-cols-[1fr_auto] items-center py-5 text-left font-semibold">
                    {item.question}
                    <ChevronDown className="transition group-data-[state=open]:rotate-180" size={18} />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="pb-6 pr-10 text-sm leading-6 text-muted-foreground">
                  <TextWithWhatsAppLinks text={item.answer} />
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </section>
        </Reveal>
      </main>
    </SiteShell>
  );
}
