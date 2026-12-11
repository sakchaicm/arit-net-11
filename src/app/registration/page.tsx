import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getPrivacyNotice } from "@/content/site";
import { getRegistrationSettings } from "@/modules/registration/settings";
import { RegistrationSidebar } from "./registration-sidebar";
import { RegistrationWizard } from "./registration-wizard";

const route = publicRoutes.registration;

export const metadata = publicMetadata(
  route,
  "ลงทะเบียนเข้าร่วมงาน ARIT NET 11 รายคนหรือหลายคน รับลิงก์ยืนยันและบัตร QR ทางอีเมลเพื่อใช้เช็กอินหน้างาน",
);

export default async function RegistrationPage({ searchParams }: { searchParams: Promise<{ preview?: string | string[] }> }) {
  const preview = (await searchParams).preview === "1";
  const [event, notice] = await Promise.all([getEventSummary(), getPrivacyNotice()]);
  const open = getRegistrationSettings() !== null;

  return (
    <SiteShell currentPath={route.path} event={event}>
      {open || preview ? (
        <RegistrationWizard preview={preview} notice={notice} registrationWindow={event.registrationWindow} />
      ) : (
        <>
          <PageHero crumb={route.label} title="ลงทะเบียนเข้าร่วมงาน" lead="ยังไม่เปิดรับลงทะเบียน ติดตามประกาศช่วงเปิดลงทะเบียนได้ที่หน้านี้" />
          <section className="bg-bg pt-12 pb-20">
            <div className="mx-auto flex max-w-[72rem] flex-wrap items-start gap-8 px-6">
              <div className="flex min-w-0 flex-[999_1_34rem] flex-col items-start gap-4 rounded-lg border border-border bg-surface p-8">
                <h2 className="text-h3 font-semibold">ยังไม่เปิดรับลงทะเบียน</h2>
                <p className="text-body text-text">
                  ผู้จัดงานจะแจ้งช่วงเปิดลงทะเบียนที่หน้านี้ ระหว่างนี้ทดลองกรอกแบบฟอร์มด้วยข้อมูลสมมติได้ ระบบจะไม่ส่งหรือบันทึกข้อมูล
                </p>
                <Button asChild variant="secondary">
                  <Link href={`${route.path}?preview=1`}>ทดลองกรอกแบบฟอร์ม</Link>
                </Button>
              </div>
              <RegistrationSidebar registrationWindow={event.registrationWindow} />
            </div>
          </section>
        </>
      )}
    </SiteShell>
  );
}
