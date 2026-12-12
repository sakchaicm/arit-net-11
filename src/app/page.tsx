import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Clock, FileText, House, MapPin, Store, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/Button";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, pendingText } from "@/content/site";

export const metadata = publicMetadata(
  publicRoutes.home,
  "ข้อมูลงาน กำหนดการ วิทยากร สถานที่ และการลงทะเบียน ARIT NET 11 การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11",
);

const participantLinks: { icon: LucideIcon; title: string; description: string; href: string; cta: string }[] = [
  { icon: Clock, title: "กำหนดการ", description: "กำหนดการตามวันและห้องประชุม [รอประกาศ]", href: publicRoutes.schedule.path, cta: "ดูกำหนดการ" },
  { icon: Users, title: "วิทยากร", description: "รายชื่อวิทยากรและหัวข้อบรรยาย [รอประกาศ]", href: publicRoutes.speakers.path, cta: "ดูวิทยากร" },
  { icon: MapPin, title: "สถานที่", description: "สถานที่จัดงาน การเดินทาง และที่พัก [รอประกาศ]", href: publicRoutes.venue.path, cta: "ดูสถานที่" },
  { icon: Store, title: "ผู้สนับสนุน", description: "ผู้สนับสนุนและบูธภายในงาน [รอประกาศ]", href: publicRoutes.sponsors.path, cta: "ดูผู้สนับสนุน" },
];

const arrowLink = "inline-flex min-h-11 items-center gap-2 text-body font-semibold text-text-link underline underline-offset-4 hover:text-primary-hover";

const announcements = [
  {
    icon: ClipboardList,
    title: "ทดลองขั้นตอนลงทะเบียน",
    description: "ลองกรอกข้อมูลรายบุคคลหรือแบบกลุ่มและตรวจทานก่อนส่งด้วยข้อมูลสมมติ",
    href: `${publicRoutes.registration.path}?preview=1`,
    cta: "ทดลองกรอกแบบฟอร์ม",
  },
  {
    icon: FileText,
    title: "หนังสือเชิญเข้าร่วมงาน",
    description: "ตรวจสอบการเผยแพร่หนังสือเชิญของแต่ละมหาวิทยาลัยในเครือข่าย",
    href: publicRoutes.documents.path,
    cta: "ดูหนังสือเชิญ",
  },
];

