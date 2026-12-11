import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { Alert } from "@/components/ui/Alert";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getSchedule } from "@/content/site";
import { ScheduleTabs } from "./schedule-tabs";

const route = publicRoutes.schedule;

export const metadata = publicMetadata(route, "กำหนดการ ARIT NET 11 แบ่งตามวันและห้องประชุม พร้อมหัวข้อและวิทยากรแต่ละช่วง");

export default async function SchedulePage() {
  const [event, schedule] = await Promise.all([getEventSummary(), getSchedule()]);
  const days = schedule.days.filter((day) => day.sessions.length > 0);

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="กำหนดการ" lead="กำหนดการแบ่งตามวันและห้องประชุม" />

      <section aria-label="รายการกำหนดการ" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          {schedule.status === "pending" || days.length === 0 ? (
            <Alert>กำหนดการจะประกาศเร็ว ๆ นี้ จำนวนวันและช่วงเวลารอผู้จัดงานยืนยัน</Alert>
          ) : null}
          {days.length > 0 ? <ScheduleTabs days={days} /> : null}
          <p className="text-body-sm text-text-muted">เวลาทั้งหมดเป็นเวลาประเทศไทย กำหนดการอาจเปลี่ยนแปลงได้</p>
        </div>
      </section>

      <CtaBand registrationWindow={event.registrationWindow} />
    </SiteShell>
  );
}
