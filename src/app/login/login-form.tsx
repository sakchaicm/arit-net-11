"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { publicRoutes } from "@/config/public-site";
import { requestLoginLink, type LoginLinkState } from "./actions";
import { loginLinkSentMessage } from "./messages";

const initialState: LoginLinkState = { status: "idle" };

export function LoginForm({ staff = false }: { staff?: boolean }) {
  const [state, formAction, pending] = useActionState(requestLoginLink, initialState);
  const error = state.status === "invalid" ? state.error : undefined;

  return (
    <form action={formAction} noValidate className="flex min-w-0 flex-[1_1_22rem] flex-col gap-6 px-6 py-10 sm:px-10 sm:py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-[2rem] leading-[1.3] font-bold">เข้าสู่ระบบ</h1>
        <p className="text-body text-text">กรอกอีเมลเพื่อรับลิงก์เข้าสู่ระบบ ไม่ต้องใช้รหัสผ่าน</p>
      </div>

      {staff ? <Alert>เจ้าหน้าที่และผู้สนับสนุนใช้ลิงก์ทางอีเมลเช่นเดียวกัน ลิงก์สำหรับเจ้าหน้าที่มีอายุ 10 นาที</Alert> : null}

      {state.status === "sent" ? (
        <Alert tone="success" title="ส่งคำขอแล้ว">
          {loginLinkSentMessage}
        </Alert>
      ) : null}

      <Field
        id="login-email"
        name="email"
        label="อีเมล"
        required
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="name@example.ac.th"
        hint="ลิงก์จะส่งไปที่อีเมลนี้และมีอายุจำกัด"
        maxLength={254}
        defaultValue={state.status === "invalid" ? state.email : undefined}
        key={state.status === "invalid" ? `invalid-${state.email}` : state.status}
        error={error}
        autoFocus={state.status === "invalid"}
      />

      <Button type="submit" size="lg" disabled={pending}>
        <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{pending ? "กำลังส่ง" : "ส่งลิงก์เข้าสู่ระบบ"}</span>
      </Button>

      <div className="flex flex-col gap-1 border-t border-border pt-5">
        <Link href={publicRoutes.registration.path} className="inline-flex min-h-11 items-center text-body font-semibold text-text-link underline underline-offset-4">
          ยังไม่ได้ลงทะเบียน? ลงทะเบียนเข้าร่วมงาน
        </Link>
        <Link href={`${publicRoutes.login.path}?for=staff`} className="inline-flex min-h-11 items-center text-body text-text-link underline underline-offset-4">
          เจ้าหน้าที่และผู้สนับสนุน เข้าสู่ระบบที่นี่
        </Link>
      </div>
    </form>
  );
}
