import { ImageResponse } from "next/og";
import { brandColors } from "@/config/brand";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 12,
        background: brandColors.navy,
        color: brandColors.gold,
        fontSize: 34,
        fontWeight: 700,
      }}
    >
      11
    </div>,
    size,
  );
}
