import { readLink, SAFE_PROTOCOLS } from "./link.ts"
import { createSgr, isSameStyle, PLAIN, type Style } from "./style.ts"
import { createTokenizer } from "./tokenizer.ts"

/** A run of text that looks the same throughout. */
export type Segment = {
  readonly text: string
  readonly style: Style
  readonly link?: string
}

export type ParserOptions = {
  /** Protocols that links may use. Defaults to `http:`, `https:`, `mailto:`. */
  protocols?: readonly string[]
}

export type Parser = {
  /** Parses a chunk. Styles and partial sequences carry over to the next one. */
  write(chunk: string): Segment[]
  /** Flushes what is left and resets the parser. */
  end(): Segment[]
}

/** Control characters that are part of the text. */
const TEXT_CONTROLS: Record<number, string | undefined> = {
  0x09: "\t",
  0x0a: "\n",
  0x0d: "\r",
  0x85: "\n",
}

/**
 * Parses output as it arrives. Text keeps its tabs, line feeds and carriage
 * returns; cursor movement is dropped. Use a screen to follow it instead.
 */
export function createParser({
  protocols = SAFE_PROTOCOLS,
}: ParserOptions = {}): Parser {
  const applySgr = createSgr()
  let style: Style = PLAIN
  let link: string | undefined
  let segments: Segment[] = []

  const push = (text: string) => {
    const last = segments[segments.length - 1]

    if (last && last.link === link && isSameStyle(last.style, style)) {
      segments[segments.length - 1] = { ...last, text: last.text + text }
    } else {
      segments.push(
        link === undefined ? { text, style } : { text, style, link }
      )
    }
  }

  const reset = () => {
    style = PLAIN
    link = undefined
  }

  const tokenizer = createTokenizer({
    text: push,
    control(code) {
      const text = TEXT_CONTROLS[code]
      if (text) push(text)
    },
    csi({ prefix, params, intermediates, final }) {
      if (final === "m" && !prefix && !intermediates) {
        style = applySgr(style, params)
      }
    },
    esc(intermediates, final) {
      if (final === "c" && !intermediates) reset()
    },
    osc(data) {
      const next = readLink(data, protocols)
      if (next !== null) link = next
    },
  })

  const take = () => {
    const taken = segments
    segments = []
    return taken
  }

  return {
    write(chunk) {
      tokenizer.write(chunk)
      return take()
    },
    end() {
      tokenizer.end()
      const rest = take()
      reset()
      return rest
    },
  }
}

/** Parses complete output into styled segments. */
export function parse(text: string, options?: ParserOptions): Segment[] {
  const parser = createParser(options)
  const segments = parser.write(text)

  for (const segment of parser.end()) {
    segments.push(segment)
  }

  return segments
}
