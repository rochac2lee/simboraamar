import { describe, expect, it } from "vitest";
import { imagePositionWithYOffset } from "@/lib/image-position";

describe("imagePositionWithYOffset", () => {
  it("adds a vertical offset to the saved focal point", () => {
    expect(imagePositionWithYOffset("50% 40%", 14)).toBe("50% 54%");
  });

  it("clamps the result within 0-100", () => {
    expect(imagePositionWithYOffset("50% 95%", 14)).toBe("50% 100%");
  });
});
