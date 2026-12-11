import { Field, SelectField } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import {
  attendeeTypes,
  dietOptions,
  prefixOptions,
  universityOptions,
  type FieldErrors,
} from "@/modules/registration/schema";

export interface ParticipantValues {
  prefix: string;
  firstNameTh: string;
  lastNameTh: string;
  fullNameEn: string;
  email: string;
  phone: string;
  universityCode: string;
  organization: string;
  position: string;
  attendeeType: string;
  diet: string;
  dietNote: string;
}

export type ParticipantKey = keyof ParticipantValues;

export interface ParticipantRow {
  id: number;
  values: ParticipantValues;
}

export function emptyParticipant(id: number): ParticipantRow {
  return {
    id,
    values: {
      prefix: "",
      firstNameTh: "",
      lastNameTh: "",
      fullNameEn: "",
      email: "",
      phone: "",
      universityCode: "",
      organization: "",
      position: "",
      attendeeType: "",
      diet: "normal",
      dietNote: "",
    },
  };
}

/** DOM id of a participant control, shared by the error summary. */
export function participantFieldId(rowId: number, key: ParticipantKey) {
  return key === "diet" ? `reg-${rowId}-diet-normal` : `reg-${rowId}-${key}`;
}

const dietLabels: Record<string, string> = { allergy: "แพ้อาหาร (ระบุในขั้นถัดไป)" };

const legendBase = "p-0 font-display font-semibold text-text-heading";
const rowClass = "flex flex-wrap gap-5";
const cellClass = "min-w-0 flex-[1_1_16rem]";

interface ParticipantFieldsProps {
  row: ParticipantRow;
  /** Error key prefix, e.g. `participants.0`. */
  path: string;
  errors: FieldErrors;
  onChange: (rowId: number, key: ParticipantKey, value: string) => void;
  /** Group rows use smaller sub-headings. */
  compact?: boolean;
}

/** Step ① fields for one attendee, grouped as in the design: ข้อมูลส่วนตัว · สังกัด · อาหาร. */
export function ParticipantFields({ row, path, errors, onChange, compact = false }: ParticipantFieldsProps) {
  const { id, values } = row;
  const error = (key: ParticipantKey) => errors[`${path}.${key}`];
  const bind = (key: ParticipantKey) => ({
    id: participantFieldId(id, key),
    value: values[key],
    error: error(key),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange(id, key, event.target.value),
  });
  const legendSize = compact ? "text-h5" : "text-h4";
  const legend = cn(legendBase, legendSize, "mb-5");
  const autoSection = compact ? `section-attendee${id} ` : "";

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex min-w-0 flex-col gap-5">
        <legend className={legend}>ข้อมูลส่วนตัว</legend>
        <div className={rowClass}>
          <div className={cellClass}>
            <SelectField label="คำนำหน้า" required placeholder="เลือกคำนำหน้า" options={prefixOptions} autoComplete={`${autoSection}honorific-prefix`} {...bind("prefix")} />
          </div>
          <div className={cellClass}>
            <Field label="ชื่อ" required autoComplete={`${autoSection}given-name`} maxLength={150} {...bind("firstNameTh")} />
          </div>
          <div className={cellClass}>
            <Field label="นามสกุล" required autoComplete={`${autoSection}family-name`} maxLength={150} {...bind("lastNameTh")} />
          </div>
        </div>
        <div className={rowClass}>
          <div className={cellClass}>
            <Field label="ชื่อ–นามสกุล ภาษาอังกฤษ" required hint="ใช้แสดงบนบัตรเข้างาน" autoComplete={`${autoSection}name`} lang="en" maxLength={200} {...bind("fullNameEn")} />
          </div>
        </div>
        <div className={rowClass}>
          <div className={cellClass}>
            <Field
              label="อีเมล"
              required
              type="email"
              inputMode="email"
              placeholder="name@example.ac.th"
              hint="ใช้รับลิงก์ยืนยันและบัตร QR"
              autoComplete={`${autoSection}email`}
              maxLength={254}
              {...bind("email")}
            />
          </div>
          <div className={cellClass}>
            <Field label="โทรศัพท์" required type="tel" inputMode="tel" autoComplete={`${autoSection}tel`} maxLength={40} {...bind("phone")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="flex min-w-0 flex-col gap-5">
        <legend className={legend}>สังกัด</legend>
        <div className={rowClass}>
          <div className={cellClass}>
            <SelectField label="มหาวิทยาลัย" required placeholder="เลือกสังกัด" options={universityOptions} {...bind("universityCode")} />
          </div>
          <div className={cellClass}>
            <Field label="หน่วยงาน" required autoComplete={`${autoSection}organization`} maxLength={255} {...bind("organization")} />
          </div>
        </div>
        <div className={rowClass}>
          <div className={cellClass}>
            <Field label="ตำแหน่ง" autoComplete={`${autoSection}organization-title`} maxLength={255} {...bind("position")} />
          </div>
          <div className={cellClass}>
            <SelectField label="ประเภทผู้เข้าร่วม" required placeholder="เลือกประเภทผู้เข้าร่วม" options={attendeeTypes} {...bind("attendeeType")} />
          </div>
        </div>
      </fieldset>

      <fieldset className="min-w-0" aria-describedby={error("diet") ? `reg-${id}-diet-error` : undefined}>
        <legend className={cn(legendBase, legendSize, "mb-2")}>อาหาร (จำเป็น)</legend>
        <div className="flex flex-wrap gap-x-8 gap-y-1">
          {dietOptions.map((option) => (
            <label key={option.value} className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-body text-text">
              <input
                id={`reg-${id}-diet-${option.value}`}
                type="radio"
                name={`diet-${id}`}
                value={option.value}
                checked={values.diet === option.value}
                onChange={() => onChange(id, "diet", option.value)}
                className="size-5 shrink-0 accent-primary"
              />
              <span>{dietLabels[option.value] ?? option.label}</span>
            </label>
          ))}
        </div>
        {error("diet") ? (
          <p id={`reg-${id}-diet-error`} className="text-caption font-semibold text-danger-on-subtle">
            {error("diet")}
          </p>
        ) : null}
      </fieldset>
    </div>
  );
}
