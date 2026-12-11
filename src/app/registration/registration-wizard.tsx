"use client";

import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { submitRegistration } from "@/app/registration/actions";
import { PageHero } from "@/components/site/PageHero";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field, TextareaField } from "@/components/ui/Field";
import { Stepper } from "@/components/ui/Stepper";
import { publicRoutes } from "@/config/public-site";
import type { PrivacyNotice } from "@/content/site";
import { cn } from "@/lib/cn";
import {
  detailsSchema,
  maxParticipants,
  privacyStepSchema,
  registrationErrors,
  type FieldErrors,
} from "@/modules/registration/schema";
import {
  emptyParticipant,
  ParticipantFields,
  participantFieldId,
  type ParticipantKey,
  type ParticipantRow,
} from "./participant-fields";
import { RegistrationReview } from "./registration-review";
import { RegistrationSidebar } from "./registration-sidebar";

type Mode = "individual" | "group";

const steps = ["ข้อมูลผู้เข้าร่วม", "Privacy Notice และความยินยอม", "ตรวจทานและยืนยัน"];
const leads = [
  "ขั้นที่ 1 จาก 3 · กรอกข้อมูลผู้เข้าร่วม ช่องที่ระบุว่าจำเป็นต้องกรอกให้ครบ",
  "ขั้นที่ 2 จาก 3 · อ่าน Privacy Notice ระบุรายละเอียดอาหารที่แพ้ (ถ้ามี) และให้ความยินยอม",
  "ขั้นที่ 3 จาก 3 · ตรวจทานข้อมูลก่อนยืนยันการลงทะเบียน",
];

const failureMessages = {
  closed: "ขณะนี้ระบบไม่เปิดรับลงทะเบียน ข้อมูลที่กรอกยังอยู่ในหน้านี้",
  "notice-changed": "ประกาศความเป็นส่วนตัวมีฉบับใหม่ กรุณาโหลดหน้านี้ใหม่เพื่ออ่านฉบับล่าสุด",
  conflict: "รายการนี้ส่งไปแล้วด้วยข้อมูลชุดอื่น กรุณาเริ่มรายการใหม่",
  unavailable: "ส่งข้อมูลไม่สำเร็จ ข้อมูลที่กรอกยังอยู่ กรุณาลองอีกครั้ง",
};

const coordinatorId = "reg-coordinator";
const consentEventOpsId = "reg-consent-event-ops";
const noticeAckId = "reg-notice-ack";
const subscribeToHydration = () => () => {};

export interface RegistrationWizardProps {
  /** Preview runs the steps with made-up data and never submits. */
  preview: boolean;
  notice: PrivacyNotice;
  registrationWindow: string | null;
}

