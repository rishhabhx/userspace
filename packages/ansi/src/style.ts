/** A palette index from 0 to 255, or a hex color. */
export type Color = number | `#${string}`

export type Underline = "single" | "double" | "curly" | "dotted" | "dashed"

/** Only what is on is present, so a plain style is an empty object. */
export type Style = {
  readonly fg?: Color
  readonly bg?: Color
  readonly underlineColor?: Color
  readonly underline?: Underline
  readonly bold?: true
  readonly dim?: true
  readonly italic?: true
  readonly blink?: true
  readonly inverse?: true
  /** Concealed: present in the output, invisible to a person. */
  readonly hidden?: true
  readonly strike?: true
  readonly overline?: true
}

type MutableStyle = { -readonly [Key in keyof Style]: Style[Key] }

export const PLAIN: Style = Object.freeze({})

const UNDERLINES: Record<number, Underline | undefined> = {
  1: "single",
  2: "double",
  3: "curly",
  4: "dotted",
  5: "dashed",
}

/** Enough for any real output; hostile output must not grow it forever. */
const MAX_CACHED = 1024

/**
 * Applies SGR parameters, remembering the results. Output repeats a handful of
 * styles, and the same style is then the same object.
 */
export function createSgr() {
  let cache = new Map<Style, Map<string, Style>>()
  let size = 0

  return (style: Style, params: string): Style => {
    let known = cache.get(style)
    const hit = known?.get(params)

    if (hit) {
      return hit
    }

    if (size >= MAX_CACHED) {
      cache = new Map()
      known = undefined
      size = 0
    }

    if (!known) {
      known = new Map()
      cache.set(style, known)
    }

    const next = applySgr(style, params)
    known.set(params, next)
    size++

    return next
  }
}

/** Applies the parameters of an SGR sequence (`ESC [ … m`) to a style. */
export function applySgr(style: Style, params: string): Style {
  const next: MutableStyle = { ...style }
  const groups = params.split(";")

  for (let i = 0; i < groups.length; i++) {
    const sub = (groups[i] ?? "").split(":")
    const code = toNumber(sub[0])

    switch (code) {
      case 0:
        for (const key of Object.keys(next) as (keyof Style)[]) {
          delete next[key]
        }
        break
      case 1:
        next.bold = true
        break
      case 2:
        next.dim = true
        break
      case 3:
        next.italic = true
        break
      case 4: {
        // `4:0` turns the underline off, `4:3` makes it curly.
        const kind = sub.length > 1 ? toNumber(sub[1]) : 1
        const underline = UNDERLINES[kind]
        if (underline) {
          next.underline = underline
        } else if (kind === 0) {
          delete next.underline
        }
        break
      }
      case 5:
      case 6:
        next.blink = true
        break
      case 7:
        next.inverse = true
        break
      case 8:
        next.hidden = true
        break
      case 9:
        next.strike = true
        break
      case 21:
        next.underline = "double"
        break
      case 22:
        delete next.bold
        delete next.dim
        break
      case 23:
        delete next.italic
        break
      case 24:
        delete next.underline
        break
      case 25:
        delete next.blink
        break
      case 27:
        delete next.inverse
        break
      case 28:
        delete next.hidden
        break
      case 29:
        delete next.strike
        break
      case 39:
        delete next.fg
        break
      case 49:
        delete next.bg
        break
      case 53:
        next.overline = true
        break
      case 55:
        delete next.overline
        break
      case 59:
        delete next.underlineColor
        break
      case 38:
      case 48:
      case 58: {
        const { color, used } =
          sub.length > 1
            ? { color: colonColor(sub), used: 0 }
            : semicolonColor(groups, i)

        i += used

        if (color !== undefined) {
          if (code === 38) next.fg = color
          else if (code === 48) next.bg = color
          else next.underlineColor = color
        }
        break
      }
      default:
        if (code >= 30 && code <= 37) next.fg = code - 30
        else if (code >= 40 && code <= 47) next.bg = code - 40
        else if (code >= 90 && code <= 97) next.fg = code - 90 + 8
        else if (code >= 100 && code <= 107) next.bg = code - 100 + 8
    }
  }

  return isPlain(next) ? PLAIN : next
}

function isPlain(style: Style) {
  for (const _key in style) {
    return false
  }
  return true
}

export function isSameStyle(a: Style, b: Style) {
  return (
    a === b ||
    (a.fg === b.fg &&
      a.bg === b.bg &&
      a.underlineColor === b.underlineColor &&
      a.underline === b.underline &&
      a.bold === b.bold &&
      a.dim === b.dim &&
      a.italic === b.italic &&
      a.blink === b.blink &&
      a.inverse === b.inverse &&
      a.hidden === b.hidden &&
      a.strike === b.strike &&
      a.overline === b.overline)
  )
}

/** A missing parameter counts as 0. */
function toNumber(value: string | undefined) {
  return value ? Number.parseInt(value, 10) : 0
}

/** `38:5:n`, `38:2:r:g:b` and `38:2:colorspace:r:g:b` */
function colonColor(sub: string[]): Color | undefined {
  const mode = toNumber(sub[1])

  if (mode === 5) {
    return indexed(toNumber(sub[2]))
  }

  if (mode === 2) {
    const [r, g, b] = sub.slice(sub.length > 5 ? 3 : 2)
    return rgb(toNumber(r), toNumber(g), toNumber(b))
  }

  return undefined
}

/** `38;5;n` and `38;2;r;g;b`, which take up the parameters after them. */
function semicolonColor(groups: string[], index: number) {
  const mode = toNumber(groups[index + 1])

  if (mode === 5) {
    return { color: indexed(toNumber(groups[index + 2])), used: 2 }
  }

  if (mode === 2) {
    return {
      color: rgb(
        toNumber(groups[index + 2]),
        toNumber(groups[index + 3]),
        toNumber(groups[index + 4])
      ),
      used: 4,
    }
  }

  return { color: undefined, used: 1 }
}

const isByte = (value: number) => value >= 0 && value <= 255

function indexed(value: number): Color | undefined {
  return isByte(value) ? value : undefined
}

function rgb(r: number, g: number, b: number): Color | undefined {
  return isByte(r) && isByte(g) && isByte(b) ? hex(r, g, b) : undefined
}

export function hex(r: number, g: number, b: number): `#${string}` {
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}
