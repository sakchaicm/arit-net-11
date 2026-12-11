import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactPage from "@/app/contact/page";
import DocumentsPage from "@/app/documents/page";
import ParticipantsPage from "@/app/participants/page";
import { lookupRegistrationStatus } from "@/app/participants/actions";
import * as siteContent from "@/content/site";
import { readRegistrationStatus } from "@/modules/registration/repository";

vi.mock("@/modules/registration/repository", () => ({ readRegistrationStatus: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe("attendee information", () => {
  it("shows the official office channels and links to the venue separately", async () => {
    render(await ContactPage());
    const main = screen.getByRole("main");
    expect(within(main).getByRole("link", { name: "arit@rmutl.ac.th" })).toHaveAttribute("href", "mailto:arit@rmutl.ac.th");
    expect(within(main).getByRole("link", { name: "สถานที่จัดงานและที่พัก" })).toHaveAttribute("href", "/venue");
  });

  it("lists nine universities and links to an invitation only after it is configured", async () => {
    const invitations = await siteContent.getInvitationDocuments();
    const [first, ...rest] = invitations;
    vi.spyOn(siteContent, "getInvitationDocuments").mockResolvedValue([
      { ...first, document: { url: "/invitations/example.pdf" } }, ...rest,
    ]);
    render(await DocumentsPage());
    const list = within(screen.getByRole("region", { name: "หนังสือเชิญแยกตามมหาวิทยาลัย" }));
    expect(list.getAllByRole("listitem")).toHaveLength(9);
    expect(list.getAllByText("รอเผยแพร่")).toHaveLength(8);
    expect(list.getByRole("link", { name: `เปิดหนังสือเชิญ ${first.shortName}` })).toHaveAttribute("href", "/invitations/example.pdf");
  });

  it("keeps sample names out of the default page and filters them in preview", async () => {
    const user = userEvent.setup();
    const regular = render(await ParticipantsPage({ searchParams: Promise.resolve({}) }));
    expect(screen.queryByRole("list", { name: "รายชื่อตัวอย่าง" })).not.toBeInTheDocument();
    regular.unmount();

    render(await ParticipantsPage({ searchParams: Promise.resolve({ preview: "1" }) }));
    const list = within(screen.getByRole("region", { name: "รายชื่อผู้เข้าร่วม" }));
    expect(list.getAllByRole("listitem")).toHaveLength(4);
    await user.selectOptions(list.getByRole("combobox", { name: /มหาวิทยาลัย/ }), "RMUTL");
    expect(list.getAllByRole("listitem")).toHaveLength(2);
    await user.type(list.getByRole("searchbox", { name: /ค้นหารายชื่อตัวอย่าง/ }), "02");
    expect(list.getAllByRole("listitem")).toHaveLength(1);
    expect(list.getByRole("listitem")).toHaveTextContent("รอยืนยัน");
  });
});

describe("registration status lookup", () => {
  const reference = "b7922545-5d49-453d-8626-a8b1d97d11b8";

  it("validates both fields before accessing the database", async () => {
    const invalid = await lookupRegistrationStatus({ status: "idle" }, new FormData());
    expect(invalid.status).toBe("invalid");
    expect(readRegistrationStatus).not.toHaveBeenCalled();
  });

  it("reads aggregate status with both keys while registration is closed", async () => {
    vi.stubEnv("REGISTRATION_OPEN", "false");
    vi.stubEnv("DATABASE_URL", "mysql://example.invalid/test");
    const data = new FormData();
    data.set("reference", reference.toUpperCase());
    data.set("email", " SAMPLE@example.com ");

    const result = { status: "SUBMITTED" as const, total: 3, confirmed: 1 };
    vi.mocked(readRegistrationStatus).mockResolvedValueOnce(result).mockResolvedValueOnce(null);
    expect(await lookupRegistrationStatus({ status: "idle" }, data)).toEqual({ status: "found", result });
    expect(readRegistrationStatus).toHaveBeenCalledWith("mysql://example.invalid/test", reference, "sample@example.com");
    expect(await lookupRegistrationStatus({ status: "idle" }, data)).toEqual({ status: "not-found" });
  });
});
