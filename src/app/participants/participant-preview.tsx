"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Field, SelectField } from "@/components/ui/Field";
import type { University } from "@/content/site";
import { previewParticipants } from "@/mocks/participants";

const statusLabels = {
  confirmed: { label: "ยืนยันแล้ว", tone: "success" },
  pending: { label: "รอยืนยัน", tone: "warning" },
  cancelled: { label: "ยกเลิกแล้ว", tone: "neutral" },
} as const;

export function ParticipantPreview({ universities }: { universities: University[] }) {
  const [query, setQuery] = useState("");
  const [university, setUniversity] = useState("");
  const term = query.trim().toLowerCase();
  const rows = previewParticipants.map((participant) => ({
    ...participant,
    name: `ผู้เข้าร่วมตัวอย่าง ${participant.id}`,
    affiliation: universities.find(({ code }) => code === participant.universityCode)?.name ?? participant.universityCode,
  })).filter((row) =>
    (!university || row.universityCode === university) &&
    `${row.name} ${row.affiliation} ${row.universityCode}`.toLowerCase().includes(term),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="ค้นหารายชื่อตัวอย่าง" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
        <SelectField label="มหาวิทยาลัย" value={university} onChange={(event) => setUniversity(event.target.value)} options={[
          { value: "", label: "ทุกมหาวิทยาลัย" },
          ...universities.map(({ code, shortName }) => ({ value: code, label: shortName })),
        ]} />
      </div>
      <p role="status" className="text-body-sm text-text-muted">{rows.length ? `พบ ${rows.length} รายการตัวอย่าง` : "ไม่พบรายชื่อตัวอย่างที่ตรงกับตัวกรอง"}</p>
      {rows.length ? (
        <ul aria-label="รายชื่อตัวอย่าง" className="divide-y divide-border rounded-md border border-border">
          {rows.map(({ id, name, affiliation, status }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <p className="text-body font-semibold text-text-heading">{name}</p>
                <p className="text-body-sm text-text-muted">{affiliation}</p>
              </div>
              <Badge tone={statusLabels[status].tone}>{statusLabels[status].label}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
