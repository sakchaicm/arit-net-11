import { afterEach, describe, expect, it, vi } from "vitest";
import { requestLoginLink } from "@/app/login/actions";
import { submitRegistration } from "@/app/registration/actions";
import { detailsSchema, registrationErrors, registrationSubmissionSchema } from "@/modules/registration/schema";

const person = {
  prefix: "นาย",
  firstNameTh: "ณัฏฐ์ฐิตา",
  lastNameTh: "ศรีสุวรรณ์ปัญญาวงศ์",
  fullNameEn: "Natthita Srisuwanpanyawong",
  email: " Somchai@Mail.com ",
  phone: "081 234-5678",
  universityCode: "RMUTL",
  organization: "สำนักวิทยบริการ",
  position: "",
  attendeeType: "staff_member",
  diet: "normal",
};

describe("registration schema", () => {
  it("normalises email and phone and keeps Thai names intact", () => {
    const result = detailsSchema.parse({ mode: "individual", coordinatorEmail: "", participants: [person] });
    expect(result.participants[0]).toMatchObject({
      email: "somchai@mail.com",
      phone: "0812345678",
      firstNameTh: "ณัฏฐ์ฐิตา",
      lastNameTh: "ศรีสุวรรณ์ปัญญาวงศ์",
    });
  });

  it.each(["08123456", "1812345678", "08123456789", "08x2345678"])("rejects phone %s", (phone) => {
    const result = detailsSchema.safeParse({ mode: "individual", coordinatorEmail: "", participants: [{ ...person, phone }] });
    expect(result.success).toBe(false);
    expect(registrationErrors(result.error!)["participants.0.phone"]).toBe("กรอกหมายเลขโทรศัพท์ 10 หลัก");
  });

  it("flags duplicate emails within a group (case-insensitive)", () => {
    const result = detailsSchema.safeParse({
      mode: "group",
      coordinatorEmail: "lead@rmutl.ac.th",
      participants: [person, { ...person, email: "somchai@mail.com" }],
    });
    expect(registrationErrors(result.error!)["participants.1.email"]).toBe("อีเมลซ้ำกับผู้เข้าร่วมคนอื่นในรายการนี้");
  });

  const submission = {
    requestKey: "6f1c2a0e-8a6f-4c7b-9d55-1f2e3d4c5b6a",
    noticeVersion: "2026-12-v1",
    mode: "individual",
    coordinatorEmail: "",
    participants: [{ ...person, dietNote: "" }],
    consent: { eventOps: true, sponsorShare: false },
    noticeAcknowledged: false,
  };

  it("requires event_ops consent for individual registration", () => {
    const result = registrationSubmissionSchema.safeParse({ ...submission, consent: { eventOps: false, sponsorShare: true } });
    expect(registrationErrors(result.error!)["consent.eventOps"]).toBeDefined();
  });

  it("requires allergy details when diet is allergy", () => {
    const result = registrationSubmissionSchema.safeParse({ ...submission, participants: [{ ...person, diet: "allergy", dietNote: "" }] });
    expect(registrationErrors(result.error!)["participants.0.dietNote"]).toBe("ระบุอาหารที่แพ้");
  });

  it("refuses consent recorded on someone else's behalf in group mode", () => {
    const result = registrationSubmissionSchema.safeParse({
      ...submission,
      mode: "group",
      coordinatorEmail: "lead@rmutl.ac.th",
      noticeAcknowledged: true,
    });
    expect(registrationErrors(result.error!).consent).toBeDefined();
  });

  it("caps group submissions at 50", () => {
    const participants = Array.from({ length: 51 }, (_, i) => ({ ...person, email: `p${i}@mail.com`, dietNote: "" }));
    const result = registrationSubmissionSchema.safeParse({
      ...submission,
      mode: "group",
      coordinatorEmail: "lead@rmutl.ac.th",
      consent: { eventOps: false, sponsorShare: false },
      noticeAcknowledged: true,
      participants,
    });
    expect(result.success).toBe(false);
  });
});

vi.mock("@/modules/registration/repository", () => ({ saveRegistration: vi.fn() }));

describe("server actions", () => {
  afterEach(() => vi.unstubAllEnvs());

  const openRegistration = () => {
    vi.stubEnv("REGISTRATION_OPEN", "true");
    vi.stubEnv("DATABASE_URL", "mysql://user:pass@localhost:3306/aritnet11");
  };
  const valid = {
    requestKey: "6f1c2a0e-8a6f-4c7b-9d55-1f2e3d4c5b6a",
    noticeVersion: "2026-12-v1",
    mode: "individual",
    coordinatorEmail: "",
    participants: [{ ...person, dietNote: "" }],
    consent: { eventOps: true, sponsorShare: false },
    noticeAcknowledged: false,
  };

  it("registration stays closed unless REGISTRATION_OPEN=true", async () => {
    vi.stubEnv("REGISTRATION_OPEN", "");
    vi.stubEnv("DATABASE_URL", "mysql://user:pass@localhost:3306/aritnet11");
    await expect(submitRegistration(valid)).resolves.toEqual({ status: "closed" });
  });

  it("returns field errors before touching the database", async () => {
    openRegistration();
    const { saveRegistration } = await import("@/modules/registration/repository");
    const result = await submitRegistration({ ...valid, participants: [{ ...person, phone: "123", dietNote: "" }] });
    expect(result).toEqual({ status: "invalid", errors: { "participants.0.phone": "กรอกหมายเลขโทรศัพท์ 10 หลัก" } });
    expect(saveRegistration).not.toHaveBeenCalled();
  });

  it("reports notice-changed when the submitted notice version is stale", async () => {
    openRegistration();
    const { saveRegistration } = await import("@/modules/registration/repository");
    await expect(submitRegistration({ ...valid, noticeVersion: "2025-01-v0" })).resolves.toEqual({ status: "notice-changed" });
    expect(saveRegistration).not.toHaveBeenCalled();
  });

  it("login returns the same result for any valid email and a Thai error otherwise", async () => {
    const form = (email: string) => {
      const data = new FormData();
      data.set("email", email);
      return data;
    };
    const idle = { status: "idle" } as const;
    await expect(requestLoginLink(idle, form("registered@rmutl.ac.th"))).resolves.toEqual({ status: "sent" });
    await expect(requestLoginLink(idle, form("Unknown@Example.com"))).resolves.toEqual({ status: "sent" });
    await expect(requestLoginLink(idle, form("nope"))).resolves.toMatchObject({ status: "invalid", error: "กรอกอีเมลให้ถูกต้อง" });
    await expect(requestLoginLink(idle, form(""))).resolves.toMatchObject({ status: "invalid", error: "กรอกอีเมล" });
  });
});
