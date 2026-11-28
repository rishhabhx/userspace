import { Terminal } from "@/registry/components/terminal"

export default function TerminalReplayDemo() {
  return (
    <Terminal
      className="w-full max-w-lg"
      title="~/src/parser"
      replay
      lines={[
        { kind: "command", text: "pnpm test:run" },
        { kind: "output", text: "Test Files  3 passed (3)" },
        { kind: "output", text: "     Tests  21 passed (21)" },
        { kind: "command", text: 'git commit -am "fix: handle empty input"' },
      ]}
    />
  )
}
