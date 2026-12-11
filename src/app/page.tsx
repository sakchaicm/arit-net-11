import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Handshake,
  MapPin,
  Mic,
  Network,
  PanelsTopLeft,
  Ticket,
} from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { lanternImage, publicMetadata, publicRoutes } from "@/config/public-site";

export const metadata = publicMetadata(
  publicRoutes.home,
  "ติดตามข้อมูลการประชุมเครือข่ายมหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง โดยมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา",
);

const eventDetails = [
  { icon: CalendarDays, label: "วันจัดงาน", value: "รอประกาศ" },
  { icon: MapPin, label: "สถานที่", value: "รอประกาศ" },
  { icon: Network, label: "เครือข่าย", value: "9 มหาวิทยาลัยเทคโนโลยีราชมงคล" },
];

const programTopics = [
  { icon: Mic, title: "แลกเปลี่ยนความรู้", description: "แบ่งปันประสบการณ์ด้านการให้บริการและการพัฒนาเทคโนโลยีสารสนเทศ" },
  { icon: PanelsTopLeft, title: "นวัตกรรมดิจิทัล", description: "ทำความรู้จักแนวทาง เทคโนโลยี และผลงานจากเครือข่ายมหาวิทยาลัย" },
  { icon: Handshake, title: "ความร่วมมือระหว่างมหาวิทยาลัย", description: "สร้างความร่วมมือระหว่าง 9 มทร. ผ่านการพบปะและกิจกรรมร่วมกัน" },
];

