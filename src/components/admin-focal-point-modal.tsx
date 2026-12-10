import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, X } from "lucide-react";
import type { AdminMediaAspect } from "@/components/admin-media-field";
import focalHandle from "@/assets/focal-point-handle.svg";
import { Button } from "@/components/button";
import { DEFAULT_FOCAL, formatImagePosition, parseImagePosition } from "@/lib/image-position";
import { resolveMediaSrc } from "@/lib/media-url";

const HANDLE_SIZE = 80;
const HINT_VISIBLE_MS = 2300;

type PreviewPreset = {
  desktopClass: string;
  mobileClass: string;
  desktopLabel: string;
  mobileLabel: string;
  round?: boolean;
};

const PREVIEW_BY_ASPECT: Record<AdminMediaAspect, PreviewPreset> = {
  hero: {
    desktopClass: "aspect-[16/10]",
    mobileClass: "aspect-[9/14]",
    desktopLabel: "Desktop",
    mobileLabel: "Mobile",
  },
  story: {
    desktopClass: "aspect-[4/3]",
    mobileClass: "aspect-[3/4]",
    desktopLabel: "Desktop",
    mobileLabel: "Mobile",
  },
  chapel: {
    desktopClass: "aspect-[16/9]",
    mobileClass: "aspect-[4/5]",
    desktopLabel: "Desktop",
    mobileLabel: "Mobile",
  },
  gallery: {
    desktopClass: "aspect-[3/4]",
    mobileClass: "aspect-[3/4]",
    desktopLabel: "Grade",
    mobileLabel: "Detalhe",
  },
  person: {
    desktopClass: "aspect-square",
    mobileClass: "aspect-square",
    desktopLabel: "Foto",
    mobileLabel: "Miniatura",
    round: true,
  },
  dress: {
    desktopClass: "aspect-[4/5]",
    mobileClass: "aspect-[4/5]",
    desktopLabel: "Referência",
    mobileLabel: "Miniatura",
  },
};

type AdminFocalPointModalProps = {
  open: boolean;
  imageSrc: string;
  aspect: AdminMediaAspect;
  value?: string | null;
  onClose: () => void;
  onSave: (value: string) => void;
};

function FocalPreview({
  imageSrc,
  focalX,
  focalY,
  aspectClass,
  round,
}: {
  imageSrc: string;
  focalX: number;
  focalY: number;
  aspectClass: string;
  round?: boolean;
}) {
  return (
    <img
      src={imageSrc}
      alt=""
      loading="eager"
      decoding="async"
      className={`block w-full object-cover ${aspectClass} ${round ? "rounded-full" : "rounded-md"}`}
      style={{ objectPosition: `${focalX}% ${focalY}%` }}
    />
  );
}

