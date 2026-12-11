import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "@/app/privacy/page";

describe("/privacy", () => {
  it("shows the notice with its version in the site chrome", async () => {
    render(await PrivacyPage());
    expect(screen.getByRole("heading", { level: 1, name: "นโยบายความเป็นส่วนตัว" })).toBeInTheDocument();
    expect(screen.getByText("ฉบับ 2026-12-v1")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "วัตถุประสงค์" })).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});
