import { Button } from "@/components/ui/Button";
import { attendeeTypes, dietOptions, prefixOptions, universityOptions } from "@/modules/registration/schema";
import type { ParticipantRow } from "./participant-fields";

const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

export interface ReviewProps {
  mode: "individual" | "group";
  coordinatorEmail: string;
  rows: readonly ParticipantRow[];
  consent: { eventOps: boolean; sponsorShare: boolean };
  noticeVersion: string;
  onEditDetails: () => void;
  onEditPrivacy: () => void;
}

export function RegistrationReview({ mode, coordinatorEmail, rows, consent, noticeVersion, onEditDetails, onEditPrivacy }: ReviewProps) {
  const group = mode === "group";

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="review-people" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="review-people" className="text-h5 font-semibold">
            {group ? `ผู้เข้าร่วม ${rows.length} คน` : "ข้อมูลผู้เข้าร่วม"}
          </h3>
          <Button variant="ghost" onClick={onEditDetails} className="underline underline-offset-4">
            แก้ไขข้อมูลผู้เข้าร่วม
          </Button>
        </div>
        {group ? (
          <p className="text-body-sm text-text-muted">
            อีเมลผู้ประสานงาน: <span className="wrap-anywhere text-text">{coordinatorEmail}</span>
          </p>
        ) : null}
        <ol className="flex flex-col gap-3">
          {rows.map(({ id, values }) => (
            <li key={id} className="rounded-lg border border-border bg-bg p-5">
              <p className="text-h5 font-semibold wrap-break-word text-text-heading">
                {labelOf(prefixOptions, values.prefix)} {values.firstNameTh} {values.lastNameTh}
              </p>
              <p className="text-body-sm wrap-break-word text-text-muted" lang="en">
                {values.fullNameEn}
              </p>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-body-sm sm:grid-cols-2">
                <div>
                  <dt className="text-text-muted">อีเมล</dt>
                  <dd className="wrap-anywhere">{values.email}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">โทรศัพท์</dt>
                  <dd className="nums-tabular">{values.phone}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">มหาวิทยาลัย</dt>
                  <dd>{labelOf(universityOptions, values.universityCode)}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">หน่วยงาน</dt>
                  <dd className="wrap-break-word">{values.organization}</dd>
                </div>
                {values.position ? (
                  <div>
                    <dt className="text-text-muted">ตำแหน่ง</dt>
                    <dd className="wrap-break-word">{values.position}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-text-muted">ประเภทผู้เข้าร่วม</dt>
                  <dd>{labelOf(attendeeTypes, values.attendeeType)}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">อาหาร</dt>
                  <dd className="wrap-break-word">
                    {labelOf(dietOptions, values.diet)}
                    {values.diet === "allergy" ? ` · ${values.dietNote}` : ""}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="review-consent" className="flex flex-col gap-3 rounded-lg border border-border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="review-consent" className="text-h5 font-semibold">
            Privacy Notice และความยินยอม
          </h3>
          <Button variant="ghost" onClick={onEditPrivacy} className="underline underline-offset-4">
            แก้ไขความยินยอม
          </Button>
        </div>
        <dl className="grid gap-2 text-body-sm">
          <div>
            <dt className="text-text-muted">ประกาศความเป็นส่วนตัว</dt>
            <dd className="nums-tabular">ฉบับ {noticeVersion}</dd>
          </div>
          {group ? (
            <div>
              <dt className="text-text-muted">ความยินยอม</dt>
              <dd>ผู้เข้าร่วมแต่ละคนให้ความยินยอมด้วยตนเองเมื่อยืนยันอีเมล</dd>
            </div>
          ) : (
            <>
              <div>
                <dt className="text-text-muted">ใช้ข้อมูลเพื่อการจัดงาน</dt>
                <dd>{consent.eventOps ? "ยินยอม" : "ไม่ยินยอม"}</dd>
              </div>
              <div>
                <dt className="text-text-muted">แบ่งปันข้อมูลกับผู้สนับสนุนที่ไปเยี่ยมบูธ</dt>
                <dd>{consent.sponsorShare ? "ยินยอม" : "ไม่ยินยอม"}</dd>
              </div>
            </>
          )}
        </dl>
      </section>
    </div>
  );
}
