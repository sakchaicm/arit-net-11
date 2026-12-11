import { z } from "zod";
import { universities } from "@/config/universities";

export const maxParticipants = 100;

export const foodOptions = [
  { value: "normal", label: "อาหารทั่วไป" },
  { value: "vegetarian", label: "มังสวิรัติ" },
  { value: "halal", label: "ฮาลาล" },
  { value: "allergy", label: "แพ้อาหาร" },
] as const;

export const attendeeTypes = [
  { value: "staff_member", label: "บุคลากร" },
  { value: "executive", label: "ผู้บริหาร" },
  { value: "guest", label: "ผู้ได้รับเชิญ" },
] as const;

export const shirtSizes = ["S", "M", "L", "XL", "2XL", "3XL"] as const;

const optionalText = (max: number) => z.string().trim().max(max, `กรอกไม่เกิน ${max} ตัวอักษร`);
const requiredText = (label: string, max: number) => optionalText(max).min(1, `กรุณากรอก${label}`);
const email = z.string().trim().toLowerCase().pipe(z.email("กรุณากรอกอีเมลให้ถูกต้อง").max(254, "อีเมลยาวเกินกำหนด"));
const phone = z.string().trim().max(40).transform((value) => value.replace(/[\s()-]/g, ""))
  .pipe(z.string().regex(/^\+?\d{8,15}$/, "กรุณากรอกหมายเลขโทรศัพท์ให้ถูกต้อง"));

const participantSchema = z.object({
  prefix: optionalText(50),
  firstName: requiredText("ชื่อ", 150),
  lastName: requiredText("นามสกุล", 150),
  firstNameEn: optionalText(150),
  lastNameEn: optionalText(150),
  email,
  phone,
  department: requiredText("หน่วยงาน", 255),
  position: requiredText("ตำแหน่ง", 255),
  attendeeType: z.string().pipe(z.enum(["", ...attendeeTypes.map(({ value }) => value)], "กรุณาเลือกประเภทผู้เข้าร่วมจากรายการ")),
  diet: z.string().pipe(z.enum(foodOptions.map(({ value }) => value), "กรุณาเลือกประเภทอาหาร")),
  dietNote: optionalText(500),
  shirtSize: z.string().pipe(z.enum(["", ...shirtSizes], "กรุณาเลือกไซซ์เสื้อจากรายการ")),
}).superRefine((participant, context) => {
  if (participant.diet === "allergy" && !participant.dietNote) {
    context.addIssue({ code: "custom", path: ["dietNote"], message: "กรุณาระบุอาหารที่แพ้" });
  }
  if (Boolean(participant.firstNameEn) !== Boolean(participant.lastNameEn)) {
    const missing = participant.firstNameEn ? "lastNameEn" : "firstNameEn";
    context.addIssue({ code: "custom", path: [missing], message: "กรุณากรอกทั้งชื่อและนามสกุลภาษาอังกฤษ" });
  }
});

const universityCodes = [...universities.map(({ code }) => code), "OTHER"];

export const registrationDetailsSchema = z.object({
  mode: z.enum(["individual", "group"]),
  universityCode: z.string().pipe(z.enum(universityCodes, "กรุณาเลือกมหาวิทยาลัยหรือสังกัด")),
  universityOther: optionalText(200),
  coordinatorEmail: optionalText(254),
  participants: z.array(participantSchema).min(1, "กรุณาเพิ่มผู้เข้าร่วมอย่างน้อย 1 คน")
    .max(maxParticipants, `เพิ่มผู้เข้าร่วมได้สูงสุด ${maxParticipants} คนต่อรายการ`),
}).superRefine((details, context) => {
  if (details.mode === "individual" && details.participants.length !== 1) {
    context.addIssue({ code: "custom", path: ["participants"], message: "รายการรายบุคคลต้องมีผู้เข้าร่วม 1 คน" });
  }
  if (details.mode === "group" && !email.safeParse(details.coordinatorEmail).success) {
    context.addIssue({ code: "custom", path: ["coordinatorEmail"], message: "กรุณากรอกอีเมลผู้ประสานงานให้ถูกต้อง" });
  }
  if (details.universityCode === "OTHER" && !details.universityOther) {
    context.addIssue({ code: "custom", path: ["universityOther"], message: "กรุณาระบุชื่อสังกัด" });
  }

  const emails = new Set<string>();
  details.participants.forEach((participant, index) => {
    if (emails.has(participant.email)) {
      context.addIssue({ code: "custom", path: ["participants", index, "email"], message: "อีเมลซ้ำในรายการนี้ กรุณาตรวจสอบผู้เข้าร่วม" });
    }
    emails.add(participant.email);
  });
});

export const registrationPrivacySchema = z.object({
  notice: z.boolean().refine(Boolean, "กรุณารับทราบประกาศความเป็นส่วนตัวก่อนส่งรายการ"),
  directory: z.boolean(),
  sponsor: z.boolean(),
});

export const registrationSubmissionSchema = registrationDetailsSchema.safeExtend({
  privacy: registrationPrivacySchema,
  noticeVersion: z.string().trim().min(1).max(30),
  requestKey: z.uuid(),
}).superRefine((submission, context) => {
  if (submission.mode === "group" && (submission.privacy.directory || submission.privacy.sponsor)) {
    context.addIssue({ code: "custom", path: ["privacy", "notice"], message: "ผู้เข้าร่วมแต่ละคนเป็นผู้เลือกให้ความยินยอมด้วยตนเอง" });
  }
});

export type ParticipantFields = z.input<typeof participantSchema>;
export type RegistrationDetails = z.input<typeof registrationDetailsSchema>;
export type RegistrationPrivacy = z.input<typeof registrationPrivacySchema>;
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
