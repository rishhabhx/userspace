import { ImageResponse } from "next/og"

import { META_THEME_COLORS } from "@/config/site"
import { BrandMark } from "@/components/brand/mark"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: META_THEME_COLORS.dark,
        color: META_THEME_COLORS.light,
      }}
    >
      <BrandMark width={112} height={48} />
    </div>,
    size
  )
}
