import { bitmapPath, textBitmap } from "./pixel-font"

const SIZE = 10

/** Sets text in the pixel alphabet. Decorative unless given an `aria-label`. */
export function PixelText({
  text,
  ...props
}: Omit<React.ComponentProps<"svg">, "children"> & { text: string }) {
  const bitmap = textBitmap(text)
  const label = props["aria-label"]

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox={`0 0 ${bitmap.width * SIZE} ${bitmap.height * SIZE}`}
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      {...props}
    >
      <path fill="currentColor" d={bitmapPath(bitmap, SIZE, 0.5)} />
    </svg>
  )
}

export function getPixelTextSVG(text: string) {
  const bitmap = textBitmap(text)

  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 ${bitmap.width * SIZE} ${bitmap.height * SIZE}"><path fill="currentColor" d="${bitmapPath(bitmap, SIZE, 0.5)}"/></svg>`
}
