import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { publicRoutes } from "@/config/public-site";
import { pendingText } from "@/content/site";
import { cn } from "@/lib/cn";

/** `ลงทะเบียนเข้าร่วมงาน` band at the end of Home, About, Schedule, Speakers and Venue. */
export function CtaBand({ registrationWindow, className }: { registrationWindow: string | null; className?: string }) {
  return (
    <section aria-labelledby="cta-title" className={cn("bg-surface pb-20", className)}>
      <div className="mx-auto max-w-[72rem] px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl border border-navy-200 bg-navy-50 px-8 py-12">
          <div className="flex min-w-0 flex-[1_1_24rem] flex-col gap-2">
            <h2 id="cta-title" className="text-h2 font-semibold">
              ลงทะเบียนเข้าร่วมงาน
            </h2>
            <p className="text-body-lg text-text">
              ลงทะเบียนแล้วรับบัตร QR ทางอีเมลเพื่อใช้เช็กอินหน้างาน ช่วงเปิดลงทะเบียน: {registrationWindow ?? pendingText}
            </p>
          </div>
          <Button asChild size="lg">
            <Link href={publicRoutes.registration.path}>ลงทะเบียน</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
