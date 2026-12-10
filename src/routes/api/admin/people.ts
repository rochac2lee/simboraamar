import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { deletePerson, getWeddingContent, replaceOrderedItems, upsertPerson } from "@/server/content";
import { json, readJson } from "@/server/http";

export const Route = createFileRoute("/api/admin/people")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{
          items?: Array<{ id?: number; name: string; role: string; description: string; photoUrl?: string | null; photoObjectPosition?: string | null }>;
          person?: { id?: number; name: string; role: string; description: string; photoUrl?: string | null; photoObjectPosition?: string | null; sortOrder: number };
          deleteId?: number;
        }>(request);

        if (body.deleteId) {
          await deletePerson(body.deleteId);
        } else if (body.person) {
          await upsertPerson(body.person);
        } else if (body.items) {
          await replaceOrderedItems(
            "people",
            body.items.map((item) => ({
              name: item.name,
              role: item.role,
              description: item.description,
              photo_url: item.photoUrl ?? null,
              photo_object_position: item.photoObjectPosition ?? null,
            })),
            ["name", "role", "description", "photo_url", "photo_object_position"],
          );
        }

        const content = await getWeddingContent(true);
        return json({ people: content?.people ?? [] });
      },
    },
  },
});
