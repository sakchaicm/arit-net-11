import { LogoPlaceholder } from "@/components/LogoPlaceholder";
import { SiteShell } from "@/components/site/SiteShell";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary } from "@/content/site";
import { LoginForm } from "./login-form";

const route = publicRoutes.login;

export const metadata = {
  ...publicMetadata(route, "เข้าสู่ระบบ ARIT NET 11 ด้วยลิงก์ทางอีเมล เพื่อดูบัตร QR และความคืบหน้าการเยี่ยมชมบูธ"),
  robots: { index: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ for?: string | string[] }> }) {
  const staff = (await searchParams).for === "staff";
  const event = await getEventSummary();

  return (
    <SiteShell currentPath={route.path} event={event}>
      <section className="bg-bg px-6 pt-16 pb-20">
        <div className="mx-auto flex max-w-[60rem] flex-wrap items-stretch overflow-hidden rounded-xl border border-border bg-surface">
          <div className="theme-dark flex min-w-0 flex-[1_1_20rem] flex-col justify-between gap-8 px-6 py-10 sm:px-10 sm:py-12">
            <LogoPlaceholder variant="on-dark" width={320} className="h-auto w-full max-w-[20rem]" />
            <div className="flex flex-col gap-2">
              <p className="font-display text-h3 font-semibold text-text-heading">บัตร QR และความคืบหน้าการเยี่ยมชมบูธ อยู่ในบัญชีของท่าน</p>
              <p className="text-body-sm text-text-muted">ใช้อีเมลเดียวกับที่ลงทะเบียน</p>
            </div>
          </div>
          <LoginForm staff={staff} />
        </div>
      </section>
    </SiteShell>
  );
}
