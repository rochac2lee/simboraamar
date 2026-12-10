import { describe, expect, it } from "vitest";
import { assertValidGuestName, parseRsvpSubmitBody } from "./rsvp-validation";

describe("rsvp validation", () => {
  it("accepts a valid payload", () => {
    expect(parseRsvpSubmitBody({
      guestName: "joão pedro",
      attending: true,
      companions: 1,
      companionNames: ["maria silva"],
      menuOption: null,
    })).toEqual({
      guestName: "JOÃO PEDRO",
      attending: true,
      companions: 1,
      companionNames: ["MARIA SILVA"],
      menuOption: null,
    });
  });

  it("rejects control characters in guest name", () => {
    expect(() => assertValidGuestName("Ana\u0000Silva")).toThrow();
    expect(assertValidGuestName("joão pedro")).toBe("JOÃO PEDRO");
  });

  it("rejects extra payload fields", () => {
    expect(() => parseRsvpSubmitBody({
      guestName: "Ana Silva",
      attending: false,
      companions: 0,
      dietaryNotes: "gluten",
    })).toThrow();
  });

  it("forces companions to zero when not attending", () => {
    expect(parseRsvpSubmitBody({
      guestName: "Ana Silva",
      attending: false,
      companions: 2,
      companionNames: ["Carlos"],
    })).toEqual({
      guestName: "ANA SILVA",
      attending: false,
      companions: 0,
      companionNames: [],
      menuOption: null,
    });
  });

  it("requires companion names when companions are present", () => {
    expect(() => parseRsvpSubmitBody({
      guestName: "Ana Silva",
      attending: true,
      companions: 2,
      companionNames: ["Carlos Mendes"],
    })).toThrow();
  });

  it("rejects companion names when there are no companions", () => {
    expect(() => parseRsvpSubmitBody({
      guestName: "Ana Silva",
      attending: true,
      companions: 0,
      companionNames: ["Carlos Mendes"],
    })).toThrow();
  });
});
