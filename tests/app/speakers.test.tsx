import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SpeakersPage from "@/app/speakers/page";
import * as content from "@/content/site";

afterEach(() => vi.restoreAllMocks());

describe("/speakers", () => {
  it("renders 8 speaker cards with photo slots", async () => {
    render(await SpeakersPage());
    expect(screen.getByRole("heading", { level: 1, name: "วิทยากร" })).toBeInTheDocument();
    expect(screen.getAllByText("รายชื่อวิทยากรจะประกาศเมื่อผู้จัดงานยืนยัน")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "[ชื่อวิทยากร ท่านที่ 1]" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "[ชื่อวิทยากร ท่านที่ 8]" })).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: "ภาพวิทยากร" })).toHaveLength(8);
    expect(screen.getAllByText("[ตำแหน่ง · สังกัด]")).toHaveLength(8);
    expect(screen.getAllByText("[หัวข้อบรรยาย]")).toHaveLength(8);
    expect(screen.getByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
  });

  it("shows the empty-state alert when no speakers are announced", async () => {
    vi.spyOn(content, "getSpeakers").mockResolvedValue([]);
    render(await SpeakersPage());
    expect(screen.getByRole("status")).toHaveTextContent("รายชื่อวิทยากรจะประกาศเมื่อผู้จัดงานยืนยัน");
    expect(screen.queryByRole("img", { name: "ภาพวิทยากร" })).not.toBeInTheDocument();
  });
});
