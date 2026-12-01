/**
 * Wide and fullwidth characters from the Unicode East Asian Width data, above
 * U+0300. Pairs in base 36: the gap since the last range, and its length.
 */
const WIDE =
  "3cw 2n 3i3 1 e 1 5b 3 4 0 3 0 ei 1 m 1 r 7 h b 18 0 b 5 4 0 e 0 9 1 i 1 6 1 9 0 6 0 m 0 8 1 2 0 5 0 3 0 8 0 5 1 t 0 10 0 2 0 5 2 2 0 1q 2 p 0 f 0 nw 1 1g 0 5 0 mj p 2 2g d 5x r 26 3 2d 3 2u 6 16 2 2l 2 2d a 1b 2 13 9 mkc 4 1i wq s hw 8mb 6l9 e7 lt 9 n y 2 i 2 3 46 2n 3k 6 m4a 4 c 6 a 5p6 11 x 2o 36 e pd f 1e 5y6 3 2 6 2 1 2 88 a 0 u 2 3 0 f 4 8 az 6bp 2e a m 5n2 0 5n 0 5b 0 3 9 k 0 2a 2 e 17 5 8 8 1 f 5 4b w d 8 2 1x 2 l d 16 5 4 d g 4 0 4 1y 2 0 2 56 3 1q e 3 2 n j 0 r 1 e 0 2f 2c 1d 1x 7 0 4 2 3 4 3 3 c 1 8 8 66 0 6 b 5 0 7w 1a 2 9 2 54 35 c 4 1y 2 0 4 h 2 c 4 b zq 1ekd 3 1ekd"

let wide: number[] | null = null

/** Range starts and ends, alternating and sorted. */
function wideRanges() {
  if (!wide) {
    let last = 0
    wide = WIDE.split(" ").map((value) => {
      last += Number.parseInt(value, 36)
      return last
    })
  }
  return wide
}

function isWide(code: number) {
  const ranges = wideRanges()
  let low = 0
  let high = ranges.length / 2 - 1

  while (low <= high) {
    const middle = (low + high) >> 1
    if (code < (ranges[middle * 2] as number)) high = middle - 1
    else if (code > (ranges[middle * 2 + 1] as number)) low = middle + 1
    else return true
  }

  return false
}

/** Format characters that are drawn, such as the Arabic number sign. */
const PREPENDED =
  "\\u0600-\\u0605\\u06dd\\u0890\\u0891\\u08e2\\u{110bd}\\u{110cd}"

const VISIBLE = new RegExp(
  `[^\\p{Default_Ignorable_Code_Point}\\p{Control}\\p{Format}\\p{Nonspacing_Mark}\\p{Enclosing_Mark}]|[${PREPENDED}]`,
  "u"
)

const EMOJI =
  /^(?:\p{Emoji_Presentation}|\p{Emoji}\ufe0f|\p{Emoji_Modifier_Base}\p{Emoji_Modifier})/u

/** A wide emoji that asks for its narrow text style. */
const TEXT_STYLE = /^(?![\u{10000}-\u{10ffff}])\p{Emoji_Presentation}\ufe0e/u

const ZWJ = "\u200d"
const JOINED_EMOJI = /\u200d\p{Extended_Pictographic}/u

const HANGUL =
  /^[\u1100-\u11ff\ua960-\ua97c\uac00-\ud7a3\ud7b0-\ud7c6\ud7cb-\ud7fb]/

/** Characters that may join with their neighbours into one. */
const JOINING = new RegExp(
  `[\\p{Mark}\\p{Format}\\p{Emoji_Modifier}\\p{RI}\\p{Default_Ignorable_Code_Point}${PREPENDED}\\u0e33\\u0eb3\\u1100-\\u11ff\\ua960-\\ua97f\\ud7b0-\\ud7ff\\uff9e\\uff9f]`,
  "u"
)

// Latin, Greek, Cyrillic and other scripts, arrows, math and box drawing. No
// character in here is wide, and each one is a single code unit.
const NOT_NARROW = /[^\x20-\x7e\xa0-\u10ff\u2010-\u2319\u2400-\u25fc]/

/** Whether every code unit is one character that takes one column. */
export const isNarrow = (text: string) =>
  !NOT_NARROW.test(text) && !mayJoin(text)

/** Whether a character may combine with what comes before or after it. */
export const mayJoin = (text: string) => JOINING.test(text)

/**
 * Longer characters are cut. Real ones are far shorter, and endless marks on a
 * single letter would otherwise take endless work.
 */
const MAX_CLUSTER = 64

/**
 * How many columns one character, as a person sees it, takes. Usually 0, 1 or
 * 2; some scripts write several consonants as one.
 */
export function clusterWidth(cluster: string): number {
  const code = cluster.codePointAt(0) ?? 0

  if (code < 0x300 && cluster.length === 1) return 1
  if (TEXT_STYLE.test(cluster)) return 1
  if (EMOJI.test(cluster) || JOINED_EMOJI.test(cluster)) return 2

  let width = 0

  for (const char of cluster) {
    // Whatever is joined on is drawn inside of what came before.
    if (char === ZWJ && width > 0) break
    if (!VISIBLE.test(char)) continue

    width += isWide(char.codePointAt(0) as number) ? 2 : 1

    // One syllable, however many letters it was typed with.
    if (HANGUL.test(cluster)) break
  }

  return width
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null

/** Splits text into characters as a person sees them. */
export function clusters(text: string): Iterable<string> {
  return segmenter && mayJoin(text) ? segments(text, segmenter) : text
}

function* segments(text: string, by: Intl.Segmenter) {
  for (const { segment } of by.segment(text)) {
    yield segment.length > MAX_CLUSTER ? cut(segment) : segment
  }
}

/** Cuts without breaking a surrogate pair. */
function cut(cluster: string) {
  const code = cluster.charCodeAt(MAX_CLUSTER - 1)
  return cluster.slice(
    0,
    MAX_CLUSTER - (code >= 0xd800 && code <= 0xdbff ? 1 : 0)
  )
}

/**
 * What two pieces of text become as one character, or null if they are two.
 * The result is `a` itself where the character is already as long as it gets.
 */
export function join(a: string, b: string): string | null {
  const whole = a + b
  if (!segmenter || !mayJoin(whole)) return null

  const iterator = segmenter.segment(whole)[Symbol.iterator]()
  if (iterator.next().value?.segment.length !== whole.length) return null

  return whole.length > MAX_CLUSTER ? a : whole
}
