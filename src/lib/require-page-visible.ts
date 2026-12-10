import type { QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import type { PageVisibilityKey } from "@/lib/page-visibility";
import { weddingContentQueryFn } from "@/lib/wedding-content-query";

export async function requirePageVisible(queryClient: QueryClient, page: PageVisibilityKey) {
  const data = await queryClient.ensureQueryData({
    queryKey: ["wedding-content"],
    queryFn: weddingContentQueryFn,
  });
  if (!data.settings.pageVisibility[page]) {
    throw redirect({ to: "/" });
  }
}
