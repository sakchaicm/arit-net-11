import { randomInt } from "node:crypto";

/** No 0/1/I/O so a code read aloud or typed from a printout is not ambiguous. */
export const passCodeAlphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const passCodePattern = /^AN11-[23456789A-HJ-NP-Z]{4}$/;

export function generatePassCode(): string {
  let suffix = "";
  for (let i = 0; i < 4; i += 1) suffix += passCodeAlphabet[randomInt(passCodeAlphabet.length)];
  return `AN11-${suffix}`;
}

/** Canonical form of a manually typed code (trim + upper-case), or null if it cannot be a pass code. */
export function normalisePassCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.trim().toUpperCase();
  return passCodePattern.test(code) ? code : null;
}
