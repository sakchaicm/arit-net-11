"use server";

import { z } from "zod";
import { emailSchema } from "@/modules/registration/schema";

export type LoginLinkState =
  | { status: "idle" }
  | { status: "invalid"; email: string; error: string }
  | { status: "sent" };

const loginSchema = z.object({ email: z.string().max(254, "อีเมลยาวเกินกำหนด").pipe(emailSchema) });

export async function requestLoginLink(_previous: LoginLinkState, formData: FormData): Promise<LoginLinkState> {
  const raw = formData.get("email");
  const email = typeof raw === "string" ? raw : "";
  if (!email.trim()) return { status: "invalid", email, error: "กรอกอีเมล" };

  const parsed = loginSchema.safeParse({ email });
  if (!parsed.success) return { status: "invalid", email, error: parsed.error.issues[0]?.message ?? "กรอกอีเมลให้ถูกต้อง" };

  // TODO(Task 4): send magic link — look up parsed.data.email, issue a single-use token
  // (15 min attendee / 10 min other roles) and email it. Always return the same result.
  return { status: "sent" };
}
