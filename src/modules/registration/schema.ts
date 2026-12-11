import { z } from "zod";
import { universities, universityShortPrefix } from "@/config/universities";

/** Group mode: rows per submission (FR-REG-08). */
export const maxParticipants = 50;

export const prefixOptions = [
  { value: "นาย", label: "นาย" },
  { value: "นาง", label: "นาง" },
  { value: "นางสาว", label: "นางสาว" },
  { value: "อื่น ๆ", label: "อื่น ๆ" },
] as const;

export const dietOptions = [
  { value: "normal", label: "ปกติ" },
  { value: "vegetarian", label: "มังสวิรัติ" },
  { value: "halal", label: "ฮาลาล" },
  { value: "allergy", label: "แพ้อาหาร" },
] as const;

/** Organizer-configurable list (spec: `attendee_types`); seeded with the existing values until confirmed. */
export const attendeeTypes = [
  { value: "staff_member", label: "บุคลากร" },
  { value: "executive", label: "ผู้บริหาร" },
  { value: "guest", label: "ผู้ได้รับเชิญ" },
] as const;

/** 9 มทร. in Thai alphabetical order (as on /about), then `อื่น ๆ`. */
const thaiCollator = new Intl.Collator("th");
export const universityOptions = [
  ...[...universities]
    .sort((a, b) => thaiCollator.compare(a.name, b.name))
    .map(({ code, name }) => ({ value: code, label: `${universityShortPrefix}${name}` })),
  { value: "OTHER", label: "อื่น ๆ" },
];

export const phoneMessage = "กรอกหมายเลขโทรศัพท์ 10 หลัก";

const text = (max: number) => z.string().trim().max(max, `กรอกไม่เกิน ${max} ตัวอักษร`);
const requiredText = (message: string, max: number) => text(max).min(1, message);
const choice = <T extends string>(values: readonly T[], message: string) =>
  z.string().refine((value): value is T => (values as readonly string[]).includes(value), message);

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("กรอกอีเมลให้ถูกต้อง").max(254, "อีเมลยาวเกินกำหนด"));

const phoneSchema = z
  .string()
  .max(40, phoneMessage)
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^0\d{9}$/, phoneMessage));

/** Step ① fields for one attendee (same fields per row in group mode). */
export const participantSchema = z.object({
  prefix: choice(prefixOptions.map(({ value }) => value), "เลือกคำนำหน้า"),
  firstNameTh: requiredText("กรอกชื่อ", 150),
  lastNameTh: requiredText("กรอกนามสกุล", 150),
  fullNameEn: requiredText("กรอกชื่อ–นามสกุล ภาษาอังกฤษ", 200),
  email: emailSchema,
  phone: phoneSchema,
  universityCode: choice(universityOptions.map(({ value }) => value), "เลือกมหาวิทยาลัย"),
  organization: requiredText("กรอกหน่วยงาน", 255),
  position: text(255),
  attendeeType: choice(attendeeTypes.map(({ value }) => value), "เลือกประเภทผู้เข้าร่วม"),
  diet: choice(dietOptions.map(({ value }) => value), "เลือกประเภทอาหาร"),
});

export const participantsSchema = z
  .array(participantSchema)
  .min(1, "เพิ่มผู้เข้าร่วมอย่างน้อย 1 คน")
  .max(maxParticipants, `เพิ่มผู้เข้าร่วมได้สูงสุด ${maxParticipants} คนต่อครั้ง`)
  .superRefine((participants, context) => {
    const seen = new Set<string>();
    participants.forEach((participant, index) => {
      if (seen.has(participant.email)) {
        context.addIssue({ code: "custom", path: [index, "email"], message: "อีเมลซ้ำกับผู้เข้าร่วมคนอื่นในรายการนี้" });
      }
      seen.add(participant.email);
    });
  });

