import { useQuery } from "@tanstack/react-query";
import { weddingContentQueryFn } from "@/lib/wedding-content-query";

export function useWeddingContent() {
  return useQuery({
    queryKey: ["wedding-content"],
    queryFn: weddingContentQueryFn,
    staleTime: 60_000,
  });
}
