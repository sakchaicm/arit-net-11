import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const submitRegistration = vi.fn();
vi.mock("@/app/registration/actions", () => ({ submitRegistration: (input: unknown) => submitRegistration(input) }));

import RegistrationPage from "@/app/registration/page";
import { RegistrationWizard } from "@/app/registration/registration-wizard";
import { getPrivacyNotice } from "@/content/site";

type User = ReturnType<typeof userEvent.setup>;

async function renderWizard(preview = false) {
  const notice = await getPrivacyNotice();
  render(<RegistrationWizard preview={preview} notice={notice} registrationWindow={null} />);
}

async function fillPerson(user: User, scope: HTMLElement, overrides: Partial<Record<string, string>> = {}) {
  const v = {
    prefix: "นาย",
    first: "สมชาย",
    last: "ใจดี",
    en: "Somchai Jaidee",
    email: "Somchai@Mail.com ",
    phone: "081-234-5678",
    uni: "มทร.ล้านนา",
    org: "สำนักวิทยบริการ",
    type: "บุคลากร",
    ...overrides,
  };
  const s = within(scope);
  await user.selectOptions(s.getByLabelText("คำนำหน้า (จำเป็น)"), v.prefix);
  await user.type(s.getByLabelText("ชื่อ (จำเป็น)"), v.first);
  await user.type(s.getByLabelText("นามสกุล (จำเป็น)"), v.last);
  await user.type(s.getByLabelText("ชื่อ–นามสกุล ภาษาอังกฤษ (จำเป็น)"), v.en);
  await user.type(s.getByLabelText("อีเมล (จำเป็น)"), v.email);
  if (v.phone) await user.type(s.getByLabelText("โทรศัพท์ (จำเป็น)"), v.phone);
  await user.selectOptions(s.getByLabelText("มหาวิทยาลัย (จำเป็น)"), v.uni);
  await user.type(s.getByLabelText("หน่วยงาน (จำเป็น)"), v.org);
  await user.selectOptions(s.getByLabelText("ประเภทผู้เข้าร่วม (จำเป็น)"), v.type);
}

const form = () => screen.getByRole("form");

