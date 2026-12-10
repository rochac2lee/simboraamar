/**
 * @vitest-environment node
 */
import { QueryClient } from "@tanstack/react-query";
import { isRedirect } from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PAGE_VISIBILITY } from "@/lib/page-visibility";
import type { WeddingContent } from "@/lib/wedding-types";

const getWeddingContent = vi.fn<() => Promise<WeddingContent | null>>();

vi.mock("@/server/content", () => ({
  getWeddingContent: () => getWeddingContent(),
}));

vi.mock("@/lib/wedding-api", () => ({
  fetchWeddingContent: vi.fn(() => {
    throw new Error("fetchWeddingContent must not run in server-side guard tests");
  }),
}));

import { requirePageVisible } from "@/lib/require-page-visible";
import { weddingContentQueryFn } from "@/lib/wedding-content-query";

function minimalContent(pageVisibility: Partial<typeof DEFAULT_PAGE_VISIBILITY>): WeddingContent {
  return {
    settings: {
      couple: "A & B",
      dateIso: "2026-12-10",
      dateLabel: "10 de dezembro",
      locationLabel: "Local",
      welcome: "",
      ceremony: { name: "", time: "", address: "", lat: 0, lng: 0 },
      reception: { name: "", time: "", address: "", lat: 0, lng: 0 },
      heroImageUrl: null,
      storyImageUrl: null,
      chapelImageUrl: null,
      heroObjectPosition: null,
      storyObjectPosition: null,
      chapelObjectPosition: null,
      rsvpSuccessMessage: "",
      pageVisibility: { ...DEFAULT_PAGE_VISIBILITY, ...pageVisibility },
      publicCopy: {} as WeddingContent["settings"]["publicCopy"],
    },
    schedule: [],
    storyChapters: [],
    galleryImages: [],
    people: [],
    faq: [],
    messages: [],
    dressCodeTips: [],
    dressCodeImage: null,
    travelItems: [],
  };
}

describe("requirePageVisible (server runtime)", () => {
  beforeEach(() => {
    getWeddingContent.mockReset();
  });

  it("loads wedding content via getWeddingContent without relative fetch", async () => {
    getWeddingContent.mockResolvedValue(minimalContent({ historia: true }));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    await expect(requirePageVisible(queryClient, "historia")).resolves.toBeUndefined();
    expect(getWeddingContent).toHaveBeenCalledTimes(1);
  });

  it("does not call global fetch with a relative URL on the server", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    getWeddingContent.mockResolvedValue(minimalContent({ casamento: true }));

    await weddingContentQueryFn();

    expect(getWeddingContent).toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("redirects to home when the page is disabled", async () => {
    getWeddingContent.mockResolvedValue(minimalContent({ historia: false, pessoas: false }));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    await expect(requirePageVisible(queryClient, "historia")).rejects.toSatisfy((error) => isRedirect(error));
  });
});
