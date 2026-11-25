import { Terminal } from "@/registry/components/terminal"

export default function TerminalDemo() {
  return (
    <Terminal
      className="w-full max-w-lg"
      title="~/src/parser"
      lines={[
        { kind: "command", text: "git worktree add ../parser-fix" },
        {
          kind: "output",
          text: "Preparing worktree (new branch 'parser-fix')\nHEAD is now at 4be1c2d",
        },
        { kind: "command", text: "git worktree add ../parser-fix" },
        { kind: "error", text: "fatal: '../parser-fix' already exists" },
      ]}
    />
  )
}
