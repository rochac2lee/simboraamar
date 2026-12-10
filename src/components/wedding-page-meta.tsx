import { useEffect } from "react";
import { useWeddingContent } from "@/lib/use-wedding-content";

export function WeddingPageMeta({
  pageTitle,
  description,
}: {
  pageTitle: string;
  description?: string;
}) {
  const { data } = useWeddingContent();
  const couple = data?.settings.couple ?? "";
  const metaDescription = description ?? data?.settings.metaDescription ?? "";
  const title = couple ? `${pageTitle} — ${couple}` : pageTitle;

  useEffect(() => {
    document.title = title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) descriptionTag.setAttribute("content", metaDescription);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", metaDescription);
  }, [title, metaDescription]);

  return null;
}