export default function Home() {
  return (
    <PublicShell route={publicRoutes.home}>
      <section className="hero theme-dark relative isolate" aria-labelledby="hero-title">
        <div className="hero-media" aria-hidden="true">
          <Image
            src={lanternImage}
            alt=""
            fill
            preload
            sizes="(min-width: 768px) 67vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="site-width hero-inner relative">
          <div className="hero-copy">
            <p className="hero-kicker mb-5 text-label font-medium text-accent-text">การประชุมเครือข่าย 9 มทร.</p>
            <h1 id="hero-title" className="hero-title font-bold" lang="en">ARIT NET <span>11</span></h1>
            <p className="mt-3 font-display text-h2 font-semibold text-text-heading">
              <span className="inline-block">เทคโนโลยีและนวัตกรรม</span>{" "}
              <span className="inline-block">กับอัตลักษณ์ล้านนา</span>
            </p>
            <p className="mt-4 max-w-md text-body text-text">
              พื้นที่แลกเปลี่ยนความรู้และสร้างความร่วมมือด้านเทคโนโลยีสารสนเทศ โดยมหาวิทยาลัยเทคโนโลยี<wbr /><span className="whitespace-nowrap">ราชมงคลล้านนา</span>
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8">
              <a href={publicRoutes.registration.path} className="button button-accent">
                ข้อมูลการลงทะเบียน <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a href={publicRoutes.about.path} className="hero-more">
                รู้จักงาน <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <dl className="site-width event-details relative z-10 grid rounded-xl border border-border bg-surface shadow-2 sm:grid-cols-3">
        {eventDetails.map(({ icon: Icon, label, value }) => (
          <div key={label} className="event-detail">
            <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
            <div>
              <dt className="text-caption text-text-muted">{label}</dt>
              <dd className="mt-0.5 text-label font-semibold text-text-heading">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <section className="site-width content-section grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20" aria-labelledby="about-title">
        <div>
          <p className="section-label">เกี่ยวกับงาน</p>
          <h2 id="about-title" className="mt-2 text-h1 font-bold text-balance">เวทีความร่วมมือของเครือข่าย 9 มทร.</h2>
          <p className="mt-4 max-w-[30rem] text-body text-text-muted">
            ARIT NET 11 เปิดพื้นที่ให้บุคลากรจากเครือข่ายมหาวิทยาลัยเทคโนโลยีราชมงคลได้พบปะ แลกเปลี่ยนประสบการณ์ และต่อยอดการทำงานด้านเทคโนโลยีสารสนเทศร่วมกันในบริบทของล้านนา
          </p>
          <a href={publicRoutes.universities.path} className="mt-4 inline-flex min-h-11 items-center rounded-sm text-label text-text-link underline underline-offset-4">ดูรายชื่อมหาวิทยาลัยในเครือข่าย</a>
        </div>
        <ul className="divide-y divide-border border-y border-border">
          {programTopics.map(({ icon: Icon, title, description }) => (
            <li className="flex items-start gap-4 py-4.5" key={title}>
              <span className="icon-tile"><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></span>
              <div>
                <h3 className="text-h5 font-semibold">{title}</h3>
                <p className="mt-1 text-body-sm text-text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-border bg-bg" aria-labelledby="program-title">
        <div className="site-width content-section">
          <h2 id="program-title" className="text-h1 font-bold">กำหนดการและวิทยากร</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <article className="info-card">
              <span className="icon-tile"><CalendarDays size={22} aria-hidden="true" /></span>
              <h3 className="mt-4 text-h4 font-semibold"><a href={publicRoutes.schedule.path} className="nav-link rounded-sm">กำหนดการ</a></h3>
              <p className="mt-1 text-body-sm text-text-muted">วันและเวลาของแต่ละกิจกรรมจะประกาศเมื่อยืนยันแล้ว</p>
            </article>
            <article className="info-card">
              <span className="icon-tile"><Mic size={22} aria-hidden="true" /></span>
              <h3 className="mt-4 text-h4 font-semibold"><a href={publicRoutes.speakers.path} className="nav-link rounded-sm">วิทยากร</a></h3>
              <p className="mt-1 text-body-sm text-text-muted">รายชื่อวิทยากรและหัวข้อบรรยายอยู่ระหว่างการจัดเตรียม</p>
            </article>
          </div>
        </div>
      </section>

      <div className="site-width content-section grid gap-10 md:grid-cols-2 md:gap-12">
        <section className="border-b border-border pb-8 md:border-b-0 md:border-r md:pb-0 md:pr-10" aria-labelledby="venue-title">
          <span className="icon-tile"><MapPin size={22} aria-hidden="true" /></span>
          <h2 id="venue-title" className="mt-4 text-h2 font-semibold"><a href={publicRoutes.venue.path} className="nav-link rounded-sm">สถานที่จัดงาน</a></h2>
          <p className="mt-2 text-body-sm text-text-muted">รอประกาศสถานที่และรายละเอียดการเดินทางจากผู้จัดงาน</p>
        </section>
        <section aria-labelledby="partners-title">
          <span className="icon-tile"><Handshake size={22} aria-hidden="true" /></span>
          <h2 id="partners-title" className="mt-4 text-h2 font-semibold"><a href={publicRoutes.sponsors.path} className="nav-link rounded-sm">ผู้สนับสนุน</a></h2>
          <p className="mt-2 text-body-sm text-text-muted">รอประกาศรายชื่อผู้สนับสนุนและข้อมูลบูธกิจกรรม</p>
        </section>
      </div>

      <section className="theme-dark border-b border-border" aria-labelledby="registration-title">
        <div className="site-width content-section flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md border border-border-control text-accent-text">
              <Ticket size={24} strokeWidth={1.65} aria-hidden="true" />
            </span>
            <div>
              <h2 id="registration-title" className="text-h2 font-semibold">การลงทะเบียน</h2>
              <p className="mt-2 text-body-sm text-text">ติดตามวันเปิดรับและขั้นตอนการเข้าร่วมได้ที่ <a href={publicRoutes.registration.path} className="rounded-sm text-text-link underline underline-offset-4">หน้าลงทะเบียน</a></p>
            </div>
          </div>
          <p className="event-status">ยังไม่เปิดลงทะเบียน</p>
        </div>
      </section>
    </PublicShell>
  );
}
