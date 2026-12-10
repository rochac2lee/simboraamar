import { describe, expect, it } from "vitest";
import { parseBrazilianPhoneLinks } from "@/lib/linkify-whatsapp";

describe("parseBrazilianPhoneLinks", () => {
  it("detects a formatted Brazilian mobile number", () => {
    const parts = parseBrazilianPhoneLinks("Cleber: (41) 99209-6998");
    expect(parts).toEqual([
      { type: "text", value: "Cleber: " },
      { type: "phone", value: "(41) 99209-6998", waDigits: "5541992096998" },
    ]);
  });

  it("keeps surrounding text intact", () => {
    const parts = parseBrazilianPhoneLinks("Fale com a noiva pelo (41) 99209-6998 após as 18h.");
    expect(parts[0]).toEqual({ type: "text", value: "Fale com a noiva pelo " });
    expect(parts[1]).toEqual({ type: "phone", value: "(41) 99209-6998", waDigits: "5541992096998" });
    expect(parts[2]).toEqual({ type: "text", value: " após as 18h." });
  });
});
