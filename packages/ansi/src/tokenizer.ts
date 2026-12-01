import { toGraphics } from "./charset.ts"

/** A control sequence: `ESC [ prefix params intermediates final`. */
export type Csi = {
  prefix: string
  params: string
  intermediates: string
  final: string
}

export type Handler = {
  /** Printable text without any control characters. */
  text(text: string): void
  /** A single control character, by code. */
  control(code: number): void
  csi(sequence: Csi): void
  /** A short escape sequence, such as `ESC c`. */
  esc(intermediates: string, final: string): void
  /** The body of an operating system command, such as a hyperlink. */
  osc(data: string): void
}

export type Tokenizer = {
  write(chunk: string): void
  /** Flushes text held back at a chunk boundary and forgets partial sequences. */
  end(): void
}

const GROUND = 0
const ESCAPE = 1
const ESCAPE_INTERMEDIATE = 2
const CSI = 3
const CSI_IGNORE = 4
const OSC = 5
const STRING = 6

const BEL = 0x07
const SO = 0x0e
const SI = 0x0f
const LF = 0x0a
const CAN = 0x18
const SUB = 0x1a
const ESC = 0x1b
const DEL = 0x7f

/** Longer control sequences are noise, and are skipped instead of collected. */
const MAX_CSI = 256
/** Room for any hyperlink; longer commands (such as clipboard data) are skipped. */
const MAX_OSC = 8192
/** An unterminated image must not swallow the rest of the output. */
const MAX_STRING = 1 << 20

const isControl = (code: number) => code < 0x20 || (code >= DEL && code <= 0x9f)

const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff

/**
 * Splits terminal output into text and sequences. It keeps its state between
 * writes, so a sequence may be cut anywhere, and it never throws: whatever is
 * malformed is dropped.
 *
 * Follows the usual VT state machine, with one deviation that suits logs: a
 * line feed ends an unterminated OSC, which limits the damage to one line.
 */
export function createTokenizer(handler: Handler): Tokenizer {
  let state = GROUND
  let prefix = ""
  let params = ""
  let intermediates = ""
  let data = ""
  let length = 0
  let carry = ""

  /** Whether G0 and G1 draw lines, and which of them is in use. */
  let graphics = [false, false]
  let active = 0
  let saved = { graphics, active }

  const text = (value: string) => {
    handler.text(graphics[active] ? toGraphics(value) : value)
  }

  const saveCharset = () => {
    saved = { graphics: [...graphics], active }
  }

  const restoreCharset = () => {
    graphics = [...saved.graphics]
    active = saved.active
  }

  const resetCharset = () => {
    graphics = [false, false]
    active = 0
    saved = { graphics, active }
  }

  const enter = (next: number) => {
    state = next
    prefix = params = intermediates = data = ""
    length = 0
  }

  /** Handles a control character outside of any sequence. */
  const ground = (code: number) => {
    switch (code) {
      case ESC:
        enter(ESCAPE)
        break
      case 0x9b:
        enter(CSI)
        break
      case 0x9d:
        enter(OSC)
        break
      case 0x90:
      case 0x98:
      case 0x9e:
      case 0x9f:
        enter(STRING)
        break
      case DEL:
        break
      case SO:
        active = 1
        break
      case SI:
        active = 0
        break
      default:
        handler.control(code)
    }
  }

  const escape = (code: number) => {
    switch (code) {
      case 0x5b: // [
        enter(CSI)
        break
      case 0x5d: // ]
        enter(OSC)
        break
      case 0x50: // P
      case 0x58: // X
      case 0x5e: // ^
      case 0x5f: // _
        enter(STRING)
        break
      default:
        if (code <= 0x2f) {
          intermediates += String.fromCharCode(code)
          state = ESCAPE_INTERMEDIATE
        } else {
          const found = intermediates
          const final = String.fromCharCode(code)
          enter(GROUND)

          if (found === "(" || found === ")") {
            graphics[found === "(" ? 0 : 1] = final === "0"
          } else if (!found && final === "7") saveCharset()
          else if (!found && final === "8") restoreCharset()
          else if (!found && final === "c") resetCharset()

          handler.esc(found, final)
        }
    }
  }

  const csi = (code: number) => {
    const char = String.fromCharCode(code)

    if (code >= 0x40) {
      const sequence = { prefix, params, intermediates, final: char }
      enter(GROUND)

      if (!sequence.prefix && !sequence.intermediates) {
        if (char === "s") saveCharset()
        else if (char === "u") restoreCharset()
      }

      handler.csi(sequence)
    } else if (++length > MAX_CSI) {
      enter(CSI_IGNORE)
    } else if (code >= 0x3c) {
      if (params || prefix || intermediates) enter(CSI_IGNORE)
      else prefix = char
    } else if (code >= 0x30) {
      if (intermediates) enter(CSI_IGNORE)
      else params += char
    } else {
      intermediates += char
    }
  }

  /** Returns whether the character was used up. */
  const step = (code: number): boolean => {
    if (state === GROUND) {
      ground(code)
      return true
    }

    if (code === ESC) {
      // Also ends an OSC; the backslash of the terminator is then a no-op.
      if (state === OSC) finishOsc()
      enter(ESCAPE)
      return true
    }

    if (code === CAN || code === SUB) {
      enter(GROUND)
      return true
    }

    if (state === OSC) {
      if (code === BEL || code === 0x9c) {
        finishOsc()
      } else if (code === LF) {
        enter(GROUND)
        return false
      } else if (code >= 0x20 && code !== DEL) {
        if (++length <= MAX_OSC) data += String.fromCharCode(code)
      }
      return true
    }

    if (state === STRING) {
      if (code === 0x9c || ++length > MAX_STRING) enter(GROUND)
      return true
    }

    // Inside a sequence, other control characters take effect immediately.
    if (code < 0x20) {
      ground(code)
      return true
    }

    if (code === DEL) {
      return true
    }

    // Not part of any sequence: give up on it and keep the text.
    if (code > DEL) {
      enter(GROUND)
      return false
    }

    if (state === CSI) csi(code)
    else if (state !== CSI_IGNORE) escape(code)
    else if (code >= 0x40) enter(GROUND)

    return true
  }

  const finishOsc = () => {
    const body = data
    const complete = length <= MAX_OSC
    enter(GROUND)
    if (complete) handler.osc(body)
  }

  return {
    write(chunk) {
      let input = carry + chunk
      carry = ""

      // Half of a surrogate pair would turn into a broken character.
      if (isHighSurrogate(input.charCodeAt(input.length - 1))) {
        carry = input.slice(-1)
        input = input.slice(0, -1)
      }

      let index = 0
      while (index < input.length) {
        const code = input.charCodeAt(index)

        if (state === GROUND && !isControl(code)) {
          let end = index + 1
          while (end < input.length && !isControl(input.charCodeAt(end))) end++
          text(input.slice(index, end))
          index = end
        } else if (step(code)) {
          index++
        }
      }
    },

    end() {
      const rest = carry
      carry = ""
      if (rest && state === GROUND) text(rest)
      enter(GROUND)
    },
  }
}
