import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/server/auth";
import { getWeddingContent, replaceOrderedItems, updateSettings } from "@/server/content";
import { json, readJson } from "@/server/http";
import type { DressCodeColor } from "@/server/types";

export const Route = createFileRoute("/api/admin/dress-code")({
  server: {
    handlers: {
      PUT: async ({ request }) => {
        const unauthorized = await requireAdmin(request);
        if (unauthorized) return unauthorized;
        const body = await readJson<{
          title?: string;
          description?: string;
          dressCodeWomen?: string;
          dressCodeMen?: string;
          dressCodeWomenColors?: DressCodeColor[];
          dressCodeMenColors?: DressCodeColor[];
          palette?: string[];
          tips?: Array<{ text: string }>;
          images?: Array<{ url: string; objectPosition?: string | null }>;
        }>(request);

        await updateSettings({
          dressCodeTitle: body.title,
          dressCodeDescription: body.description,
          dressCodeWomen: body.dressCodeWomen,
          dressCodeMen: body.dressCodeMen,
          dressCodeWomenColors: body.dressCodeWomenColors,
          dressCodeMenColors: body.dressCodeMenColors,
          palette: body.palette,
        });

        if (body.tips) {
          await replaceOrderedItems(
            "dress_code_tips",
            body.tips.map((item) => ({ text: item.text })),
            ["text"],
          );
        }

        if (body.images) {
          await replaceOrderedItems(
            "dress_code_images",
            body.images.map((item) => ({
              url: item.url,
              object_position: item.objectPosition ?? null,
            })),
            ["url", "object_position"],
          );
        }

        const content = await getWeddingContent(true);
        return json({
          settings: content?.settings,
          dressCodeTips: content?.dressCodeTips ?? [],
          dressCodeImages: content?.dressCodeImages ?? [],
        });
      },
    },
  },
});
