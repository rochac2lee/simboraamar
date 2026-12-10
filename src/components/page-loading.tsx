type PageLoadingProps = {
  /** Visible message for error or info states. */
  message?: string;
  /** Screen-reader label for the loading spinner. */
  label?: string;
  variant?: "site" | "admin";
};

export function PageLoading({
  message,
  label = "Carregando conteúdo",
  variant = "site",
}: PageLoadingProps) {
  const surface = variant === "admin" ? "bg-admin text-foreground" : "bg-background text-foreground";

  if (message) {
    return (
      <div className={`flex min-h-[40vh] items-center justify-center px-5 ${surface}`}>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-dvh w-full items-center justify-center ${surface}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="sr-only">{label}</span>
      <div
        className="size-10 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
        aria-hidden="true"
      />
    </div>
  );
}
