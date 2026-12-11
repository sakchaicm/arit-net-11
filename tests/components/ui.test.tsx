import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { LogoPlaceholder } from "@/components/LogoPlaceholder";

describe("Button", () => {
  it("accent uses navy text and md is at least 44px tall", () => {
    render(<Button variant="accent">ลงทะเบียน</Button>);
    const btn = screen.getByRole("button", { name: "ลงทะเบียน" });
    expect(btn.className).toContain("text-on-accent");
    expect(btn.className).toContain("min-h-11");
  });

  it("sizes map to 36/44/48/56px", () => {
    render(
      <>
        <Button size="sm">a</Button>
        <Button size="lg">c</Button>
        <Button size="xl">d</Button>
      </>,
    );
    expect(screen.getByText("a").className).toContain("min-h-9");
    expect(screen.getByText("c").className).toContain("min-h-12");
    expect(screen.getByText("d").className).toContain("min-h-14");
  });

  it("asChild renders the child element", () => {
    render(
      <Button asChild>
        <a href="/registration">ไป</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "ไป" });
    expect(link).toHaveAttribute("href", "/registration");
    expect(link.className).toContain("min-h-11");
  });
});

describe("Field", () => {
  it("wires error text via aria-describedby and aria-invalid", () => {
    render(<Field label="อีเมล" error="กรอกอีเมลให้ถูกต้อง" />);
    const input = screen.getByLabelText(/อีเมล/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const id = input.getAttribute("aria-describedby");
    expect(id).toBeTruthy();
    expect(document.getElementById(id!)).toHaveTextContent("กรอกอีเมลให้ถูกต้อง");
  });

  it("marks required and optional labels", () => {
    render(
      <>
        <Field label="ชื่อ" required />
        <Field label="หน่วยงาน" />
      </>,
    );
    expect(screen.getByText(/ชื่อ/)).toHaveTextContent("ชื่อ (จำเป็น)");
    expect(screen.getByText(/หน่วยงาน/)).toHaveTextContent("หน่วยงาน (ไม่บังคับ)");
  });
});

describe("Tabs", () => {
  it("moves selection with ArrowRight", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        label="วัน"
        items={[
          { id: "d1", label: "วันที่ 1" },
          { id: "d2", label: "วันที่ 2" },
        ]}
      />,
    );
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    const [t1, t2] = screen.getAllByRole("tab");
    expect(t1).toHaveAttribute("aria-selected", "true");
    t1.focus();
    await user.keyboard("{ArrowRight}");
    expect(t2).toHaveAttribute("aria-selected", "true");
    expect(t2).toHaveFocus();
  });
});

describe("Alert", () => {
  it("renders an svg icon with the text", () => {
    const { container } = render(<Alert tone="warning">ที่นั่งใกล้เต็ม</Alert>);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.getByText("ที่นั่งใกล้เต็ม")).toBeInTheDocument();
  });
});

describe("LogoPlaceholder", () => {
  it("is a named img", () => {
    render(<LogoPlaceholder variant="on-light" height={40} />);
    expect(
      screen.getByRole("img", { name: "ARIT NET 11 — 9 Rajamangala University" }),
    ).toBeInTheDocument();
  });
});
