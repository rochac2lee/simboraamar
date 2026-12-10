import { Sparkles } from "lucide-react";

export function SectionComingSoon({ message }: { message: string }) {
  return (
    <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:py-28">
      <div className="mx-auto mb-6 flex items-center justify-center gap-3 text-primary/40">
        <span className="h-px w-10 bg-border sm:w-12" aria-hidden="true" />
        <Sparkles size={20} strokeWidth={1.25} aria-hidden="true" />
        <span className="h-px w-10 bg-border sm:w-12" aria-hidden="true" />
      </div>
      <p className="font-sans text-2xl italic text-foreground">Em breve</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{message}</p>
    </section>
  );
}
