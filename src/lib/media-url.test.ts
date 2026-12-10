import { describe, expect, it } from "vitest";
import { resolveMediaSrc } from "@/lib/media-url";

describe("resolveMediaSrc", () => {
  it("returns string URLs as-is", () => {
    expect(resolveMediaSrc("/assets/hero.jpg")).toBe("/assets/hero.jpg");
    expect(resolveMediaSrc("https://cdn.example.com/photo.jpg")).toBe("https://cdn.example.com/photo.jpg");
  });

  it("unwraps Vite default exports", () => {
    expect(resolveMediaSrc({ default: "/assets/hero.jpg" })).toBe("/assets/hero.jpg");
  });

  it("rejects invalid values", () => {
    expect(resolveMediaSrc(null)).toBe("");
    expect(resolveMediaSrc(undefined)).toBe("");
    expect(resolveMediaSrc("")).toBe("");
    expect(resolveMediaSrc({})).toBe("");
  });
});
