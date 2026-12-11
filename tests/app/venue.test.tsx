import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import VenuePage from "@/app/venue/page";

describe("/venue", () => {
  it("renders venue facts, map slot, travel and hotels", async () => {
    render(await VenuePage());
    expect(screen.getByRole("heading", { level: 1, name: "สถานที่และการเดินทาง" })).toBeInTheDocument();
    expect(screen.getByText("เจ้าภาพคือมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา สถานที่จัดงานรอประกาศ")).toBeInTheDocument();
    for (const [term, value] of [
      ["สถานที่", "[ชื่อสถานที่จัดงาน]"],
      ["ที่อยู่", "[ที่อยู่]"],
      ["ห้องประชุม", "[อาคาร · ชั้น · ห้อง]"],
    ]) {
      expect(screen.getByText(term, { selector: "dt" }).nextSibling).toHaveTextContent(value);
    }
    expect(screen.getByRole("img", { name: "แผนที่หรือภาพสถานที่" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "การเดินทาง" })).toBeInTheDocument();
    for (const [title, body] of [
      ["รถยนต์", "[เส้นทางและที่จอดรถ]"],
      ["รถสาธารณะ", "[สายรถและจุดลงรถ]"],
      ["เครื่องบิน", "[สนามบินและการเดินทางต่อ]"],
    ]) {
      expect(screen.getByRole("heading", { name: title }).nextSibling).toHaveTextContent(body);
    }
    expect(screen.getByRole("heading", { name: "ที่พัก" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "[ที่พักแนะนำ 1]" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "[ที่พักแนะนำ 2]" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ลงทะเบียนเข้าร่วมงาน" })).toBeInTheDocument();
  });
});