export function AdminFocalPointModal({
  open,
  imageSrc,
  aspect,
  value,
  onClose,
  onSave,
}: AdminFocalPointModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const resolvedSrc = resolveMediaSrc(imageSrc);
  const initial = parseImagePosition(value);
  const [draftX, setDraftX] = useState(initial.x);
  const [draftY, setDraftY] = useState(initial.y);
  const [showHint, setShowHint] = useState(false);
  const [dragging, setDragging] = useState(false);
  const preset = PREVIEW_BY_ASPECT[aspect];

  useEffect(() => {
    if (!open) return;
    const parsed = parseImagePosition(value);
    setDraftX(parsed.x);
    setDraftY(parsed.y);
    setShowHint(true);
    const timer = window.setTimeout(() => setShowHint(false), HINT_VISIBLE_MS);
    dialogRef.current?.focus();
    return () => window.clearTimeout(timer);
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const updateFromPointer = useCallback((clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setDraftX(Math.min(100, Math.max(0, x)));
    setDraftY(Math.min(100, Math.max(0, y)));
    setShowHint(false);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    function onMove(event: PointerEvent) {
      updateFromPointer(event.clientX, event.clientY);
    }
    function onUp() {
      setDragging(false);
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, updateFromPointer]);

  function startDrag(event: React.PointerEvent) {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
  }

  function onStagePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    updateFromPointer(event.clientX, event.clientY);
    startDrag(event);
  }

  if (!open || !resolvedSrc) return null;

  const modal = (
    <div className="fixed inset-0 z-[200] flex items-end justify-center p-0 sm:items-center sm:p-4" role="presentation">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 bg-foreground/50 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="focal-modal-title"
        tabIndex={-1}
        className="relative z-10 flex max-h-[100dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-border bg-admin-surface shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-border bg-secondary/50 px-4 py-4 sm:px-6">
          <h2 id="focal-modal-title" className="text-base font-semibold sm:text-lg">
            Ajuste ponto focal
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-background hover:text-foreground"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:flex-row sm:gap-5 sm:p-6">
          <div className="relative shrink-0 sm:w-[min(100%,20.5rem)]">
            <div className="rounded-xl border border-border bg-admin-surface p-3 sm:p-4">
              <div
                ref={stageRef}
                className="relative mx-auto aspect-[4/3] w-full max-w-sm min-h-[12rem] cursor-crosshair overflow-hidden rounded-lg border border-border/80 bg-muted touch-none select-none"
                style={{ touchAction: "none" }}
                onPointerDown={onStagePointerDown}
              >
                <img
                  src={resolvedSrc}
                  alt=""
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 block h-full w-full object-cover"
                  style={{ objectPosition: `${draftX}% ${draftY}%` }}
                />
                <button
                  type="button"
                  aria-label="Arrastar ponto focal"
                  className="absolute z-10 touch-none"
                  style={{
                    left: `calc(${draftX}% - ${HANDLE_SIZE / 2}px)`,
                    top: `calc(${draftY}% - ${HANDLE_SIZE / 2}px)`,
                    width: HANDLE_SIZE,
                    height: HANDLE_SIZE,
                    cursor: dragging ? "grabbing" : "grab",
                    touchAction: "none",
                  }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    startDrag(event);
                  }}
                >
                  <img src={focalHandle} alt="" className="pointer-events-none h-20 w-20 max-w-none" />
                </button>
              </div>
            </div>

            {showHint ? (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-x-4 bottom-3 rounded-lg bg-foreground/85 px-4 py-3 text-center text-xs font-medium text-background shadow-lg sm:inset-x-6"
              >
                Arraste o círculo ou toque na imagem para ajustar o foco no desktop e mobile.
              </div>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 rounded-xl border border-border bg-admin-surface p-4 sm:p-5">
            <p className="mb-4 text-center text-sm font-medium text-muted-foreground">Pré-visualização</p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="w-full max-w-[17rem] sm:max-w-[13.5rem]">
                <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {preset.desktopLabel}
                </p>
                <div className="overflow-hidden rounded-lg border border-border bg-admin-surface p-1 shadow-sm">
                  <FocalPreview
                    imageSrc={resolvedSrc}
                    focalX={draftX}
                    focalY={draftY}
                    aspectClass={preset.desktopClass}
                    round={preset.round}
                  />
                </div>
              </div>
              <div className="w-full max-w-[7.5rem]">
                <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {preset.mobileLabel}
                </p>
                <div className="overflow-hidden rounded-lg border border-border bg-admin-surface p-1 shadow-sm">
                  <FocalPreview
                    imageSrc={resolvedSrc}
                    focalX={draftX}
                    focalY={draftY}
                    aspectClass={preset.mobileClass}
                    round={preset.round}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex shrink-0 flex-col gap-4 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={() => {
              setDraftX(DEFAULT_FOCAL.x);
              setDraftY(DEFAULT_FOCAL.y);
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-foreground"
          >
            <RotateCcw size={18} aria-hidden="true" />
            Resetar ponto focal
          </button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-full border border-border bg-background px-6 text-foreground hover:bg-secondary"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() => onSave(formatImagePosition(draftX, draftY))}
              className="min-h-11 rounded-full px-6"
            >
              Salvar ponto focal
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
