import { useEffect, useRef, useState, type DragEvent } from "react";
import { Trash2, Upload } from "lucide-react";
import { useAdminConfirmDelete } from "@/components/admin-confirm-delete";
import { AdminFocalPointModal } from "@/components/admin-focal-point-modal";
import { AdminField } from "@/components/admin-list-editor";
import focalAdjustIcon from "@/assets/focal-adjust-icon.svg";
import { imagePositionStyle } from "@/lib/image-position";
import { resolveMediaSrc } from "@/lib/media-url";

export type AdminMediaAspect = "hero" | "story" | "chapel" | "gallery" | "person" | "dress";

const aspectClass: Record<AdminMediaAspect, string> = {
  hero: "aspect-[16/10] min-h-40 w-full",
  story: "aspect-[4/3] w-full",
  chapel: "aspect-[16/9] w-full",
  gallery: "aspect-[3/4] min-h-48 w-full",
  person: "mx-auto aspect-square h-28 w-28 rounded-full",
  dress: "aspect-[4/5] w-full max-w-xs",
};

type AdminMediaFieldProps = {
  label: string;
  imageUrl?: string | null;
  objectPosition?: string | null;
  aspect: AdminMediaAspect;
  caption?: string;
  captionLabel?: string;
  compact?: boolean;
  onCaptionChange?: (value: string) => void;
  onImageUrlChange: (url: string | null) => void;
  onObjectPositionChange: (value: string) => void;
  onUploadFile: (file: File) => Promise<void>;
};

export function AdminMediaField({
  label,
  imageUrl,
  objectPosition,
  aspect,
  caption,
  captionLabel = "Legenda",
  compact = false,
  onCaptionChange,
  onImageUrlChange,
  onObjectPositionChange,
  onUploadFile,
}: AdminMediaFieldProps) {
  const { confirmDelete } = useAdminConfirmDelete();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [focalOpen, setFocalOpen] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const customPreviewUrl = resolveMediaSrc(imageUrl ?? localPreview);
  const hasCustomImage = Boolean(imageUrl);
  const positionStyle = imagePositionStyle(objectPosition);

  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (imageUrl && localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
  }, [imageUrl, localPreview]);

  async function pickFile(file: File | undefined) {
    if (!file || uploading) return;
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setUploading(true);
    setUploadError("");
    try {
      await onUploadFile(file);
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      setLocalPreview(null);
      setUploadError(error instanceof Error ? error.message : "Falha no upload.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void pickFile(event.dataTransfer.files?.[0]);
  }

  const frameClass = aspectClass[aspect];
  const isRound = aspect === "person";

  const btnClass = compact
    ? "inline-flex min-h-8 items-center gap-1 rounded-full border border-primary/25 bg-background px-2.5 text-[11px] font-semibold text-primary transition hover:bg-secondary disabled:opacity-50"
    : "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/25 bg-background px-3 text-xs font-semibold text-primary transition hover:bg-secondary disabled:opacity-50";

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`font-medium text-foreground ${compact ? "text-xs" : "text-sm"}`}>{label}</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className={btnClass}
          >
            <Upload size={compact ? 12 : 14} aria-hidden="true" />
            {hasCustomImage ? "Substituir" : "Enviar"}
          </button>
          {hasCustomImage ? (
            <button
              type="button"
              onClick={() => setFocalOpen(true)}
              className={btnClass}
            >
              <img src={focalAdjustIcon} alt="" className="h-3.5 w-3.5" />
              {compact ? "Foco" : "Ajustar ponto focal"}
            </button>
          ) : null}
          {hasCustomImage ? (
            <button
              type="button"
              onClick={() =>
                confirmDelete({
                  title: "Remover imagem?",
                  description: `Tem certeza que deseja remover a imagem de "${label}"? Salve a seção para aplicar a alteração no site.`,
                  onConfirm: () => onImageUrlChange(null),
                })
              }
              className={`${btnClass} border-border text-destructive`}
            >
              <Trash2 size={compact ? 12 : 14} aria-hidden="true" />
              {!compact ? "Remover" : null}
            </button>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => void pickFile(event.target.files?.[0])}
      />

      <div
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer overflow-hidden rounded-lg border border-dashed transition-colors ${
          dragOver ? "border-primary bg-secondary/30" : "border-input bg-admin-surface hover:border-primary/40 hover:bg-secondary/20"
        } ${isRound ? "mx-auto w-fit p-2" : compact ? "p-2" : "p-3"}`}
      >
        <div className={`relative ${frameClass}`}>
          {customPreviewUrl ? (
            <img
              src={customPreviewUrl}
              loading="lazy"
              alt=""
              className={`absolute inset-0 h-full w-full object-cover ${isRound ? "rounded-full" : ""}`}
              style={positionStyle}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <Upload className="h-10 w-10 text-muted-foreground/50" strokeWidth={1.5} aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      {uploadError ? <p className="text-xs text-destructive">{uploadError}</p> : null}

      {onCaptionChange ? (
        <AdminField label={captionLabel} value={caption ?? ""} onChange={onCaptionChange} />
      ) : null}

      {customPreviewUrl && hasCustomImage ? (
        <AdminFocalPointModal
          open={focalOpen}
          imageSrc={customPreviewUrl}
          key={customPreviewUrl}
          aspect={aspect}
          value={objectPosition}
          onClose={() => setFocalOpen(false)}
          onSave={(next) => {
            onObjectPositionChange(next);
            setFocalOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
