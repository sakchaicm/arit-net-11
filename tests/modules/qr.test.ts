import { describe, expect, it } from "vitest";
import { generatePassCode, normalisePassCode } from "@/modules/qr/pass-code";
import { digestQrToken, generateQrToken, isWellFormedQrToken } from "@/modules/qr/token";

describe("pass code", () => {
  it("matches AN11-XXXX over 1000 runs", () => {
    for (let i = 0; i < 1000; i += 1) expect(generatePassCode()).toMatch(/^AN11-[23456789A-HJ-NP-Z]{4}$/);
  });

  it("normalises typed codes and rejects others", () => {
    expect(normalisePassCode("  an11-7k4m ")).toBe("AN11-7K4M");
    expect(normalisePassCode("AN11-0O1I")).toBeNull();
    expect(normalisePassCode("hello")).toBeNull();
    expect(normalisePassCode(42)).toBeNull();
  });
});

describe("token", () => {
  it("is 43 base64url chars and unique", () => {
    const token = generateQrToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateQrToken()).not.toBe(token);
  });

  it("digests to 32 deterministic bytes", () => {
    const token = generateQrToken();
    expect(digestQrToken(token)).toHaveLength(32);
    expect(digestQrToken(token).equals(digestQrToken(token))).toBe(true);
    expect(digestQrToken(token).equals(digestQrToken(generateQrToken()))).toBe(false);
  });

  it("guard flags malformed input", () => {
    expect(isWellFormedQrToken(generateQrToken())).toBe(true);
    for (const bad of ["", "hello", "a".repeat(200), "a".repeat(42) + "+", undefined, 5]) {
      expect(isWellFormedQrToken(bad)).toBe(false);
    }
  });
});
