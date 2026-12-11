import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AboutPage from "@/app/about/page";

describe("/about", () => {
  it("renders hero, concept, four pillars and host card", async () => {
    render(await AboutPage());
    expect(screen.getByRole("heading", { level: 1, name: "เกี่ยวกับงาน" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "แนวคิดของงาน" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ภาพบรรยากาศงาน" })).toBeInTheDocument();
    expect(screen.getByText("[รายละเอียดวัตถุประสงค์ของการประชุม · รอข้อความจากผู้จัดงาน]")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "ความรู้",
      "เทคโนโลยี",
      "นวัตกรรม",
      "อัตลักษณ์ล้านนา",
    ]);
    expect(screen.getByRole("heading", { name: "เจ้าภาพจัดงาน" })).toBeInTheDocument();
    expect(screen.getByText("ติดต่อผู้จัดงาน: [อีเมล] · [โทรศัพท์]")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "ตรา มทร.ล้านนา" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
  });

  it("lists the 9 universities alphabetically with the host badge on ล้านนา", async () => {
    render(await AboutPage());
    const section = screen.getByRole("heading", { name: "เครือข่าย 9 มหาวิทยาลัย" }).closest("section")!;
    const items = within(section).getAllByRole("listitem");
    expect(items.map((item) => item.firstChild?.textContent)).toEqual([
      "มหาวิทยาลัยเทคโนโลยีราชมงคลกรุงเทพ",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลธัญบุรี",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลรัตนโกสินทร์",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลศรีวิชัย",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลสุวรรณภูมิ",
      "มหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน",
    ]);
    expect(within(items[5]).getByText("เจ้าภาพ")).toBeInTheDocument();
    expect(within(section).getAllByText("เจ้าภาพ")).toHaveLength(1);
  });
});
