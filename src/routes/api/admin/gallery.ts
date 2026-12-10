import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getWeddingContent, replaceOrderedItems } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/gallery")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{ images: Array<{ url: string; caption?: string; objectPosition?: string | null }> }>(request);
        await replaceOrderedItems(
          "gallery_images",
          body.images.map((item) => ({
            url: item.url,
            caption: item.caption ?? "",
            object_position: item.objectPosition ?? null,
          })),
          ["url", "caption", "object_position"],
        );
        const content = await getWeddingContent(true);
        return json({ galleryImages: content?.galleryImages ?? [] });
      },
    },
  },
});
