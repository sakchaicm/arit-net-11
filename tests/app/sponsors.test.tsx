import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SponsorsPage from "@/app/sponsors/page";
import * as content from "@/content/site";

afterEach(() => vi.restoreAllMocks());

describe("/sponsors", () => {
  it("shows the pending alert with logo slots, booth steps and contact card (no CTA band)", async () => {
    render(await SponsorsPage());
    expect(screen.getByRole("heading", { level: 1, name: "ผู้สนับสนุน" })).toBeInTheDocument();
    expect(screen.getByText("ผู้สนับสนุนและบูธภายในงาน ARIT NET 11")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("รายชื่อและระดับของผู้สนับสนุนจะประกาศเมื่อผู้จัดงานยืนยัน");
    expect(screen.getAllByRole("img", { name: "โลโก้ผู้สนับสนุน" })).toHaveLength(12);

    const booth = screen.getByRole("heading", { name: "กิจกรรมเยี่ยมชมบูธ" }).closest("section")!;
    expect(within(booth).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "แสดงบัตร QR",
      "เยี่ยมชมบูธที่กำหนด",
      "ลุ้นรางวัล",
    ]);
    expect(screen.getByRole("heading", { name: "สนใจร่วมสนับสนุนงาน" })).toBeInTheDocument();
    expect(screen.getByText("ติดต่อผู้จัดงานที่ [อีเมล] หรือ [โทรศัพท์]")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ติดต่อผู้จัดงาน" })).toHaveAttribute("href", "#contact");
    expect(screen.queryByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).not.toBeInTheDocument();
  });

  it("groups announced sponsors by tier", async () => {
    vi.spyOn(content, "getSponsorsByTier").mockResolvedValue([
      { tier: "ผู้สนับสนุนหลัก", sponsors: [{ id: "s1", name: "บริษัทตัวอย่าง", logoUrl: null }] },
    ]);
    render(await SponsorsPage());
    expect(screen.getByRole("heading", { level: 2, name: "ผู้สนับสนุนหลัก" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "บริษัทตัวอย่าง" })).toBeInTheDocument();
    expect(screen.queryByText("รายชื่อและระดับของผู้สนับสนุนจะประกาศเมื่อผู้จัดงานยืนยัน")).not.toBeInTheDocument();
  });
});
