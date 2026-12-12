import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";

describe("/ (Home)", () => {
  it("renders the dark hero with eyebrow, full title, and one gold CTA", async () => {
    render(await HomePage());
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    expect(hero).toHaveClass("theme-dark");
    expect(within(hero).getByText("ARIT NET 11 · RMUTL")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "การประชุมเครือข่ายสำนักวิทยบริการและเทคโนโลยีสารสนเทศ 9 มทร. ครั้งที่ 11",
    );
    expect(within(hero).getByRole("link", { name: "ลงทะเบียน" })).toHaveClass("bg-accent");
    expect(within(hero).getByRole("link", { name: "ดูกำหนดการ" })).toHaveAttribute("href", "/schedule");
    expect(within(hero).getByText("[วันที่ · รอประกาศ]")).toBeInTheDocument();
    expect(within(hero).getByText("[สถานที่ · รอประกาศ]")).toBeInTheDocument();
    expect(within(hero).getByText("มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา")).toBeInTheDocument();
    expect(within(hero).getByText("ช่วงเปิดลงทะเบียน: [รอประกาศ]")).toBeInTheDocument();
    expect(document.querySelectorAll(".bg-accent")).toHaveLength(1);
  });

  it("sets the hero title on three fixed lines", async () => {
    render(await HomePage());
    const lines = Array.from(screen.getByRole("heading", { level: 1 }).querySelectorAll(":scope > span")).map((s) => s.textContent);
    expect(lines).toEqual(["การประชุมเครือข่าย", "สำนักวิทยบริการและเทคโนโลยีสารสนเทศ", "9 มทร. ครั้งที่ 11"]);
  });

  it("dresses the hero in the primary logo over the lantern background", async () => {
    render(await HomePage());
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    const logo = within(hero).getByRole("img", { name: "ARIT NET 11 · 9 Rajamangala University" });
    expect(logo.getAttribute("src")).toContain("/brand/logo-primary-on-dark.svg");
    const background = hero.querySelector('img[src*="hero-bg"]')!;
    expect(background).not.toBeNull();
    expect(background.getAttribute("srcset")).toBe("/brand/hero-bg-1280.webp 1280w, /brand/hero-bg.webp 2560w");
    expect(background).toHaveAttribute("alt", "");
    expect(background).toHaveAttribute("aria-hidden", "true");
  });

  it("shows about stats, the four participant cards, and the CTA band in order", async () => {
    render(await HomePage());
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings.slice(0, 4)).toEqual(["ข่าวประชาสัมพันธ์", "เกี่ยวกับงาน", "ข้อมูลสำหรับผู้เข้าร่วม", "ลงทะเบียนเข้าร่วมงาน"]);
    const announcements = screen.getByRole("region", { name: "ข่าวประชาสัมพันธ์" });
    expect(within(announcements).getByRole("link", { name: "ดูหนังสือเชิญ" })).toHaveAttribute("href", "/documents");
    expect(within(announcements).getByRole("link", { name: "ทดลองกรอกแบบฟอร์ม" })).toHaveAttribute("href", "/registration?preview=1");
    expect(screen.getByText("มหาวิทยาลัยในเครือข่าย").nextSibling).toHaveTextContent("9");
    expect(screen.getByText("ครั้งที่").nextSibling).toHaveTextContent("11");
    expect(screen.getByRole("link", { name: "อ่านเกี่ยวกับงาน" })).toHaveAttribute("href", "/about");
    for (const [title, link, href] of [
      ["กำหนดการ", "ดูกำหนดการ", "/schedule"],
      ["วิทยากร", "ดูวิทยากร", "/speakers"],
      ["สถานที่", "ดูสถานที่", "/venue"],
      ["ผู้สนับสนุน", "ดูผู้สนับสนุน", "/sponsors"],
    ]) {
      const card = screen.getByRole("heading", { level: 3, name: title }).closest("article")!;
      expect(within(card).getByRole("link", { name: link })).toHaveAttribute("href", href);
    }
  });
});
