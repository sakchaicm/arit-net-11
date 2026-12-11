import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import SchedulePage from "@/app/schedule/page";
import * as content from "@/content/site";

afterEach(() => vi.restoreAllMocks());

describe("/schedule", () => {
  it("shows the pending notice, day tabs and sessions", async () => {
    render(await SchedulePage());
    expect(screen.getByRole("heading", { level: 1, name: "กำหนดการ" })).toBeInTheDocument();
    expect(screen.getByText("กำหนดการแบ่งตามวันและห้องประชุม")).toBeInTheDocument();
    expect(screen.getByText("กำหนดการจะประกาศเร็ว ๆ นี้ จำนวนวันและช่วงเวลารอผู้จัดงานยืนยัน")).toBeInTheDocument();
    const tablist = screen.getByRole("tablist", { name: "เลือกวัน" });
    expect(within(tablist).getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["[วันที่ 1]", "[วันที่ 2]"]);
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveAttribute("aria-labelledby", "tab-day-1");
    expect(within(panel).getAllByRole("listitem")).toHaveLength(6);
    expect(within(panel).getByText("[หัวข้อช่วงที่ 1]")).toBeInTheDocument();
    expect(within(panel).getAllByText("[ห้อง]")).toHaveLength(6);
    expect(screen.getByText("เวลาทั้งหมดเป็นเวลาประเทศไทย กำหนดการอาจเปลี่ยนแปลงได้")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
  });

  it("switches days with the tabs", async () => {
    const user = userEvent.setup();
    render(await SchedulePage());
    await user.click(screen.getByRole("tab", { name: "[วันที่ 2]" }));
    expect(screen.getByRole("tab", { name: "[วันที่ 2]" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "schedule-panel-day-2");
  });

  it("renders only the empty-state alert when there are no sessions", async () => {
    vi.spyOn(content, "getSchedule").mockResolvedValue({ status: "published", days: [] });
    render(await SchedulePage());
    expect(screen.getByText("กำหนดการจะประกาศเร็ว ๆ นี้ จำนวนวันและช่วงเวลารอผู้จัดงานยืนยัน")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });
});
