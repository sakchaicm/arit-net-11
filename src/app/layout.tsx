import type { Metadata } from "next";
import "@/config/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARIT NET 11 | การประชุมเครือข่าย 9 มทร.",
  description:
    "ติดตามข้อมูลการประชุมเครือข่ายมหาวิทยาลัยเทคโนโลยีราชมงคล 9 แห่ง โดยมหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
