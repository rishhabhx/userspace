"use client"

import { useEffect } from "react"

import { AnsiOutput, useAnsiScreen } from "@/registry/components/ansi-output"

const E = "\x1b"

const CHUNKS = [
  `${E}[90m$${E}[0m pnpm build\n`,
  ...["⠋", "⠙", "⠹", "⠸", "⠼", "⠴"].map(
    (frame) => `\r${E}[36m${frame}${E}[0m compiling`
  ),
  `\r${E}[2K${E}[32m✓${E}[0m compiled in ${E}[1m1.2s${E}[0m\n`,
  ...Array.from(
    { length: 12 },
    (_, i) =>
      `${E}[2m${String(i + 1).padStart(2)}/12${E}[0m dist/${E}[34mchunk-${i}${E}[0m.js ${E}[33m${(i * 7 + 3) % 40} kB${E}[0m\n`
  ),
  `${E}[33mwarning${E}[0m chunk-5 is large, see ${E}]8;;https://crimzon.dev/packages/ansi${E}\\the docs${E}]8;;${E}\\\n`,
  `${E}[42;30m DONE ${E}[0m 12 files\n`,
]

export default function AnsiOutputDemo() {
  const { lines, droppedLines, write, reset } = useAnsiScreen()

  useEffect(() => {
    reset()
    let index = 0

    const interval = setInterval(() => {
      const chunk = CHUNKS[index++]
      if (chunk === undefined) clearInterval(interval)
      else write(chunk)
    }, 120)

    return () => clearInterval(interval)
  }, [write, reset])

  return (
    <AnsiOutput
      className="h-56 w-full max-w-lg"
      label="Build output"
      lines={lines}
      droppedLines={droppedLines}
    />
  )
}