beforeEach(() => {
  submitRegistration.mockReset();
  vi.stubEnv("REGISTRATION_OPEN", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("/registration page", () => {
  it("is closed by default with a preview link and the หลังลงทะเบียน sidebar", async () => {
    render(await RegistrationPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole("heading", { level: 1, name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ยังไม่เปิดรับลงทะเบียน" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ทดลองกรอกแบบฟอร์ม" })).toHaveAttribute("href", "/registration?preview=1");
    expect(screen.getByRole("heading", { name: "หลังลงทะเบียน" })).toBeInTheDocument();
    expect(screen.getByText("ช่วงเปิดลงทะเบียน: [รอประกาศ]")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "เข้าสู่ระบบเพื่อดูบัตร" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("shows the wizard in preview mode with ?preview=1", async () => {
    render(await RegistrationPage({ searchParams: Promise.resolve({ preview: "1" }) }));
    expect(screen.getByRole("note")).toHaveTextContent("โหมดทดลอง");
    expect(screen.getByText("ขั้นที่ 1 จาก 3 · กรอกข้อมูลผู้เข้าร่วม ช่องที่ระบุว่าจำเป็นต้องกรอกให้ครบ")).toBeInTheDocument();
  });

  it("keeps an explicit preview in demo mode even if live registration is enabled", async () => {
    vi.stubEnv("REGISTRATION_OPEN", "true");
    vi.stubEnv("DATABASE_URL", "mysql://example.invalid/test");
    render(await RegistrationPage({ searchParams: Promise.resolve({ preview: "1" }) }));
    expect(screen.getByRole("note")).toHaveTextContent("โหมดทดลอง");
    expect(submitRegistration).not.toHaveBeenCalled();
  });
});

describe("RegistrationWizard", () => {
  it("renders the design's step 1: stepper, mode toggle, fieldsets", async () => {
    await renderWizard();
    const steps = within(screen.getByRole("list", { name: "ขั้นตอน" })).getAllByRole("listitem");
    expect(steps.map((step) => step.textContent)).toEqual(["1ข้อมูลผู้เข้าร่วม", "2Privacy Notice และความยินยอม", "3ตรวจทานและยืนยัน"]);
    expect(steps[0]).toHaveAttribute("aria-current", "step");
    const toggle = screen.getByRole("group", { name: "รูปแบบการลงทะเบียน" });
    expect(within(toggle).getByRole("button", { name: "ลงทะเบียนรายคน" })).toHaveAttribute("aria-pressed", "true");
    expect(within(toggle).getByRole("button", { name: "ลงทะเบียนหลายคน" })).toHaveAttribute("aria-pressed", "false");
    for (const legend of ["ข้อมูลส่วนตัว", "สังกัด", "อาหาร (จำเป็น)"]) {
      expect(screen.getByRole("group", { name: legend })).toBeInTheDocument();
    }
    expect(screen.getByLabelText("ตำแหน่ง (ไม่บังคับ)")).toBeInTheDocument();
    expect(screen.getByLabelText("ปกติ")).toBeChecked();
    expect(screen.getByLabelText("แพ้อาหาร (ระบุในขั้นถัดไป)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ยกเลิก" })).toHaveAttribute("href", "/");
    expect(form()).toHaveAttribute("novalidate");
  });

  it("shows Thai errors through Field when required fields are empty", async () => {
    const user = userEvent.setup();
    await renderWizard();
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    const summary = screen.getByRole("alert");
    expect(summary).toHaveTextContent("กรอกชื่อ");
    const firstName = screen.getByLabelText("ชื่อ (จำเป็น)");
    expect(firstName).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById(firstName.getAttribute("aria-describedby")!.split(" ").at(-1)!)).toHaveTextContent("กรอกชื่อ");
    expect(screen.getByText("ขั้นที่ 1 จาก 3 · กรอกข้อมูลผู้เข้าร่วม ช่องที่ระบุว่าจำเป็นต้องกรอกให้ครบ")).toBeInTheDocument();
  });

  it("rejects a phone number that is not 10 digits", async () => {
    const user = userEvent.setup();
    await renderWizard();
    await fillPerson(user, form(), { phone: "08123" });
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    const phone = screen.getByLabelText("โทรศัพท์ (จำเป็น)");
    expect(phone).toHaveAttribute("aria-invalid", "true");
    expect(screen.getAllByText("กรอกหมายเลขโทรศัพท์ 10 หลัก").length).toBeGreaterThan(0);
  });

  it("asks for allergy details in step 2 only when แพ้อาหาร is chosen", async () => {
    const user = userEvent.setup();
    await renderWizard();
    await fillPerson(user, form());
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    expect(screen.getByRole("heading", { level: 2, name: "Privacy Notice และความยินยอม" })).toBeInTheDocument();
    expect(screen.queryByLabelText(/รายละเอียดอาหารที่แพ้/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "ย้อนกลับ" }));
    await user.click(screen.getByLabelText("แพ้อาหาร (ระบุในขั้นถัดไป)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    expect(screen.getByLabelText("รายละเอียดอาหารที่แพ้ (จำเป็น)")).toBeInTheDocument();
  });

  it("walks the three steps and submits one attendee with consent", async () => {
    const user = userEvent.setup();
    submitRegistration.mockResolvedValue({ status: "submitted", reference: "ref-1" });
    await renderWizard();
    await fillPerson(user, form());
    await user.click(screen.getByLabelText("แพ้อาหาร (ระบุในขั้นถัดไป)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));

    expect(screen.getByText("ฉบับ 2026-12-v1")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    expect(screen.getByRole("alert")).toHaveTextContent("ระบุอาหารที่แพ้");
    expect(screen.getByRole("alert")).toHaveTextContent("ต้องยินยอมให้ใช้ข้อมูลเพื่อการจัดงานจึงจะลงทะเบียนได้");

    await user.type(screen.getByLabelText("รายละเอียดอาหารที่แพ้ (จำเป็น)"), "กุ้ง");
    await user.click(screen.getByLabelText("ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน (จำเป็น)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));

    expect(screen.getByRole("heading", { level: 2, name: "ตรวจทานและยืนยัน" })).toBeInTheDocument();
    expect(screen.getByText("นาย สมชาย ใจดี")).toBeInTheDocument();
    expect(screen.getByText("แพ้อาหาร · กุ้ง")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));

    expect(submitRegistration).toHaveBeenCalledTimes(1);
    const payload = submitRegistration.mock.calls[0][0];
    expect(payload).toMatchObject({
      mode: "individual",
      noticeVersion: "2026-12-v1",
      consent: { eventOps: true, sponsorShare: false },
      participants: [{ firstNameTh: "สมชาย", fullNameEn: "Somchai Jaidee", universityCode: "RMUTL", diet: "allergy", dietNote: "กุ้ง" }],
    });
    expect(await screen.findByRole("heading", { name: "ตรวจสอบอีเมลเพื่อยืนยันการลงทะเบียน" })).toBeInTheDocument();
    expect(screen.getByText("ref-1")).toBeInTheDocument();
  });

  it("group mode adds and removes rows and never sends consent for others", async () => {
    const user = userEvent.setup();
    submitRegistration.mockResolvedValue({ status: "submitted", reference: "ref-2" });
    await renderWizard();
    await user.click(screen.getByRole("button", { name: "ลงทะเบียนหลายคน" }));
    expect(screen.getByRole("button", { name: "ลงทะเบียนหลายคน" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("group", { name: /ผู้เข้าร่วมคนที่/ })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /ลบผู้เข้าร่วม/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "เพิ่มผู้เข้าร่วม" }));
    await user.click(screen.getByRole("button", { name: "เพิ่มผู้เข้าร่วม" }));
    expect(screen.getAllByRole("group", { name: /^ผู้เข้าร่วมคนที่/ })).toHaveLength(3);
    expect(screen.getByText("3 จาก 50 คน")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ลบผู้เข้าร่วมคนที่ 2" }));
    const rows = screen.getAllByRole("group", { name: /^ผู้เข้าร่วมคนที่/ });
    expect(rows).toHaveLength(2);
    expect(screen.getByRole("button", { name: "เพิ่มผู้เข้าร่วม" })).toHaveFocus();

    await user.type(screen.getByLabelText("อีเมลผู้ประสานงาน (จำเป็น)"), "coordinator@rmutl.ac.th");
    await fillPerson(user, rows[0]);
    await fillPerson(user, rows[1], { first: "สมหญิง", email: "somying@mail.com", prefix: "นางสาว" });
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));

    expect(screen.queryByLabelText(/ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน/)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText("แจ้งประกาศความเป็นส่วนตัวนี้แก่ผู้เข้าร่วมในรายการแล้ว (จำเป็น)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    expect(screen.getByRole("heading", { name: "ผู้เข้าร่วม 2 คน" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));

    const payload = submitRegistration.mock.calls[0][0];
    expect(payload.mode).toBe("group");
    expect(payload.participants).toHaveLength(2);
    expect(payload.consent).toEqual({ eventOps: false, sponsorShare: false });
    expect(payload.noticeAcknowledged).toBe(true);
  });

  it("caps group mode at 50 rows", async () => {
    const user = userEvent.setup();
    await renderWizard();
    await user.click(screen.getByRole("button", { name: "ลงทะเบียนหลายคน" }));
    const add = screen.getByRole("button", { name: "เพิ่มผู้เข้าร่วม" });
    for (let i = 0; i < 49; i += 1) await user.click(add);
    expect(screen.getAllByRole("group", { name: /^ผู้เข้าร่วมคนที่/ })).toHaveLength(50);
    expect(add).toBeDisabled();
    expect(screen.getByText("ครบ 50 คนต่อครั้งแล้ว")).toBeInTheDocument();
  }, 30_000);

  async function reachReview(user: User) {
    await fillPerson(user, form());
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    await user.click(screen.getByLabelText("ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน (จำเป็น)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
  }

  it("uses a fresh request key after a conflict so the user can submit again", async () => {
    const user = userEvent.setup();
    submitRegistration
      .mockResolvedValueOnce({ status: "conflict" })
      .mockResolvedValueOnce({ status: "submitted", reference: "ref-3" });
    await renderWizard();
    await reachReview(user);
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));
    expect(await screen.findByText("รายการนี้ส่งไปแล้วด้วยข้อมูลชุดอื่น กรุณาเริ่มรายการใหม่")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));
    expect(submitRegistration).toHaveBeenCalledTimes(2);
    const [first, second] = submitRegistration.mock.calls.map(([input]) => input.requestKey);
    expect(second).not.toBe(first);
    expect(await screen.findByText("ref-3")).toBeInTheDocument();
  });

  it("keeps the key for a plain retry but renews it after an edit", async () => {
    const user = userEvent.setup();
    submitRegistration.mockResolvedValue({ status: "unavailable" });
    await renderWizard();
    await reachReview(user);
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));
    await screen.findByText("ส่งข้อมูลไม่สำเร็จ ข้อมูลที่กรอกยังอยู่ กรุณาลองอีกครั้ง");
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));
    await user.click(screen.getByRole("button", { name: "แก้ไขความยินยอม" }));
    await user.click(screen.getByLabelText("แบ่งปันข้อมูลกับผู้สนับสนุนที่ไปเยี่ยมบูธ (ไม่บังคับ)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    await user.click(screen.getByRole("button", { name: "ยืนยันการลงทะเบียน" }));
    const keys = submitRegistration.mock.calls.map(([input]) => input.requestKey);
    expect(keys).toHaveLength(3);
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it("preview mode never calls the server action", async () => {
    const user = userEvent.setup();
    await renderWizard(true);
    await fillPerson(user, form());
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    await user.click(screen.getByLabelText("ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน (จำเป็น)"));
    await user.click(screen.getByRole("button", { name: "ถัดไป" }));
    await user.click(screen.getByRole("button", { name: "จบการทดลอง" }));
    expect(submitRegistration).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "สิ้นสุดการทดลอง" })).toBeInTheDocument();
  });
});
