import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import LoginPage from "@/app/login/page";
import { loginLinkSentMessage } from "@/app/login/messages";

describe("/login", () => {
  it("renders the dark panel, email field and links from the design", async () => {
    render(await LoginPage({ searchParams: Promise.resolve({}) }));
    const panel = screen.getByText("บัตร QR และความคืบหน้าการเยี่ยมชมบูธ อยู่ในบัญชีของท่าน").closest(".theme-dark")!;
    expect(within(panel as HTMLElement).getByRole("img", { name: "ARIT NET 11 — 9 Rajamangala University" })).toHaveAttribute(
      "src",
      "/brand/logo-horizontal-on-dark.svg",
    );
    expect(screen.getByRole("heading", { level: 1, name: "เข้าสู่ระบบ" })).toBeInTheDocument();
    expect(screen.getByLabelText("อีเมล (จำเป็น)")).toHaveAttribute("type", "email");
    expect(screen.getByText("ลิงก์จะส่งไปที่อีเมลนี้และมีอายุจำกัด")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ส่งลิงก์เข้าสู่ระบบ" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ยังไม่ได้ลงทะเบียน? ลงทะเบียนเข้าร่วมงาน" })).toHaveAttribute("href", "/registration");
    expect(screen.getByRole("link", { name: "เจ้าหน้าที่และผู้สนับสนุน เข้าสู่ระบบที่นี่" })).toHaveAttribute("href", "/login?for=staff");
  });

  it("shows a Thai error for an invalid email", async () => {
    const user = userEvent.setup();
    render(await LoginPage({ searchParams: Promise.resolve({}) }));
    await user.type(screen.getByLabelText("อีเมล (จำเป็น)"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "ส่งลิงก์เข้าสู่ระบบ" }));
    const input = await screen.findByLabelText("อีเมล (จำเป็น)");
    expect(await screen.findByText("กรอกอีเมลให้ถูกต้อง")).toBeInTheDocument();
    expect(screen.getByLabelText("อีเมล (จำเป็น)")).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveValue("not-an-email");
  });

  it("shows the same neutral message for any valid email", async () => {
    const user = userEvent.setup();
    render(await LoginPage({ searchParams: Promise.resolve({}) }));
    await user.type(screen.getByLabelText("อีเมล (จำเป็น)"), "nobody@example.ac.th");
    await user.click(screen.getByRole("button", { name: "ส่งลิงก์เข้าสู่ระบบ" }));
    expect(await screen.findByText(loginLinkSentMessage)).toBeInTheDocument();
  });
});
