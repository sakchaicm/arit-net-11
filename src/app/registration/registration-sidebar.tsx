import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { publicRoutes } from "@/config/public-site";
import { pendingText } from "@/content/site";

/** `หลังลงทะเบียน` sidebar beside the registration form. */
export function RegistrationSidebar({ registrationWindow }: { registrationWindow: string | null }) {
  return (
    <aside aria-label="ข้อมูลการลงทะเบียน" className="flex min-w-0 flex-[1_1_18rem] flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6">
        <h2 className="text-h4 font-semibold">หลังลงทะเบียน</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-body text-text">
          <li>รับอีเมลพร้อมลิงก์ยืนยัน</li>
          <li>ยืนยันแล้วรับบัตร QR</li>
          <li>แสดงบัตร QR เพื่อเช็กอินหน้างานและเยี่ยมชมบูธ</li>
        </ol>
      </div>
      <Alert>ช่วงเปิดลงทะเบียน: {registrationWindow ?? pendingText}</Alert>
      <p className="text-body-sm text-text-muted">
        ลงทะเบียนแล้ว?{" "}
        <Link href={publicRoutes.login.path} className="font-semibold text-text-link underline underline-offset-4">
          เข้าสู่ระบบเพื่อดูบัตร
        </Link>
      </p>
      <Link href={publicRoutes.participants.path} className="inline-flex min-h-11 items-center self-start text-body-sm font-semibold text-text-link underline underline-offset-4">
        ตรวจสอบสถานะการลงทะเบียน
      </Link>
    </aside>
  );
}
