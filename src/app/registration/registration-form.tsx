"use client";

import { ArrowLeft, ArrowRight, Check, CircleCheck } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { submitRegistration } from "@/app/registration/actions";
import { newParticipant, RegistrationFields } from "@/app/registration/registration-fields";
import { RegistrationReview } from "@/app/registration/registration-review";
import { publicRoutes } from "@/config/public-site";
import {
  maxParticipants,
  registrationDetailsSchema,
  registrationErrors,
  registrationPrivacySchema,
  type FieldErrors,
  type ParticipantFields,
  type RegistrationDetails,
} from "@/modules/registration/schema";

const steps = ["ข้อมูลผู้เข้าร่วม", "ความเป็นส่วนตัว", "ตรวจทานก่อนส่ง"] as const;
const initialDetails = { mode: "individual", universityCode: "", universityOther: "", coordinatorEmail: "" } as const;
const initialPrivacy = { notice: false, directory: false, sponsor: false };
const subscribeToHydration = () => () => {};

const privacyLabels = {
  notice: "รับทราบประกาศความเป็นส่วนตัว",
  directory: "ยินยอมให้แสดงข้อมูลในทำเนียบผู้เข้าร่วม",
  sponsor: "ยินยอมให้ผู้สนับสนุนติดต่อ",
};

const failureMessages = {
  closed: "ขณะนี้ระบบไม่เปิดรับลงทะเบียน ข้อมูลที่กรอกยังอยู่ในหน้านี้",
  "notice-changed": "ประกาศความเป็นส่วนตัวเปลี่ยนแล้ว กรุณาเปิดหน้าลงทะเบียนใหม่เพื่ออ่านประกาศฉบับล่าสุด",
  conflict: "รายการนี้ส่งไปแล้วด้วยข้อมูลชุดอื่น กรุณาเริ่มรายการใหม่เมื่อต้องการลงทะเบียนเพิ่มเติม",
  unavailable: "ส่งรายการไม่สำเร็จ ข้อมูลที่กรอกยังอยู่ กรุณาลองส่งอีกครั้ง",
};

type RegistrationFormProps = { notice: { url: string; version: string } | null };

