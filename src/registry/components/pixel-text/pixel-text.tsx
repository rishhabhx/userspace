import { bitmapPath, textBitmap } from "@/registry/lib/pixel-font"

const CELL = 10

export type PixelTextOptions = {
  /** Letters, digits, dashes, periods and spaces. */
  text: string
  /** Space around every cell, from 0 (solid) to 4. */
  gap?: number
}

export type PixelTextProps = PixelTextOptions &
  Omit<React.ComponentProps<"svg">, "children">

/** Sets text in a dot-matrix alphabet. Decorative without an `aria-label`. */
export function PixelText({ text, gap = 0.5, ...props }: PixelTextProps) {
  const bitmap = textBitmap(text)
  const label = props["aria-label"]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox={`0 0 ${bitmap.width * CELL} ${bitmap.height * CELL}`}
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      <path fill="currentColor" d={bitmapPath(bitmap, CELL, gap)} />
    </svg>
  )
}
