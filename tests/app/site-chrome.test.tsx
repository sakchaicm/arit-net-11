import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteShell } from "@/components/site/SiteShell";
import { getEventSummary } from "@/content/site";

async function renderShell(path = "/about") {
  const event = await getEventSummary();
  return render(
    <SiteShell currentPath={path} event={event}>
      <p>เนื้อหา</p>
    </SiteShell>,
  );
}

describe("SiteHeader", () => {
  it("links the logo home and lists the main menu in design order", async () => {
    await renderShell();
    const banner = screen.getByRole("banner");
    const logo = within(banner).getByRole("img", { name: "ARIT NET 11 — 9 Rajamangala University" });
    expect(logo).toHaveAttribute("src", "/brand/logo-horizontal-on-light.svg");
    expect(logo.closest("a")).toHaveAttribute("href", "/");

    const nav = within(banner).getByRole("navigation", { name: "เมนูหลัก" });
    const labels = within(nav)
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);
    expect(labels.slice(0, 6)).toEqual([
      ["เกี่ยวกับงาน", "/about"],
      ["กำหนดการ", "/schedule"],
      ["วิทยากร", "/speakers"],
      ["สถานที่", "/venue"],
      ["ผู้สนับสนุน", "/sponsors"],
      ["ติดต่อ", "/contact"],
    ]);
    expect(within(banner).getAllByRole("link", { name: "เข้าสู่ระบบ" })[0]).toHaveAttribute("href", "/login");
    expect(within(banner).getByRole("link", { name: "ลงทะเบียน" })).toHaveAttribute("href", "/registration");
  });

  it("marks the current page with aria-current", async () => {
    await renderShell("/schedule");
    const nav = screen.getByRole("navigation", { name: "เมนูหลัก" });
    expect(within(nav).getByRole("link", { name: "กำหนดการ" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "วิทยากร" })).not.toHaveAttribute("aria-current");
  });

  it("toggles the mobile menu with aria-expanded and closes on Escape", async () => {
    const user = userEvent.setup();
    await renderShell();
    const toggle = screen.getByRole("button", { name: "เปิดเมนู" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "site-menu");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("ปิดเมนู");
    within(screen.getByRole("navigation", { name: "เมนูหลัก" })).getByRole("link", { name: "กำหนดการ" }).focus();
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});

describe("SiteNav mobile menu", () => {
  it("uses the same supplied links and current page when opening the menu", async () => {
    const user = userEvent.setup();
    render(
      <SiteNav
        currentPath="/contact"
        links={[{ path: "/contact", label: "ติดต่อผู้จัดงาน" }]}
        login={{ path: "/login", label: "เข้าสู่ระบบ" }}
        registration={{ path: "/registration", label: "ลงทะเบียน" }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "เปิดเมนู" }));
    const menu = screen.getByRole("navigation", { name: "เมนูหลัก" });
    const [contact, login] = within(menu).getAllByRole("link");
    expect(contact).toHaveTextContent("ติดต่อผู้จัดงาน");
    expect(contact).toHaveAttribute("href", "/contact");
    expect(contact).toHaveAttribute("aria-current", "page");
    expect(login).toHaveAttribute("href", "/login");
  });

  it("closes on Escape while focus is on the toggle", async () => {
    const user = userEvent.setup();
    await renderShell();
    const toggle = screen.getByRole("button", { name: "เปิดเมนู" });
    await user.click(toggle);
    expect(toggle).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes on a click outside but not on a click inside the menu", async () => {
    const user = userEvent.setup();
    await renderShell();
    const toggle = screen.getByRole("button", { name: "เปิดเมนู" });
    await user.click(toggle);
    await user.click(screen.getByRole("navigation", { name: "เมนูหลัก" }));
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByText("เนื้อหา"));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

describe("SiteFooter", () => {
  it("has the three design columns and links to /privacy", async () => {
    await renderShell();
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveClass("theme-dark");
    expect(within(footer).getByRole("img", { name: "ARIT NET 11 — 9 Rajamangala University" })).toHaveAttribute(
      "src",
      "/brand/logo-lockup-on-dark.svg",
    );
    expect(within(footer).getByText(/สำนักวิทยบริการและเทคโนโลยีสารสนเทศ/)).toBeInTheDocument();
    expect(within(footer).getByRole("heading", { name: "เมนู" })).toBeInTheDocument();
    expect(within(footer).getByRole("heading", { name: "ติดต่อผู้จัดงาน" })).toBeInTheDocument();
    expect(within(footer).queryByRole("link", { name: "ติดต่อ", exact: true })).not.toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "ช่องทางติดต่อผู้จัดงาน" })).toHaveAttribute("href", "/contact");
    expect(within(footer).getByRole("link", { name: "นโยบายความเป็นส่วนตัว" })).toHaveAttribute("href", "/privacy");
    expect(within(footer).getByText("ARIT NET 11 · มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา")).toBeInTheDocument();
  });

  it("offers a skip link to the main content", async () => {
    await renderShell();
    expect(screen.getByRole("link", { name: "ข้ามไปยังเนื้อหา" })).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });
});

describe("PageHero and CtaBand", () => {
  it("renders the breadcrumb หน้าแรก / current", () => {
    render(<PageHero crumb="วิทยากร" title="วิทยากร" lead="นำ" />);
    const crumbs = screen.getByRole("navigation", { name: "เส้นทาง" });
    expect(within(crumbs).getByRole("link", { name: "หน้าแรก" })).toHaveAttribute("href", "/");
    expect(within(crumbs).getByText("วิทยากร")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { level: 1, name: "วิทยากร" })).toBeInTheDocument();
  });

  it("shows [รอประกาศ] when the registration window is not set", () => {
    render(<CtaBand registrationWindow={null} />);
    expect(screen.getByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
    expect(screen.getByText(/ช่วงเปิดลงทะเบียน: \[รอประกาศ\]/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ลงทะเบียน" })).toHaveAttribute("href", "/registration");
  });
});
