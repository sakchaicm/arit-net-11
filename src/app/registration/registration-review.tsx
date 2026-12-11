import { universities, universityPrefix } from "@/config/universities";
import { attendeeTypes, foodOptions, type RegistrationDetails, type RegistrationPrivacy } from "@/modules/registration/schema";

export function RegistrationReview({ details, privacy, editDetails, editPrivacy }: {
  details: RegistrationDetails;
  privacy: RegistrationPrivacy;
  editDetails: () => void;
  editPrivacy: () => void;
}) {
  const group = details.mode === "group";
  const university = universities.find(({ code }) => code === details.universityCode);
  const affiliation = university ? `${universityPrefix}${university.name}` : details.universityOther;

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-border bg-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-h5 font-semibold">ข้อมูลผู้เข้าร่วม</h3>
          <button type="button" onClick={editDetails} className="min-h-11 rounded-sm text-label font-semibold text-text-link underline underline-offset-4">แก้ไขข้อมูลผู้เข้าร่วม</button>
        </div>
        <dl className="grid gap-3 pt-2 text-body-sm sm:grid-cols-2">
          <div><dt className="text-text-muted">รูปแบบ</dt><dd>{group ? "หลายคนในรายการเดียว" : "รายบุคคล"} · {details.participants.length} คน</dd></div>
          <div><dt className="text-text-muted">มหาวิทยาลัย / สังกัด</dt><dd className="wrap-break-word">{affiliation}</dd></div>
          {group && <div><dt className="text-text-muted">อีเมลผู้ประสานงาน</dt><dd className="wrap-break-word">{details.coordinatorEmail}</dd></div>}
        </dl>
      </section>

      <ol className="space-y-3">
        {details.participants.map((participant) => (
          <li key={participant.email} className="rounded-lg border border-border p-4 sm:p-5">
            <h3 className="text-h5 font-semibold wrap-break-word">{[participant.prefix, participant.firstName, participant.lastName].filter(Boolean).join(" ")}</h3>
            {participant.firstNameEn && <p className="mt-1 text-body-sm text-text-muted wrap-break-word">{participant.firstNameEn} {participant.lastNameEn}</p>}
            <dl className="mt-3 grid gap-3 text-body-sm sm:grid-cols-2">
              <div><dt className="text-text-muted">อีเมล</dt><dd className="wrap-break-word">{participant.email}</dd></div>
              <div><dt className="text-text-muted">โทรศัพท์</dt><dd>{participant.phone}</dd></div>
              <div><dt className="text-text-muted">หน่วยงาน</dt><dd className="wrap-break-word">{participant.department}</dd></div>
              <div><dt className="text-text-muted">ตำแหน่ง</dt><dd className="wrap-break-word">{participant.position}</dd></div>
              <div><dt className="text-text-muted">อาหาร</dt><dd>{foodOptions.find(({ value }) => value === participant.diet)?.label}</dd></div>
              {participant.diet === "allergy" && <div><dt className="text-text-muted">รายละเอียดการแพ้อาหาร</dt><dd className="wrap-break-word">{participant.dietNote}</dd></div>}
              {participant.attendeeType && <div><dt className="text-text-muted">ประเภทผู้เข้าร่วม</dt><dd>{attendeeTypes.find(({ value }) => value === participant.attendeeType)?.label}</dd></div>}
              {participant.shirtSize && <div><dt className="text-text-muted">ไซซ์เสื้อ</dt><dd>{participant.shirtSize}</dd></div>}
            </dl>
          </li>
        ))}
      </ol>

      <section className="rounded-lg border border-border bg-bg p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-h5 font-semibold">ความเป็นส่วนตัว</h3>
          <button type="button" onClick={editPrivacy} className="min-h-11 rounded-sm text-label font-semibold text-text-link underline underline-offset-4">แก้ไขความเป็นส่วนตัว</button>
        </div>
        <dl className="grid gap-2 text-body-sm">
          <div><dt className="text-text-muted">ประกาศความเป็นส่วนตัว</dt><dd>{privacy.notice ? "รับทราบแล้ว" : "ยังไม่รับทราบ"}</dd></div>
          {group ? (
            <div><dt className="text-text-muted">ความยินยอมเพิ่มเติม</dt><dd>ผู้เข้าร่วมแต่ละคนเป็นผู้เลือกด้วยตนเอง</dd></div>
          ) : (
            <>
              <div><dt className="text-text-muted">แสดงในทำเนียบผู้เข้าร่วม</dt><dd>{privacy.directory ? "ยินยอม" : "ไม่ยินยอม"}</dd></div>
              <div><dt className="text-text-muted">ให้ผู้สนับสนุนติดต่อ</dt><dd>{privacy.sponsor ? "ยินยอม" : "ไม่ยินยอม"}</dd></div>
            </>
          )}
        </dl>
      </section>
    </div>
  );
}