/** Step ① as a whole. */
export const detailsSchema = z
  .object({
    mode: z.enum(["individual", "group"]),
    coordinatorEmail: z.string(),
    participants: participantsSchema,
  })
  .superRefine((details, context) => {
    if (details.mode === "individual" && details.participants.length !== 1) {
      context.addIssue({ code: "custom", path: ["participants"], message: "ลงทะเบียนรายคนได้ครั้งละ 1 คน" });
    }
    if (details.mode === "group" && !emailSchema.safeParse(details.coordinatorEmail).success) {
      context.addIssue({ code: "custom", path: ["coordinatorEmail"], message: "กรอกอีเมลผู้ประสานงานให้ถูกต้อง" });
    }
  });

/** Step ②: allergy details per row, consent (individual) or notice acknowledgement (group). */
export const privacyStepSchema = z
  .object({
    mode: z.enum(["individual", "group"]),
    diets: z.array(z.string()),
    dietNotes: z.array(text(500)),
    consentEventOps: z.boolean(),
    consentSponsorShare: z.boolean(),
    noticeAcknowledged: z.boolean(),
  })
  .superRefine((step, context) => {
    step.diets.forEach((diet, index) => {
      if (diet === "allergy" && !step.dietNotes[index]) {
        context.addIssue({ code: "custom", path: ["dietNotes", index], message: "ระบุอาหารที่แพ้" });
      }
    });
    if (step.mode === "individual" && !step.consentEventOps) {
      context.addIssue({ code: "custom", path: ["consentEventOps"], message: "ต้องยินยอมให้ใช้ข้อมูลเพื่อการจัดงานจึงจะลงทะเบียนได้" });
    }
    if (step.mode === "group" && !step.noticeAcknowledged) {
      context.addIssue({ code: "custom", path: ["noticeAcknowledged"], message: "ยืนยันว่าได้แจ้งประกาศความเป็นส่วนตัวแก่ผู้เข้าร่วมแล้ว" });
    }
  });

/** What the server action accepts. */
export const registrationSubmissionSchema = z
  .object({
    requestKey: z.uuid(),
    noticeVersion: z.string().trim().min(1).max(30),
    mode: z.enum(["individual", "group"]),
    coordinatorEmail: z.string().max(254),
    participants: z.array(participantSchema.extend({ dietNote: text(500) })).min(1).max(maxParticipants),
    consent: z.object({ eventOps: z.boolean(), sponsorShare: z.boolean() }),
    noticeAcknowledged: z.boolean(),
  })
  .superRefine((submission, context) => {
    const details = detailsSchema.safeParse(submission);
    if (!details.success) {
      for (const issue of details.error.issues) context.addIssue({ code: "custom", path: issue.path, message: issue.message });
    }
    const privacy = privacyStepSchema.safeParse({
      mode: submission.mode,
      diets: submission.participants.map(({ diet }) => diet),
      dietNotes: submission.participants.map(({ dietNote }) => dietNote),
      consentEventOps: submission.consent.eventOps,
      consentSponsorShare: submission.consent.sponsorShare,
      noticeAcknowledged: submission.noticeAcknowledged,
    });
    if (!privacy.success) {
      for (const issue of privacy.error.issues) {
        const [field, index] = issue.path;
        const path = field === "dietNotes" ? ["participants", index as number, "dietNote"]
          : field === "consentEventOps" ? ["consent", "eventOps"]
          : issue.path;
        context.addIssue({ code: "custom", path, message: issue.message });
      }
    }
    if (submission.mode === "group" && (submission.consent.eventOps || submission.consent.sponsorShare)) {
      context.addIssue({ code: "custom", path: ["consent"], message: "ผู้เข้าร่วมแต่ละคนให้ความยินยอมด้วยตนเองเมื่อยืนยันอีเมล" });
    }
  });

export type ParticipantInput = z.input<typeof participantSchema>;
export type RegistrationSubmission = z.output<typeof registrationSubmissionSchema>;
export type FieldErrors = Record<string, string>;

export function registrationErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return errors;
}
