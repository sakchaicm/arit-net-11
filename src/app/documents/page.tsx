import Link from "next/link";
import { Download, FileText } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SiteShell } from "@/components/site/SiteShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { publicMetadata, publicRoutes } from "@/config/public-site";
import { getEventSummary, getInvitationDocuments } from "@/content/site";

const route = publicRoutes.documents;

export const dynamic = "force-dynamic";
export const metadata = publicMetadata(route, "หนังสือเชิญเข้าร่วมการประชุม ARIT NET 11 แยกตามมหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง");

export default async function InvitationDocumentsPage() {
  const [event, invitations] = await Promise.all([getEventSummary(), getInvitationDocuments()]);

  return (
    <SiteShell currentPath={route.path} event={event}>
      <PageHero crumb={route.label} title="หนังสือเชิญเข้าร่วมงาน" lead="เลือกมหาวิทยาลัยเพื่อเปิดหนังสือเชิญที่ออกโดยผู้จัดงาน" />

      <section aria-labelledby="university-invitations-title" className="bg-bg py-16 sm:py-20">
        <div className="mx-auto flex max-w-[72rem] flex-col gap-6 px-6">
          <h2 id="university-invitations-title" className="text-h3 font-semibold">หนังสือเชิญแยกตามมหาวิทยาลัย</h2>
          {invitations.every(({ document }) => !document) ? (
            <p className="text-body text-text-muted">ผู้จัดงานจะเผยแพร่ไฟล์หนังสือเชิญในหน้านี้เมื่อออกเอกสารแล้ว</p>
          ) : null}
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {invitations.map(({ code, name, shortName, document }) => (
              <li key={code} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 grow items-start gap-3">
                  <FileText size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <h3 className="text-body font-semibold text-text-heading">{name}</h3>
                    {document?.reference ? <p className="text-body-sm text-text-muted">เลขที่ {document.reference}</p> : null}
                  </div>
                </div>
                {document ? (
                  <Button variant="secondary" asChild>
                    <a href={document.url} aria-label={`เปิดหนังสือเชิญ ${shortName}`}>
                      <Download size={16} aria-hidden="true" /> เปิดหนังสือเชิญ
                    </a>
                  </Button>
                ) : <Badge tone="neutral">รอเผยแพร่</Badge>}
              </li>
            ))}
          </ul>
          <Button asChild variant="secondary" className="self-start">
            <Link href={publicRoutes.contact.path}>ติดต่อผู้จัดงานเรื่องเอกสาร</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
