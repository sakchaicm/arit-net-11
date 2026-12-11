"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { lookupRegistrationStatus, type LookupState } from "./actions";

const initialState: LookupState = { status: "idle" };
const labels = { SUBMITTED: "ส่งรายการแล้ว", CONFIRMED: "ยืนยันแล้ว", CANCELLED: "ยกเลิกแล้ว" } as const;

export function StatusLookup() {
  const [state, action, pending] = useActionState(lookupRegistrationStatus, initialState);
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form action={action} noValidate aria-busy={pending} className="flex flex-col gap-5">
      <Field id="status-reference" name="reference" label="เลขอ้างอิงการลงทะเบียน" hint="ใช้เลขจากหน้าที่แสดงหลังส่งรายการ" required maxLength={36} autoComplete="off" value={reference} onChange={(event) => setReference(event.target.value)} error={errors.reference} />
      <Field id="status-email" name="email" label="อีเมลที่ใช้ส่งรายการ" hint="สำหรับการลงทะเบียนแบบกลุ่ม ให้ใช้อีเมลผู้ประสานงาน" required type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
      <Button type="submit" disabled={pending} className="self-start">{pending ? "กำลังตรวจสอบ" : "ตรวจสอบสถานะ"}</Button>

      {state.status === "invalid" ? <p role="alert" className="text-body-sm font-semibold text-danger-on-subtle">กรุณาตรวจสอบข้อมูลที่กรอก</p> : null}
      {state.status === "not-found" ? <Alert tone="warning">ไม่พบรายการที่ตรงกับเลขอ้างอิงและอีเมลที่กรอก</Alert> : null}
      {state.status === "unavailable" ? <Alert tone="warning">ขณะนี้ตรวจสอบสถานะไม่ได้ กรุณาลองอีกครั้งภายหลัง</Alert> : null}
      {state.status === "found" && !pending ? (
        <div role="status" className="flex flex-col items-start gap-2 rounded-md border border-border bg-bg p-4">
          <h3 className="text-h5 font-semibold">สถานะรายการลงทะเบียน</h3>
          <Badge tone={state.result.status === "CONFIRMED" ? "success" : "neutral"}>{labels[state.result.status]}</Badge>
          {state.result.status !== "CANCELLED" ? <p className="text-body">ยืนยันแล้ว {state.result.confirmed} จากผู้เข้าร่วม {state.result.total} คน</p> : null}
        </div>
      ) : null}
    </form>
  );
}
