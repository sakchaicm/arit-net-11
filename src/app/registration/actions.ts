"use server";

import { getPrivacyNotice } from "@/content/site";
import { saveRegistration } from "@/modules/registration/repository";
import { registrationErrors, registrationSubmissionSchema, type FieldErrors } from "@/modules/registration/schema";
import { getRegistrationSettings } from "@/modules/registration/settings";

export type SubmissionResult =
  | { status: "submitted"; reference: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "closed" | "notice-changed" | "conflict" | "unavailable" };

export async function submitRegistration(input: unknown): Promise<SubmissionResult> {
  const settings = getRegistrationSettings();
  if (!settings) return { status: "closed" };

  const parsed = registrationSubmissionSchema.safeParse(input);
  if (!parsed.success) return { status: "invalid", errors: registrationErrors(parsed.error) };

  const notice = await getPrivacyNotice();
  if (parsed.data.noticeVersion !== notice.version) return { status: "notice-changed" };

  try {
    return await saveRegistration(settings.databaseUrl, parsed.data);
  } catch {
    console.error("Could not save ARIT NET 11 registration.");
    return { status: "unavailable" };
  }
}
