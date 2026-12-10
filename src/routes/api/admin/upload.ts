import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { json, readJson } from "@/server/http";
import { createUploadTarget, isStorageConfigured, uploadBuffer } from "@/server/storage";

export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;

        const contentType = request.headers.get("content-type") ?? "";

        if (contentType.includes("application/json")) {
          const body = await readJson<{ filename?: string; contentType?: string }>(request);
          const target = await createUploadTarget(body.filename ?? "upload.jpg", body.contentType ?? "application/octet-stream");
          if (!target.available) {
            return json({ available: false, error: "Upload indisponível. Configure as variáveis S3/B2." }, { status: 503 });
          }
          return json({
            available: true,
            uploadUrl: target.uploadUrl,
            publicUrl: target.publicUrl,
            key: target.key,
          });
        }

        if (!isStorageConfigured()) {
          return json({ available: false, error: "Upload indisponível. Configure as variáveis S3/B2." }, { status: 503 });
        }

        const form = await request.formData();
        const file = form.get("file");
        if (!(file instanceof File)) {
          return json({ error: "Arquivo inválido" }, { status: 400 });
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const uploaded = await uploadBuffer(file.name, file.type || "application/octet-stream", buffer);
        return json({ available: true, publicUrl: uploaded.publicUrl, key: uploaded.key });
      },
    },
  },
});
