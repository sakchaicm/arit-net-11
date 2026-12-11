import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getUniversities } from "@/content/site";
import { ParticipantPreview } from "./participant-preview";
import { StatusLookup } from "./status-lookup";

const route = publicRoutes.participants;

export const metadata = {
  ...publicMetadata(route, "ตรวจสอบสถานะรายการลงทะเบียน ARIT NET 11 และทดลองค้นหารายชื่อด้วยข้อมูลสมมติ"),
  robots: { index: false },
};

export default async function ParticipantsPage({ searchParams }: { searchParams: Promise<{ preview?: string | string[] }> }) {
  const preview = (await searchParams).preview === "1";
  const event = await getEventSummary();

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title={route.label} lead="ตรวจสอบสถานะจากเลขอ้างอิงและอีเมลที่ใช้ส่งรายการ" />

      <section aria-label="ข้อมูลการลงทะเบียน" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto grid max-w-[72rem] gap-6 px-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <article className="self-start rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h2 className="mb-5 text-h3 font-semibold">ตรวจสอบสถานะการลงทะเบียน</h2>
            <StatusLookup />
          </article>

          <section aria-labelledby="participant-list-title" className="self-start rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h2 id="participant-list-title" className="text-h3 font-semibold">รายชื่อผู้เข้าร่วม</h2>
            {preview ? (
              <div className="mt-4 flex flex-col gap-4">
                <p className="text-body text-text">รายชื่อด้านล่างเป็นข้อมูลสมมติสำหรับทดลองค้นหา</p>
                <ParticipantPreview universities={await getUniversities()} />
                <Button asChild variant="ghost" className="self-start"><Link href={route.path}>ออกจากโหมดทดลอง</Link></Button>
              </div>
            ) : (
              <div className="mt-3 flex flex-col items-start gap-4">
                <p className="text-body text-text">ขณะนี้ยังไม่เปิดเผยรายชื่อผู้เข้าร่วมจริง สามารถลองค้นหาและกรองรายชื่อสมมติได้</p>
                <Button asChild variant="secondary"><Link href={`${route.path}?preview=1`}>ทดลองดูรายชื่อ</Link></Button>
              </div>
            )}
          </section>
        </div>
      </section>
    </SiteShell>
  );
}
