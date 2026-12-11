"use server";

import { z } from "zod";
import { readRegistrationStatus } from "@/modules/registration/repository";
import { emailSchema } from "@/modules/registration/schema";
import { getRegistrationDatabaseUrl } from "@/modules/registration/settings";

export type LookupState =
  | { status: "idle" | "not-found" | "unavailable" }
  | { status: "invalid"; errors: { reference?: string; email?: string } }
  | { status: "found"; result: NonNullable<Awaited<ReturnType<typeof readRegistrationStatus>>> };

const referenceSchema = z.string().trim().toLowerCase().pipe(z.uuidv4("กรอกเลขอ้างอิง 36 ตัวอักษรจากหน้าส่งรายการ"));

export async function lookupRegistrationStatus(_state: LookupState, data: FormData): Promise<LookupState> {
  const reference = referenceSchema.safeParse(data.get("reference") ?? "");
  const email = emailSchema.safeParse(data.get("email") ?? "");

  if (!reference.success || !email.success) {
    return {
      status: "invalid",
      errors: {
        reference: reference.success ? undefined : reference.error.issues[0].message,
        email: email.success ? undefined : "กรอกอีเมลที่ใช้ส่งรายการให้ถูกต้อง",
      },
    };
  }

  const databaseUrl = getRegistrationDatabaseUrl();
  if (!databaseUrl) return { status: "unavailable" };

  try {
    const result = await readRegistrationStatus(databaseUrl, reference.data, email.data);
    return result ? { status: "found", result } : { status: "not-found" };
  } catch {
    console.error("Could not look up ARIT NET 11 registration status.");
    return { status: "unavailable" };
  }
}
