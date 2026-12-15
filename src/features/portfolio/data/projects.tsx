import type { Project } from "@/features/portfolio/types/projects"

/** The section is hidden on the home page while this is empty. */
export const PROJECTS: Project[] = [
  {
    id: "arco",
    title: "arco code",
    period: { start: "12.2026" },
    link: "https://github.com/rishhabhx/arco-code",
    skills: [
      "TypeScript",
      "Bun",
      "Rust",
      "SQLite",
      "OpenTUI",
      "SolidJS",
      "React",
      "xterm.js",
      "Cloudflare Workers",
      "Git",
    ],
    description: `- parallel coding agents, orchestrated: claude code, codex, opencode, antigravity, grok build and fx side by side, each in its own git worktree, from one terminal.
- a daemon owns every agent's terminal, so agents keep running when the dashboard closes and carry on where they were after arco restarts or updates.
- review, then land: a checkpoint per turn, agents reviewing each other, conflicts predicted before you merge, and pull requests it watches, sending failed checks and review comments back to their agent.
- several accounts per provider: an agent that hits its plan's limit picks up again when the limit resets, or goes on with the next account or agent, given the whole conversation.
- one executable per platform for windows, macos and linux, on npm as [arcocode](https://www.npmjs.com/package/arcocode). [more about arco](/tools/arco).
- in progress: remote access from a phone or browser, through a relay that can't read what passes through it.`,
    icon: <PickaxeIcon />,
    isExpanded: true,
  },
]

/** arco's own pickaxe (its dashboard art), shades turned into opacity. */
function PickaxeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 13 13"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path d="M5 0h3v1h-3zM3 1h6v1h-6zM2 2h3v1h-3zM1 3h2v1h-2zM1 4h2v1h-2zM4 4h1v1h-1zM0 5h2v1h-2zM4 5h2v1h-2zM0 6h2v1h-2zM5 6h2v1h-2zM0 7h2v1h-2zM6 7h2v1h-2zM1 8h1v1h-1zM7 8h2v1h-2zM8 9h2v1h-2zM9 10h2v1h-2zM10 11h2v1h-2zM11 12h1v1h-1z" />
      <path
        opacity={0.45}
        d="M5 2h2v1h-2zM3 3h2v1h-2zM3 4h1v1h-1zM5 4h1v1h-1zM2 5h1v1h-1zM6 5h1v1h-1zM2 6h1v1h-1zM7 6h1v1h-1zM8 7h1v1h-1zM9 8h1v1h-1zM10 9h1v1h-1zM11 10h1v1h-1zM12 11h1v1h-1z"
      />
    </svg>
  )
}
