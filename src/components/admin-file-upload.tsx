import { useRef, useState, type DragEvent } from "react";
import { Upload } from "lucide-react";

type AdminFileUploadProps = {
  label: string;
  accept?: string;
  currentLabel?: string;
  onFileSelect: (file: File) => void;
};

export function AdminFileUpload({ label, accept = "image/*", currentLabel, onFileSelect }: AdminFileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function pickFile(file: File | undefined) {
    if (!file) return;
    setSelectedName(file.name);
    onFileSelect(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    pickFile(event.dataTransfer.files?.[0]);
  }

  const displayName = selectedName ?? currentLabel;

  return (
    <div>
      <span className="mb-2 block text-xs font-semibold text-muted-foreground">{label}</span>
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
        className={`cursor-pointer rounded-md border border-dashed px-4 py-6 text-center transition-colors sm:px-6 ${
          dragOver
            ? "border-primary bg-secondary/30"
            : "border-input bg-admin-surface hover:border-primary/50 hover:bg-secondary/20"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(event) => pickFile(event.target.files?.[0])}
        />
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-background text-primary">
          <Upload size={18} aria-hidden="true" />
        </div>
        <p className="mt-3 text-sm font-medium text-foreground">Arraste um arquivo ou toque para escolher</p>
        <p className="mt-1 text-xs text-muted-foreground">Imagens JPG, PNG ou WEBP</p>
        {displayName ? (
          <p className="mt-4 truncate text-xs font-semibold text-primary" title={displayName}>
            Arquivo selecionado: {displayName}
          </p>
        ) : (
          <p className="mt-4 text-xs text-muted-foreground">Nenhum arquivo selecionado</p>
        )}
      </div>
    </div>
  );
}
