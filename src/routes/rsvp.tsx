import { createFileRoute } from "@tanstack/react-router";
import { requirePageVisible } from "@/lib/require-page-visible";
import { useState } from "react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SiteShell, PageHero } from "@/components/site-shell";
import { Button } from "@/components/button";
import { PageLoading } from "@/components/page-loading";
import { WeddingPageMeta } from "@/components/wedding-page-meta";
import { submitRsvp } from "@/lib/wedding-api";
import { useWeddingContent } from "@/lib/use-wedding-content";

export const Route = createFileRoute("/rsvp")({
  beforeLoad: ({ context }) => requirePageVisible(context.queryClient, "rsvp"),
  component: Page,
});

function syncCompanionNames(previous: string[], count: number) {
  if (count > previous.length) {
    return [...previous, ...Array(count - previous.length).fill("")];
  }
  return previous.slice(0, count);
}

function Page() {
  const { data, isLoading } = useWeddingContent();
  const [step, setStep] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [attend, setAttend] = useState<"" | "yes" | "no">("");
  const [guests, setGuests] = useState(0);
  const [companionNames, setCompanionNames] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const maxCompanions = data?.settings.rsvpMaxCompanions ?? 5;
  const copy = data?.settings.publicCopy.rsvp;

  function updateGuests(value: number) {
    setGuests(value);
    setCompanionNames((previous) => syncCompanionNames(previous, value));
  }

  function updateCompanionName(index: number, value: string) {
    setCompanionNames((previous) => previous.map((name, i) => (i === index ? value : name)));
  }

  function selectAttend(value: "yes" | "no") {
    setAttend(value);
    setError("");
    if (value === "no") {
      updateGuests(0);
    }
  }

  async function confirm() {
    const name = guestName.trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR");
    if (name.length < 2 || name.length > 100) {
      setError("Informe seu nome completo.");
      return;
    }

    if (attend !== "yes" && attend !== "no") {
      setError("Selecione se você poderá comparecer.");
      return;
    }

    const attending = attend === "yes";
    let normalizedCompanionNames: string[] = [];

    if (attending && guests > 0) {
      normalizedCompanionNames = companionNames.map((companion) =>
        companion.trim().replace(/\s+/g, " ").toLocaleUpperCase("pt-BR"),
      );
      if (normalizedCompanionNames.length !== guests || normalizedCompanionNames.some((companion) => companion.length < 2)) {
        setError("Informe o nome completo de cada criança.");
        return;
      }
    }

    setSubmitting(true);
    setError("");
    try {
      await submitRsvp({
        guestName: name,
        attending,
        companions: attending ? guests : 0,
        companionNames: attending ? normalizedCompanionNames : [],
        menuOption: null,
      });
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a confirmação. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) return <PageLoading />;

  const nameError = guestName.trim().length > 0 && guestName.trim().length < 2;

  return (
    <SiteShell>
      {copy ? <WeddingPageMeta pageTitle={copy.heroTitle} description={copy.heroCopy} /> : null}
      <PageHero eyebrow={copy?.heroEyebrow ?? ""} title={copy?.heroTitle ?? "Confirme sua presença"} copy={copy?.heroCopy ?? ""} />
      <main className="mx-auto max-w-2xl px-5 py-16">
        <Reveal>
        <div className="mb-10 flex items-center justify-center gap-3">
          {[0, 1].map((x) => <span key={x} className={`h-2.5 w-16 rounded-full ${x <= step ? "bg-primary" : "bg-muted"}`} />)}
        </div>
        <div className="border border-border bg-background p-6 sm:p-10">
          {step === 0 ? (
            <div>
              <p className="text-xs uppercase text-primary">Confirmação de presença</p>
              <h2 className="mt-3 font-sans text-3xl">Você estará conosco?</h2>
              <p className="mt-3 text-sm text-muted-foreground">Confirme sua presença até 09 de dezembro de 2026.</p>
              <label className="mt-8 block text-sm font-medium" htmlFor="guest">Nome completo</label>
              <input
                id="guest"
                maxLength={100}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ex.: JOÃO PEDRO"
                className="mt-2 h-12 w-full border border-input bg-background px-4 uppercase outline-none focus:border-primary"
              />
              {nameError ? <p className="mt-2 text-sm text-destructive">Digite ao menos 2 caracteres.</p> : null}
              <div className="mt-7 grid grid-cols-2 gap-3">
                {[["yes", "Sim, com alegria"], ["no", "Não poderei ir"]].map(([v, l]) => (
                  <button key={v} type="button" onClick={() => selectAttend(v as "yes" | "no")} className={`min-h-14 border px-4 text-sm ${attend === v ? "border-primary bg-secondary" : "border-border"}`}>{l}</button>
                ))}
              </div>
              {attend === "yes" ? (
                <div className="mt-8 min-w-0">
                  <p className="text-sm font-medium">Crianças</p>
                  <div className="mt-3 flex w-full min-w-0 items-center justify-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      aria-label="Diminuir crianças"
                      disabled={guests <= 0}
                      onClick={() => updateGuests(Math.max(0, guests - 1))}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-input bg-background text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <div className="flex min-w-0 items-center gap-2">
                      <span id="companions" className="text-2xl font-semibold tabular-nums">{guests}</span>
                      <span className="text-sm text-muted-foreground">{guests === 1 ? "criança" : "crianças"}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Aumentar crianças"
                      disabled={guests >= maxCompanions}
                      onClick={() => updateGuests(Math.min(maxCompanions, guests + 1))}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-input bg-background text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  {guests > 0 ? (
                    <div className="mt-6 space-y-4">
                      {companionNames.map((companion, index) => (
                        <div key={index}>
                          <label className="block text-sm font-medium" htmlFor={`companion-${index}`}>
                            Nome da criança {index + 1}
                          </label>
                          <input
                            id={`companion-${index}`}
                            maxLength={100}
                            value={companion}
                            onChange={(e) => updateCompanionName(index, e.target.value)}
                            placeholder="Ex.: JOÃO PEDRO"
                            className="mt-2 h-12 w-full border border-input bg-background px-4 uppercase outline-none focus:border-primary"
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
              <div className="mt-10 flex justify-end">
                <Button type="button" onClick={confirm} disabled={submitting || guestName.trim().length < 2 || attend === ""}>
                  {submitting ? "Salvando..." : "Confirmar"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <Check className="mx-auto text-primary" size={40} />
              <h2 className="mt-5 font-sans text-3xl uppercase">Obrigado, {guestName.trim()}!</h2>
              <p className="mt-4 text-muted-foreground">{data?.settings.rsvpSuccessMessage}</p>
            </div>
          )}
        </div>
        </Reveal>
      </main>
    </SiteShell>
  );
}
