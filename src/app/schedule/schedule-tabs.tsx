"use client";

import { Clock } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import type { ScheduleDay } from "@/content/site";

const panelId = (id: string) => `schedule-panel-${id}`;

export function ScheduleTabs({ days }: { days: ScheduleDay[] }) {
  const [selected, setSelected] = useState(days[0]?.id);
  const day = days.find(({ id }) => id === selected) ?? days[0];

  return (
    <>
      {days.length > 1 ? (
        <Tabs
          label="เลือกวัน"
          variant="pill"
          items={days.map(({ id, label }) => ({ id, label }))}
          value={selected}
          onChange={setSelected}
          panelId={panelId}
        />
      ) : null}
      <div
        id={panelId(day.id)}
        role={days.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={days.length > 1 ? `tab-${day.id}` : undefined}
        aria-label={days.length > 1 ? undefined : day.label}
      >
        <ol className="overflow-hidden rounded-lg border border-border bg-surface">
          {day.sessions.map((session) => (
            <li key={session.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-border px-6 py-5 last:border-b-0">
              <span className="nums-tabular flex w-40 items-center gap-2 text-body font-semibold text-text-link">
                <Clock size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                <span>{session.time}</span>
              </span>
              <div className="flex min-w-0 flex-[1_1_16rem] flex-col">
                <span className="text-h5 font-semibold text-text-heading">{session.title}</span>
                <span className="text-body-sm text-text-muted">{session.speaker}</span>
              </div>
              <Badge className="h-6">{session.room}</Badge>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