export function RegistrationWizard({ preview, notice, registrationWindow }: RegistrationWizardProps) {
  const isReady = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<Mode>("individual");
  const [rows, setRows] = useState<ParticipantRow[]>(() => [emptyParticipant(0)]);
  const [coordinatorEmail, setCoordinatorEmail] = useState("");
  const [consent, setConsent] = useState({ eventOps: false, sponsorShare: false });
  const [noticeAcknowledged, setNoticeAcknowledged] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ reference: string | null } | null>(null);
  const nextId = useRef(1);
  const focusTarget = useRef<string | null>(null);
  const inFlight = useRef(false);
  const requestKey = useRef<string | null>(null);

  const activeRows = mode === "individual" ? rows.slice(0, 1) : rows;

  useEffect(() => {
    if (!focusTarget.current) return;
    document.getElementById(focusTarget.current)?.focus();
    focusTarget.current = null;
  });

  function goTo(next: number) {
    focusTarget.current = "registration-step-title";
    setErrors({});
    setMessage("");
    setStep(next);
  }

  function showErrors(next: FieldErrors, errorStep: number) {
    focusTarget.current = "registration-errors";
    setErrors(next);
    setMessage("");
    setStep(errorStep);
  }

  /** Any edit changes the payload, so the next submit needs a fresh idempotency key. */
  function edited() {
    requestKey.current = null;
  }

  function clearError(path: string) {
    setErrors((previous) => {
      if (!(path in previous)) return previous;
      const next = { ...previous };
      delete next[path];
      return next;
    });
  }

  function changeMode(next: Mode) {
    if (next === mode) return;
    edited();
    setMode(next);
    setErrors({});
  }

  function updateRow(rowId: number, key: ParticipantKey, value: string) {
    edited();
    setRows((previous) =>
      previous.map((row) =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [key]: value, ...(key === "diet" && value !== "allergy" ? { dietNote: "" } : {}) } }
          : row,
      ),
    );
    clearError(`participants.${activeRows.findIndex((row) => row.id === rowId)}.${key}`);
  }

  function addRow() {
    if (rows.length >= maxParticipants) return;
    edited();
    const id = nextId.current++;
    focusTarget.current = participantFieldId(id, "prefix");
    setRows((previous) => (previous.length < maxParticipants ? [...previous, emptyParticipant(id)] : previous));
  }

  function removeRow(rowId: number) {
    edited();
    focusTarget.current = "reg-add-participant";
    setRows((previous) => (previous.length > 1 ? previous.filter((row) => row.id !== rowId) : previous));
    setErrors({});
  }

  function detailsInput() {
    return {
      mode,
      coordinatorEmail,
      participants: activeRows.map(({ values }) => {
        const { dietNote, ...fields } = values;
        void dietNote;
        return fields;
      }),
    };
  }

  function privacyInput() {
    return {
      mode,
      diets: activeRows.map(({ values }) => values.diet),
      dietNotes: activeRows.map(({ values }) => values.dietNote),
      consentEventOps: consent.eventOps,
      consentSponsorShare: consent.sponsorShare,
      noticeAcknowledged,
    };
  }

  function privacyErrors(next: FieldErrors): FieldErrors {
    const mapped: FieldErrors = {};
    for (const [path, error] of Object.entries(next)) {
      const [field, index] = path.split(".");
      if (field === "dietNotes") mapped[`participants.${index}.dietNote`] = error;
      else if (field === "consentEventOps") mapped["consent.eventOps"] = error;
      else mapped[path] = error;
    }
    return mapped;
  }

  function reset() {
    setRows([emptyParticipant(0)]);
    setMode("individual");
    setCoordinatorEmail("");
    setConsent({ eventOps: false, sponsorShare: false });
    setNoticeAcknowledged(false);
    requestKey.current = null;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const details = detailsSchema.safeParse(detailsInput());
    if (!details.success) {
      showErrors(registrationErrors(details.error), 0);
      return;
    }
    if (step === 0) {
      goTo(1);
      return;
    }

    const privacy = privacyStepSchema.safeParse(privacyInput());
    if (!privacy.success) {
      showErrors(privacyErrors(registrationErrors(privacy.error)), 1);
      return;
    }
    if (step === 1) {
      goTo(2);
      return;
    }

    if (preview) {
      reset();
      focusTarget.current = "registration-done";
      setDone({ reference: null });
      return;
    }

    inFlight.current = true;
    setPending(true);
    setMessage("");
    try {
      requestKey.current ??= crypto.randomUUID();
      const result = await submitRegistration({
        requestKey: requestKey.current,
        noticeVersion: notice.version,
        mode,
        coordinatorEmail: mode === "group" ? coordinatorEmail : "",
        participants: activeRows.map(({ values }) => ({ ...values, dietNote: values.diet === "allergy" ? values.dietNote : "" })),
        consent: mode === "group" ? { eventOps: false, sponsorShare: false } : consent,
        noticeAcknowledged: mode === "group" && noticeAcknowledged,
      });
      if (result.status === "submitted") {
        reset();
        focusTarget.current = "registration-done";
        setDone({ reference: result.reference });
      } else if (result.status === "invalid") {
        const privacyStep = Object.keys(result.errors).some(
          (path) => path.startsWith("consent") || path.startsWith("notice") || path.endsWith(".dietNote"),
        );
        showErrors(result.errors, privacyStep ? 1 : 0);
      } else {
        // A conflict means this key was used for different data: start a new request next time.
        if (result.status === "conflict") requestKey.current = null;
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

  function fieldIdFor(path: string) {
    const [head, index, key] = path.split(".");
    if (head === "participants" && index !== undefined && key) {
      const row = activeRows[Number(index)];
      if (row) return participantFieldId(row.id, key as ParticipantKey);
    }
    if (head === "coordinatorEmail") return coordinatorId;
    if (head === "consent") return consentEventOpsId;
    if (head === "noticeAcknowledged") return noticeAckId;
    return "registration-step-title";
  }

  function summaryLabel(path: string, error: string) {
    const [head, index] = path.split(".");
    if (head === "participants" && mode === "group" && index !== undefined && /^\d+$/.test(index)) {
      return `ผู้เข้าร่วมคนที่ ${Number(index) + 1} · ${error}`;
    }
    return error;
  }

  if (done) {
    return (
      <>
        <PageHero crumb={publicRoutes.registration.label} title="ลงทะเบียนเข้าร่วมงาน" lead={done.reference ? "ส่งข้อมูลลงทะเบียนแล้ว" : "สิ้นสุดการทดลอง"} />
        <section className="bg-bg pt-12 pb-20">
          <div className="mx-auto flex max-w-[72rem] flex-wrap items-start gap-8 px-6">
            <div className="flex min-w-0 flex-[999_1_34rem] flex-col gap-4 rounded-lg border border-border bg-surface p-8">
              <h2 id="registration-done" tabIndex={-1} className="text-h3 font-semibold">
                {done.reference ? "ตรวจสอบอีเมลเพื่อยืนยันการลงทะเบียน" : "สิ้นสุดการทดลอง"}
              </h2>
              {done.reference ? (
                <>
                  <p className="text-body text-text">
                    ระบบส่งลิงก์ยืนยันไปที่อีเมลของผู้เข้าร่วมแล้ว เมื่อกดยืนยันจะได้รับบัตร QR ทางอีเมล
                  </p>
                  <p className="text-body-sm text-text-muted">
                    เลขอ้างอิง <span className="nums-tabular wrap-anywhere text-text">{done.reference}</span>
                  </p>
                </>
              ) : (
                <p className="text-body text-text">ข้อมูลที่ทดลองกรอกถูกล้างแล้ว ไม่มีการส่งหรือบันทึกข้อมูลลงทะเบียน</p>
              )}
              <Link href={publicRoutes.home.path} className="inline-flex min-h-11 items-center font-semibold text-text-link underline underline-offset-4">
                กลับหน้าแรก
              </Link>
            </div>
            <RegistrationSidebar registrationWindow={registrationWindow} />
          </div>
        </section>
      </>
    );
  }

  const shownErrors = Object.entries(errors);
  const allergyRows = activeRows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.values.diet === "allergy");

  return (
    <>
      <PageHero crumb={publicRoutes.registration.label} title="ลงทะเบียนเข้าร่วมงาน" lead={leads[step]} />
      <section className="bg-bg pt-12 pb-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <Stepper steps={steps} current={step} />
          <div className="flex flex-wrap items-start gap-8">
            <form
              noValidate
              onSubmit={onSubmit}
              aria-busy={pending}
              aria-labelledby="registration-step-title"
              className="flex min-w-0 flex-[999_1_34rem] flex-col gap-8 rounded-lg border border-border bg-surface p-6 sm:p-8"
            >
              <h2 id="registration-step-title" tabIndex={-1} className={cn("text-h3 font-semibold", step === 0 && "sr-only")}>
                {steps[step]}
              </h2>

              {preview ? (
                <Alert tone="warning" role="note">
                  โหมดทดลอง กรุณาใช้ข้อมูลสมมติ ระบบจะไม่ส่งหรือบันทึกข้อมูลที่กรอก
                </Alert>
              ) : null}

              {shownErrors.length > 0 ? (
                <div id="registration-errors" role="alert" tabIndex={-1} className="rounded-md border border-danger bg-danger-subtle p-4 text-body-sm text-danger-on-subtle">
                  <p className="font-semibold">กรุณาตรวจสอบข้อมูล {shownErrors.length} รายการ</p>
                  <ul className="mt-1 list-disc pl-5">
                    {shownErrors.map(([path, error]) => (
                      <li key={path}>
                        <button
                          type="button"
                          className="min-h-11 text-left underline underline-offset-2 sm:min-h-0"
                          onClick={() => document.getElementById(fieldIdFor(path))?.focus()}
                        >
                          {summaryLabel(path, error)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {message ? (
                <Alert id="registration-message" tone="danger" tabIndex={-1}>
                  {message}
                </Alert>
              ) : null}

              <fieldset disabled={!isReady || pending} className="flex min-w-0 flex-col gap-8">
                {step === 0 ? (
                  <>
                    <div role="group" aria-label="รูปแบบการลงทะเบียน" className="inline-flex gap-1 self-start rounded-[10px] bg-surface-sunken p-1">
                      {(
                        [
                          { value: "individual", label: "ลงทะเบียนรายคน" },
                          { value: "group", label: "ลงทะเบียนหลายคน" },
                        ] as const
                      ).map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={mode === value}
                          onClick={() => changeMode(value)}
                          className={cn(
                            "min-h-11 rounded-md px-4 text-label font-semibold",
                            mode === value ? "bg-surface text-text-heading shadow-1" : "text-neutral-600 hover:text-text-heading",
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    {mode === "individual" ? (
                      <ParticipantFields row={rows[0]} path="participants.0" errors={errors} onChange={updateRow} />
                    ) : (
                      <>
                        <p className="text-body text-text">
                          ผู้ประสานงานกรอกข้อมูลผู้เข้าร่วมได้สูงสุด {maxParticipants} คนต่อครั้ง
                          ผู้เข้าร่วมแต่ละคนจะได้รับอีเมลยืนยันของตนเองและให้ความยินยอมด้วยตนเอง
                        </p>
                        <div className="max-w-[24rem]">
                          <Field
                            id={coordinatorId}
                            label="อีเมลผู้ประสานงาน"
                            required
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="name@example.ac.th"
                            hint="ใช้ติดตามสถานะของรายชื่อที่ส่ง"
                            value={coordinatorEmail}
                            error={errors.coordinatorEmail}
                            onChange={(event) => {
                              edited();
                              setCoordinatorEmail(event.target.value);
                              clearError("coordinatorEmail");
                            }}
                          />
                        </div>
                        <ol className="flex flex-col gap-6">
                          {rows.map((row, index) => (
                            <li key={row.id}>
                              <fieldset className="min-w-0 rounded-lg border border-border px-5 pt-2 pb-6">
                                <legend className="px-2 font-display text-h4 font-semibold text-text-heading">ผู้เข้าร่วมคนที่ {index + 1}</legend>
                                {rows.length > 1 ? (
                                  <div className="mb-2 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() => removeRow(row.id)}
                                      className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-label font-semibold text-danger hover:bg-danger-subtle"
                                    >
                                      <Trash2 size={16} aria-hidden="true" />
                                      ลบผู้เข้าร่วมคนที่ {index + 1}
                                    </button>
                                  </div>
                                ) : null}
                                <ParticipantFields row={row} path={`participants.${index}`} errors={errors} onChange={updateRow} compact />
                              </fieldset>
                            </li>
                          ))}
                        </ol>
                        <div className="flex flex-col items-start gap-2">
                          <Button id="reg-add-participant" variant="secondary" onClick={addRow} disabled={rows.length >= maxParticipants}>
                            <Plus size={18} aria-hidden="true" />
                            เพิ่มผู้เข้าร่วม
                          </Button>
                          <p className="nums-tabular text-body-sm text-text-muted" aria-live="polite">
                            {rows.length >= maxParticipants
                              ? `ครบ ${maxParticipants} คนต่อครั้งแล้ว`
                              : `${rows.length} จาก ${maxParticipants} คน`}
                          </p>
                        </div>
                      </>
                    )}
                  </>
                ) : null}

                {step === 1 ? (
                  <>
                    <section
                      aria-labelledby="notice-title"
                      tabIndex={0}
                      className="flex max-h-80 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-bg p-5"
                    >
                      <div>
                        <h3 id="notice-title" className="text-h5 font-semibold">
                          {notice.title}
                        </h3>
                        <p className="nums-tabular text-body-sm text-text-muted">ฉบับ {notice.version}</p>
                      </div>
                      {notice.sections.map((section) => (
                        <div key={section.heading}>
                          <h4 className="text-h6 font-semibold">{section.heading}</h4>
                          <p className="text-body-sm text-text">{section.body}</p>
                        </div>
                      ))}
                    </section>
                    <p className="-mt-4 text-body-sm">
                      <Link href={publicRoutes.privacy.path} target="_blank" className="text-text-link underline underline-offset-4">
                        เปิดอ่านนโยบายความเป็นส่วนตัว (แท็บใหม่)
                      </Link>
                    </p>

                    {allergyRows.map(({ row, index }) => (
                      <TextareaField
                        key={row.id}
                        id={participantFieldId(row.id, "dietNote")}
                        label={mode === "group" ? `รายละเอียดอาหารที่แพ้ · ผู้เข้าร่วมคนที่ ${index + 1}` : "รายละเอียดอาหารที่แพ้"}
                        required
                        hint="ระบุอาหารหรือวัตถุดิบที่แพ้ และความรุนแรงถ้ามี"
                        maxLength={500}
                        value={row.values.dietNote}
                        error={errors[`participants.${index}.dietNote`]}
                        onChange={(event) => updateRow(row.id, "dietNote", event.target.value)}
                      />
                    ))}

                    {mode === "individual" ? (
                      <fieldset className="flex min-w-0 flex-col gap-2">
                        <legend className="mb-2 font-display text-h4 font-semibold text-text-heading">ความยินยอม</legend>
                        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-body text-text">
                          <input
                            id={consentEventOpsId}
                            type="checkbox"
                            checked={consent.eventOps}
                            aria-invalid={errors["consent.eventOps"] ? "true" : undefined}
                            aria-describedby={errors["consent.eventOps"] ? `${consentEventOpsId}-error` : undefined}
                            onChange={(event) => {
                              edited();
                              setConsent((previous) => ({ ...previous, eventOps: event.target.checked }));
                              clearError("consent.eventOps");
                            }}
                            className="mt-1 size-5 shrink-0 accent-primary"
                          />
                          <span>ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน (จำเป็น)</span>
                        </label>
                        {errors["consent.eventOps"] ? (
                          <p id={`${consentEventOpsId}-error`} className="text-caption font-semibold text-danger-on-subtle">
                            {errors["consent.eventOps"]}
                          </p>
                        ) : null}
                        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-body text-text">
                          <input
                            type="checkbox"
                            checked={consent.sponsorShare}
                            onChange={(event) => {
                              edited();
                              setConsent((previous) => ({ ...previous, sponsorShare: event.target.checked }));
                            }}
                            className="mt-1 size-5 shrink-0 accent-primary"
                          />
                          <span>แบ่งปันข้อมูลกับผู้สนับสนุนที่ไปเยี่ยมบูธ (ไม่บังคับ)</span>
                        </label>
                        <p className="text-caption text-text-muted">ถอนความยินยอมได้ภายหลังจากหน้าบัญชีของท่าน</p>
                      </fieldset>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <Alert>
                          ผู้เข้าร่วมแต่ละคนจะได้รับอีเมลยืนยันและให้ความยินยอมด้วยตนเอง ผู้ประสานงานไม่สามารถให้ความยินยอมแทนได้
                        </Alert>
                        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-body text-text">
                          <input
                            id={noticeAckId}
                            type="checkbox"
                            checked={noticeAcknowledged}
                            aria-invalid={errors.noticeAcknowledged ? "true" : undefined}
                            aria-describedby={errors.noticeAcknowledged ? `${noticeAckId}-error` : undefined}
                            onChange={(event) => {
                              edited();
                              setNoticeAcknowledged(event.target.checked);
                              clearError("noticeAcknowledged");
                            }}
                            className="mt-1 size-5 shrink-0 accent-primary"
                          />
                          <span>แจ้งประกาศความเป็นส่วนตัวนี้แก่ผู้เข้าร่วมในรายการแล้ว (จำเป็น)</span>
                        </label>
                        {errors.noticeAcknowledged ? (
                          <p id={`${noticeAckId}-error`} className="text-caption font-semibold text-danger-on-subtle">
                            {errors.noticeAcknowledged}
                          </p>
                        ) : null}
                      </div>
                    )}
                  </>
                ) : null}

                {step === 2 ? (
                  <RegistrationReview
                    mode={mode}
                    coordinatorEmail={coordinatorEmail}
                    rows={activeRows}
                    consent={consent}
                    noticeVersion={notice.version}
                    onEditDetails={() => goTo(0)}
                    onEditPrivacy={() => goTo(1)}
                  />
                ) : null}

                <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-6">
                  {step === 0 ? (
                    <Button asChild variant="secondary" size="lg">
                      <Link href={publicRoutes.home.path}>ยกเลิก</Link>
                    </Button>
                  ) : (
                    <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
                      ย้อนกลับ
                    </Button>
                  )}
                  <Button type="submit" size="lg">
                    {step < 2 ? "ถัดไป" : pending ? "กำลังส่งข้อมูล" : preview ? "จบการทดลอง" : "ยืนยันการลงทะเบียน"}
                  </Button>
                </div>
              </fieldset>
            </form>
            <RegistrationSidebar registrationWindow={registrationWindow} />
          </div>
        </div>
      </section>
    </>
  );
}