export function RegistrationForm({ notice }: RegistrationFormProps) {
  const isReady = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Omit<RegistrationDetails, "participants">>(initialDetails);
  const [rows, setRows] = useState(() => [newParticipant(0)]);
  const [privacy, setPrivacy] = useState(initialPrivacy);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string>();
  const nextId = useRef(1);
  const focusTarget = useRef<string | null>(null);
  const inFlight = useRef(false);
  const requestKey = useRef<string | null>(null);

  const activeRows = details.mode === "individual" ? rows.slice(0, 1) : rows;
  const currentDetails: RegistrationDetails = {
    ...details,
    participants: activeRows.map(({ fields }) => fields),
  };

  useEffect(() => {
    if (focusTarget.current) {
      document.getElementById(focusTarget.current)?.focus();
      focusTarget.current = null;
    }
  }, [step, errors, message, rows]);

  function goTo(next: number) {
    focusTarget.current = "registration-step-title";
    setMessage("");
    setShowSummary(false);
    setErrors({});
    setStep(next);
  }

  function showErrors(nextErrors: FieldErrors, errorStep = step) {
    focusTarget.current = "registration-errors";
    setErrors(nextErrors);
    setMessage("");
    setShowSummary(true);
    setStep(errorStep);
  }

  function clearError(path: string) {
    setErrors((previous) => {
      if (!(path in previous)) return previous;
      const next = { ...previous };
      delete next[path];
      return next;
    });
  }

  function validateField(path: string) {
    const result = registrationDetailsSchema.safeParse(currentDetails);
    const error = result.success ? undefined : registrationErrors(result.error)[path];
    if (error) setErrors((previous) => ({ ...previous, [path]: error }));
    else clearError(path);
  }

  function updateDetails<Key extends keyof typeof details>(key: Key, value: RegistrationDetails[Key]) {
    setDetails((previous) => ({ ...previous, [key]: value }));
    if (key === "mode") setErrors({});
    else clearError(key);
  }

  function updateParticipant(id: number, key: keyof ParticipantFields, value: string) {
    setRows((previous) => previous.map((row) => row.id === id
      ? { ...row, fields: { ...row.fields, [key]: value, ...(key === "diet" && value !== "allergy" ? { dietNote: "" } : {}) } }
      : row));
    clearError(`participants.${activeRows.findIndex((row) => row.id === id)}.${key}`);
  }

  function addParticipant() {
    if (rows.length >= maxParticipants) return;
    focusTarget.current = `registration-participants-${rows.length}-prefix`;
    const id = nextId.current++;
    setRows((previous) => previous.length < maxParticipants ? [...previous, newParticipant(id)] : previous);
  }

  function removeParticipant(id: number) {
    focusTarget.current = "registration-add-participant";
    setRows((previous) => previous.length > 1 ? previous.filter((row) => row.id !== id) : previous);
    setErrors({});
  }

  function finish() {
    setRows([newParticipant(0)]);
    setDetails(initialDetails);
    setPrivacy(initialPrivacy);
    requestKey.current = null;
    goTo(3);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const data = registrationDetailsSchema.safeParse(currentDetails);
    if (step !== 1 && !data.success) {
      showErrors(registrationErrors(data.error), 0);
      return;
    }
    if (step === 0) {
      goTo(1);
      return;
    }

    const preferences = registrationPrivacySchema.safeParse(privacy);
    if (!preferences.success) {
      const nextErrors = registrationErrors(preferences.error);
      showErrors({ "privacy.notice": nextErrors.notice }, 1);
      return;
    }
    if (step === 1) {
      goTo(2);
      return;
    }
    if (!notice) {
      finish();
      return;
    }
    if (!data.success) return;

    inFlight.current = true;
    setPending(true);
    setMessage("");
    try {
      const submission = {
        ...data.data,
        privacy: details.mode === "group" ? { ...preferences.data, directory: false, sponsor: false } : preferences.data,
        noticeVersion: notice.version,
      };
      requestKey.current ??= crypto.randomUUID();
      const result = await submitRegistration({ ...submission, requestKey: requestKey.current });
      if (result.status === "submitted") {
        setReference(result.reference);
        finish();
      } else if (result.status === "invalid") {
        const privacyErrors = Object.keys(result.errors).every((path) => path.startsWith("privacy."));
        showErrors(result.errors, privacyErrors ? 1 : 0);
      } else {
        focusTarget.current = "registration-message";
        setMessage(failureMessages[result.status]);
      }
    } catch {
      focusTarget.current = "registration-message";
      setMessage(failureMessages.unavailable);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  if (step === 3) {
    return (
      <section className="rounded-lg border border-border p-5 sm:p-7">
        <CircleCheck size={28} className="text-success" aria-hidden="true" />
        <h2 id="registration-step-title" tabIndex={-1} className="mt-3 text-h2 font-semibold">{reference ? "ได้รับรายการลงทะเบียนแล้ว" : "สิ้นสุดการทดลอง"}</h2>
        {reference ? (
          <div className="mt-3 space-y-2 text-body">
            <p>เลขอ้างอิง <span className="font-numeric text-body-sm wrap-anywhere">{reference}</span></p>
            <p>รายการอยู่ในสถานะรอการยืนยันจากผู้จัดงาน</p>
          </div>
        ) : <p className="mt-3 text-body text-text-muted">ข้อมูลที่ทดลองกรอกถูกล้างแล้ว ไม่มีการส่งรายการลงทะเบียน</p>}
        <a href={publicRoutes.home.path} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm text-text-link underline underline-offset-4"><ArrowLeft size={16} aria-hidden="true" /> กลับหน้าแรก</a>
      </section>
    );
  }

  const shownErrors = showSummary ? Object.entries(errors) : [];

  return (
    <section className="min-w-0" aria-labelledby="registration-step-title">
      <ol aria-label="ขั้นตอนการลงทะเบียน" className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((label, index) => (
          <li key={label} aria-current={index === step ? "step" : undefined} className="flex min-w-0 flex-col gap-2 border-t-2 border-border pt-2 text-caption text-text-muted aria-[current=step]:border-primary aria-[current=step]:font-semibold aria-[current=step]:text-text-heading sm:flex-row sm:items-center sm:text-label">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy-50 text-text-link">
              {index < step ? <Check size={15} aria-hidden="true" /> : index + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>

      {!notice && <p className="mb-5 rounded-md border border-border bg-bg px-4 py-3 text-body-sm text-text-heading">โหมดทดลอง กรุณาใช้ข้อมูลสมมติ ระบบจะไม่ส่งหรือบันทึกข้อมูลที่กรอก</p>}
      <noscript><p className="mb-4 text-body-sm">เปิด JavaScript เพื่อใช้ฟอร์มและตรวจทานข้อมูลก่อนส่ง</p></noscript>
      <h2 id="registration-step-title" tabIndex={-1} className="mb-4 text-h2 font-semibold">{steps[step]}</h2>

      {shownErrors.length > 0 && (
        <div id="registration-errors" role="alert" tabIndex={-1} className="mb-5 rounded-md border border-danger bg-danger-subtle p-4 text-body-sm text-danger-on-subtle">
          <p className="font-semibold">กรุณาตรวจสอบข้อมูลที่ต้องแก้ไข</p>
          <ul className="mt-1 list-disc pl-5">
            {shownErrors.map(([path, error]) => (
              <li key={path}>
                <button type="button" className="rounded-sm text-left underline underline-offset-2" onClick={() => document.getElementById(`registration-${path.replaceAll(".", "-")}`)?.focus()}>
                  {path.startsWith("participants.") ? `ผู้เข้าร่วมคนที่ ${Number(path.split(".")[1]) + 1} · ` : ""}{error}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {message && <p id="registration-message" role="alert" tabIndex={-1} className="mb-5 rounded-md border border-danger bg-danger-subtle p-4 text-body-sm text-danger-on-subtle">{message}</p>}

      <form method="post" noValidate onSubmit={onSubmit} aria-busy={pending}>
        <fieldset disabled={!isReady || pending} className="min-w-0">
          {step === 0 && <RegistrationFields details={details} participants={activeRows} errors={errors} onChange={updateDetails} onParticipantChange={updateParticipant} onAdd={addParticipant} onRemove={removeParticipant} onBlur={validateField} />}
          {step === 1 && (
            <div className="space-y-3 text-body-sm">
              {notice ? (
                <a href={notice.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-sm text-text-link underline underline-offset-4">อ่านประกาศความเป็นส่วนตัวฉบับ {notice.version} (เปิดแท็บใหม่)</a>
              ) : <p className="text-text-muted">ประกาศตัวอย่างสำหรับทดสอบขั้นตอนการรับทราบโดยใช้ข้อมูลสมมติ</p>}
              {(details.mode === "group" ? ["notice"] as const : ["notice", "directory", "sponsor"] as const).map((key) => {
                const path = `privacy.${key}`;
                const id = `registration-privacy-${key}`;
                return (
                  <div key={key}>
                    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-border-control px-3 py-2">
                      <input id={id} type="checkbox" className="size-4 shrink-0 accent-primary" checked={privacy[key]} required={key === "notice"} aria-invalid={errors[path] ? true : undefined} aria-describedby={errors[path] ? `${id}-error` : undefined} onChange={(event) => { setPrivacy({ ...privacy, [key]: event.target.checked }); clearError(path); }} />
                      {privacyLabels[key]} {key === "notice" ? "(จำเป็น)" : "(ไม่บังคับ)"}
                    </label>
                    {errors[path] && <p id={`${id}-error`} className="mt-1 text-danger">{errors[path]}</p>}
                  </div>
                );
              })}
              {details.mode === "group" && <p className="text-text-muted">ผู้ประสานงานควรแจ้งประกาศความเป็นส่วนตัวแก่ผู้เข้าร่วมในรายการ ความยินยอมเพิ่มเติมให้แต่ละคนเลือกด้วยตนเอง</p>}
            </div>
          )}
          {step === 2 && <RegistrationReview details={currentDetails} privacy={privacy} editDetails={() => goTo(0)} editPrivacy={() => goTo(1)} />}

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            {step > 0 && <button type="button" onClick={() => goTo(step - 1)} className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-label text-text-link hover:bg-navy-50"><ArrowLeft size={16} aria-hidden="true" /> ย้อนกลับ</button>}
            <button type="submit" className="button button-primary inline-flex disabled:opacity-60">
              {step < 2 ? "ถัดไป" : pending ? "กำลังส่งรายการ" : notice ? "ส่งรายการลงทะเบียน" : "จบการทดลอง"}
              {!pending && <ArrowRight size={16} aria-hidden="true" />}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
