/**
 * One made-up call, written by hand, that the voice demos replay: a customer
 * chasing a late order. Times are milliseconds from the start of the call.
 */
export type ScriptLine = {
  speaker: "caller" | "agent"
  start: number
  end: number
  text: string
  interrupted?: boolean
}

export type ScriptTool = {
  name: string
  detail: string
  start: number
  end: number
}

export const CALL_LINES: ScriptLine[] = [
  {
    speaker: "agent",
    start: 300,
    end: 3200,
    text: "Hi, this is Ava at Acme Supply. How can I help today?",
  },
  {
    speaker: "caller",
    start: 3700,
    end: 7600,
    text: "Hi, my order was meant to come on Tuesday and it still hasn't shown up.",
  },
  {
    speaker: "agent",
    start: 8300,
    end: 10600,
    text: "Sorry about that. Can I have your order number?",
  },
  {
    speaker: "caller",
    start: 11000,
    end: 13800,
    text: "Yes, it's four eight one two seven seven.",
  },
  {
    speaker: "agent",
    start: 16300,
    end: 21800,
    text: "Thanks. Order 481277 left our warehouse on Monday and the courier shows it as",
    interrupted: true,
  },
  {
    speaker: "caller",
    start: 20600,
    end: 23400,
    text: "Sorry, can you just tell me when it'll get here?",
  },
  {
    speaker: "agent",
    start: 24000,
    end: 28200,
    text: "Of course. It's due tomorrow before noon, and I'll text you the tracking link.",
  },
  { speaker: "caller", start: 28600, end: 30100, text: "Great, thank you." },
  {
    speaker: "agent",
    start: 30300,
    end: 32000,
    text: "You're welcome. Anything else I can do?",
  },
]

export const CALL_TOOLS: ScriptTool[] = [
  { name: "lookup_order", detail: "481277", start: 14000, end: 16100 },
  { name: "send_sms", detail: "tracking link", start: 28300, end: 28900 },
]

export const CALL_END = 32500

/** The words of a line heard by `elapsed`, spread evenly over its length. */
export function wordsSoFar(line: ScriptLine, elapsed: number) {
  const words = line.text.split(" ")
  const share = (elapsed - line.start) / (line.end - line.start)
  return words.slice(0, Math.max(1, Math.ceil(share * words.length))).join(" ")
}
