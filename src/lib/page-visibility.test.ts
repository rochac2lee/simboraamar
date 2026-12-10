import { describe, expect, it } from "vitest";
import { isPageVisible, parsePageVisibility } from "@/lib/page-visibility";

describe("page visibility", () => {
  it("parses stored flags", () => {
    expect(parsePageVisibility({ historia: false, pessoas: false })).toEqual({
      historia: false,
      casamento: true,
      pessoas: false,
      traje: true,
      rsvp: true,
      mural: true,
    });
  });

  it("hides disabled routes from navigation checks", () => {
    const visibility = parsePageVisibility({ historia: false });
    expect(isPageVisible(visibility, "/historia")).toBe(false);
    expect(isPageVisible(visibility, "/casamento")).toBe(true);
  });
});
