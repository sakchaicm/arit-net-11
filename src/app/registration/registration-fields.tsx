import { Plus, Trash2 } from "lucide-react";
import { universities, universityPrefix } from "@/config/universities";
import {
  attendeeTypes,
  foodOptions,
  maxParticipants,
  shirtSizes,
  type FieldErrors,
  type ParticipantFields,
  type RegistrationDetails,
} from "@/modules/registration/schema";

export type ParticipantRow = { id: number; fields: ParticipantFields };

export function newParticipant(id: number): ParticipantRow {
  return {
    id,
    fields: {
      prefix: "", firstName: "", lastName: "", firstNameEn: "", lastNameEn: "", email: "",
      phone: "", department: "", position: "", attendeeType: "", diet: "", dietNote: "", shirtSize: "",
    },
  };
}

type FieldProps = {
  path: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: (path: string) => void;
  error?: string;
  required?: boolean;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  maxLength?: number;
  options?: readonly { value: string; label: string }[];
};

function Field({ path, label, value, onChange, onBlur, error, required, type = "text", autoComplete, maxLength, options }: FieldProps) {
  const id = `registration-${path.replaceAll(".", "-")}`;
  const props = {
    id,
    value,
    required,
    autoComplete,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onBlur: () => onBlur(path),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange(event.target.value),
    className: "min-h-11 w-full rounded-md border border-border-control bg-surface px-3 py-2 text-body text-text aria-invalid:border-danger",
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-label font-medium text-text-heading">
        {label}{required ? " (จำเป็น)" : ""}
      </label>
      {options ? (
        <select {...props}>
          <option value="">{required ? "กรุณาเลือก" : "ไม่ระบุ"}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : <input {...props} type={type} maxLength={maxLength} />}
      {error && <p id={`${id}-error`} className="mt-1 text-body-sm text-danger">{error}</p>}
    </div>
  );
}

const universityOptions = [
  ...universities.map(({ code, name }) => ({ value: code, label: `${universityPrefix}${name}` })),
  { value: "OTHER", label: "อื่น ๆ" },
];

const participantFields: readonly (Omit<FieldProps, "path" | "value" | "onChange" | "onBlur" | "error"> & { key: keyof ParticipantFields })[] = [
  { key: "prefix", label: "คำนำหน้า", autoComplete: "honorific-prefix", maxLength: 50 },
  { key: "firstName", label: "ชื่อ", required: true, autoComplete: "given-name", maxLength: 150 },
  { key: "lastName", label: "นามสกุล", required: true, autoComplete: "family-name", maxLength: 150 },
  { key: "firstNameEn", label: "ชื่อภาษาอังกฤษ", maxLength: 150 },
  { key: "lastNameEn", label: "นามสกุลภาษาอังกฤษ", maxLength: 150 },
  { key: "attendeeType", label: "ประเภทผู้เข้าร่วม", options: attendeeTypes },
  { key: "email", label: "อีเมล", required: true, type: "email", autoComplete: "email", maxLength: 254 },
  { key: "phone", label: "โทรศัพท์", required: true, type: "tel", autoComplete: "tel", maxLength: 40 },
  { key: "department", label: "หน่วยงาน", required: true, maxLength: 255 },
  { key: "position", label: "ตำแหน่ง", required: true, autoComplete: "organization-title", maxLength: 255 },
  { key: "diet", label: "อาหาร", required: true, options: foodOptions },
  { key: "shirtSize", label: "ไซซ์เสื้อ", options: shirtSizes.map((size) => ({ value: size, label: size })) },
];

type Props = {
  details: Omit<RegistrationDetails, "participants">;
  participants: readonly ParticipantRow[];
  errors: FieldErrors;
  onChange: <Key extends keyof Omit<RegistrationDetails, "participants">>(key: Key, value: RegistrationDetails[Key]) => void;
  onParticipantChange: (id: number, key: keyof ParticipantFields, value: string) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
  onBlur: (path: string) => void;
};

export function RegistrationFields({ details, participants, errors, onChange, onParticipantChange, onAdd, onRemove, onBlur }: Props) {
  const group = details.mode === "group";

  return (
    <div className="space-y-7">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-label font-semibold text-text-heading">รูปแบบการลงทะเบียน</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([{ value: "individual", label: "รายบุคคล" }, { value: "group", label: "หลายคนในรายการเดียว" }] as const).map(({ value, label }) => (
            <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-border-control px-3 py-2 text-label has-[:checked]:border-primary has-[:checked]:bg-navy-50">
              <input name="registration-mode" type="radio" className="size-4 shrink-0 accent-primary" checked={details.mode === value} onChange={() => onChange("mode", value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-4">
        <Field path="universityCode" label="มหาวิทยาลัย / สังกัด" value={details.universityCode} required options={universityOptions} onChange={(value) => onChange("universityCode", value)} onBlur={onBlur} error={errors.universityCode} />
        {details.universityCode === "OTHER" && (
          <Field path="universityOther" label="ระบุชื่อสังกัด" value={details.universityOther} required maxLength={200} onChange={(value) => onChange("universityOther", value)} onBlur={onBlur} error={errors.universityOther} />
        )}
        {group && (
          <Field path="coordinatorEmail" label="อีเมลผู้ประสานงาน" value={details.coordinatorEmail} required type="email" autoComplete="section-coordinator email" maxLength={254} onChange={(value) => onChange("coordinatorEmail", value)} onBlur={onBlur} error={errors.coordinatorEmail} />
        )}
      </div>

      {participants.map(({ id, fields: participant }, index) => (
        <fieldset key={id} className="min-w-0 rounded-lg border border-border px-4 pb-5 pt-2 sm:px-5">
          <legend className="px-2 text-h5 font-semibold text-text-heading">ผู้เข้าร่วมคนที่ {index + 1}</legend>
          {group && participants.length > 1 && (
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => onRemove(id)} className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-label text-danger hover:underline">
                <Trash2 size={16} aria-hidden="true" /> นำผู้เข้าร่วมคนที่ {index + 1} ออก
              </button>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {participantFields.map(({ key, autoComplete, ...field }) => {
              const path = `participants.${index}.${key}`;
              return (
                <Field
                  {...field}
                  key={key}
                  path={path}
                  value={participant[key]}
                  autoComplete={autoComplete ? `section-attendee${id} ${autoComplete}` : undefined}
                  error={errors[path]}
                  onBlur={onBlur}
                  onChange={(value) => onParticipantChange(id, key, value)}
                />
              );
            })}
            {participant.diet === "allergy" && (
              <Field path={`participants.${index}.dietNote`} label="รายละเอียดการแพ้อาหาร" value={participant.dietNote} required maxLength={500} onChange={(value) => onParticipantChange(id, "dietNote", value)} onBlur={onBlur} error={errors[`participants.${index}.dietNote`]} />
            )}
          </div>
        </fieldset>
      ))}
      {group && (
        <div>
          <button id="registration-add-participant" type="button" onClick={onAdd} disabled={participants.length >= maxParticipants} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border-control px-3 text-label font-semibold text-text-link hover:bg-navy-50 disabled:opacity-60">
            <Plus size={18} aria-hidden="true" /> เพิ่มผู้เข้าร่วม
          </button>
          {participants.length >= maxParticipants && <p className="mt-2 text-body-sm text-text-muted">ครบ {maxParticipants} คนต่อรายการแล้ว</p>}
        </div>
      )}
    </div>
  );
}
