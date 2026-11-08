import { bitmapPath, parseBitmap } from "./pixel-font"

/**
 * A tilde: the home directory in a shell, and the lines past the end of the
 * buffer in vim.
 */
export const MARK_BITMAP = parseBitmap(".##...#/#..#..#/#...##.")

const SIZE = 10
const WIDTH = MARK_BITMAP.width * SIZE
const HEIGHT = MARK_BITMAP.height * SIZE
const PATH = bitmapPath(MARK_BITMAP, SIZE)

export function BrandMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden
      {...props}
    >
      <path fill="currentColor" d={PATH} />
    </svg>
  )
}

export function getMarkSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 ${WIDTH} ${HEIGHT}"><path fill="currentColor" d="${PATH}"/></svg>`
}