export default async function HomePage() {
  const event = await getEventSummary();
  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: CalendarDays, label: "วันจัดงาน", value: event.dates ?? "[วันที่ · รอประกาศ]" },
    { icon: MapPin, label: "สถานที่", value: event.venueName ?? "[สถานที่ · รอประกาศ]" },
    { icon: House, label: "เจ้าภาพ", value: event.host },
  ];

  return (
    <SiteShell currentPath={publicRoutes.home.path} event={event}>
      <section aria-labelledby="hero-title" className="theme-dark relative isolate overflow-hidden">
        {/* Pre-encoded line art (WebP, full-resolution chroma) served as-is: the image optimizer's
            q75 re-encode softens the thin lantern strokes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/hero-bg.webp"
          srcSet="/brand/hero-bg-1280.webp 1280w, /brand/hero-bg.webp 2560w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 size-full object-cover object-top"
        />
        {/* Keeps the copy readable where the lanterns sit behind it on narrow screens. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg/70 lg:bg-transparent" />
        <div className="mx-auto flex max-w-[72rem] flex-col items-center gap-10 px-6 pt-12 pb-12 sm:pt-16">
          <div className="flex max-w-[60rem] flex-col items-center gap-5 text-center">
            <Image
              src="/brand/logo-primary-on-dark.svg"
              alt="ARIT NET 11 · 9 Rajamangala University"
              width={320}
              height={120}
              unoptimized
              preload
              className="h-auto w-[min(20rem,72vw)]"
            />
            <p className="text-label font-semibold tracking-[0.08em] text-accent-text" lang="en">
              {event.eyebrow}
            </p>
            {/* Same text as event.title, set on the three lines the organisers want. */}
            <h1 id="hero-title" className="text-[clamp(1.75rem,1.2rem+2.2vw,2.75rem)] leading-[1.3] font-bold text-balance">
              <span className="block">การประชุมเครือข่าย</span>
              <span className="block">สำนักวิทยบริการและเทคโนโลยีสารสนเทศ</span>{" "}
              <span className="block">9 มทร. ครั้งที่ 11</span>
            </h1>
            <p className="max-w-[38rem] text-body-lg text-text">{event.tagline}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href={publicRoutes.registration.path}>ลงทะเบียน</Link>
              </Button>
              <Link
                href={publicRoutes.schedule.path}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-border-control px-6 text-body font-semibold text-text-heading transition-colors hover:bg-surface"
              >
                ดูกำหนดการ
              </Link>
            </div>
          </div>
          <div className="w-full max-w-[60rem] rounded-lg border border-border bg-surface/90 px-6 py-5 backdrop-blur-sm">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="mt-1 shrink-0 text-accent" />
                  <div className="flex min-w-0 flex-col">
                    <dt className="text-label text-text-muted">{label}</dt>
                    <dd className="text-h5 font-semibold text-text-heading">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-border pt-4 text-body-sm text-text-muted">
              ช่วงเปิดลงทะเบียน: {event.registrationWindow ?? pendingText}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="announcements-title" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-6 px-6">
          <h2 id="announcements-title" className="text-h2 font-semibold">ข่าวประชาสัมพันธ์</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {announcements.map(({ icon: Icon, title, description, href, cta }) => (
              <article key={href} className="flex min-w-0 flex-col items-start gap-2 rounded-lg border border-border bg-surface p-6">
                <Icon size={24} aria-hidden="true" className="text-primary" />
                <h3 className="text-h4 font-semibold">{title}</h3>
                <p className="flex-1 text-body text-text">{description}</p>
                <Link href={href} className={arrowLink}>
                  {cta}
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-title" className="bg-surface py-20">
        <div className="mx-auto flex max-w-[72rem] flex-wrap items-start gap-x-16 gap-y-8 px-6">
          <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-3">
            <h2 id="about-title" className="text-h2 font-semibold">
              เกี่ยวกับงาน
            </h2>
            <p className="text-body-lg text-text">{event.summary}</p>
            <Link href={publicRoutes.about.path} className={arrowLink}>
              อ่านเกี่ยวกับงาน
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
          <dl className="flex min-w-0 flex-[1_1_18rem] flex-wrap gap-6">
            <div className="flex-[1_1_8rem] border-t-2 border-primary pt-3">
              <dt className="text-body-sm text-text-muted">มหาวิทยาลัยในเครือข่าย</dt>
              <dd className="nums-tabular text-kpi-lg font-semibold text-text-heading">{event.universityCount}</dd>
            </div>
            <div className="flex-[1_1_8rem] border-t-2 border-primary pt-3">
              <dt className="text-body-sm text-text-muted">ครั้งที่</dt>
              <dd className="nums-tabular text-kpi-lg font-semibold text-text-heading">{event.edition}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="participants-title" className="bg-bg py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-10 px-6">
          <h2 id="participants-title" className="max-w-[44rem] text-h2 font-semibold">
            ข้อมูลสำหรับผู้เข้าร่วม
          </h2>
          <div className="flex flex-wrap gap-6">
            {participantLinks.map(({ icon: Icon, title, description, href, cta }) => (
              <article key={href} className="flex min-w-0 flex-[1_1_14rem] flex-col gap-2 rounded-lg border border-border bg-surface p-6">
                <Icon size={28} strokeWidth={1.75} aria-hidden="true" className="text-primary" />
                <h3 className="text-h4 font-semibold">{title}</h3>
                <p className="flex-1 text-body-sm text-text-muted">{description}</p>
                <Link href={href} className={arrowLink}>
                  {cta}
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand registrationWindow={event.registrationWindow} className="pt-20" />
    </SiteShell>
  );
}
