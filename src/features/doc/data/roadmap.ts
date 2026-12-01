import type { SectionId } from "@/config/sections"
import { BRAND } from "@/config/site"

export type RoadmapItem = { name: string; description: string }

/**
 * Ideas, not releases. Shown under an explicit "Planned" heading with no links,
 * versions or install commands. Remove an entry once its page exists.
 */
export const ROADMAP: Partial<Record<SectionId, RoadmapItem[]>> = {
  components: [
    { name: "ANSI output", description: "Render ANSI-coloured output." },
    { name: "Log viewer", description: "Streaming, searchable logs." },
    {
      name: "Agent timeline",
      description: "What an agent did, step by step.",
    },
    { name: "Tool-call inspector", description: "Inputs, outputs and errors." },
    {
      name: "Agent orchestration",
      description: "Parallel agents and how they hand off work.",
    },
    { name: "Git diff viewer", description: "Unified and split diffs." },
    { name: "Git worktrees", description: "Worktrees and their branches." },
    { name: "Token usage", description: "Model usage and cost over time." },
    { name: "Trace waterfall", description: "Distributed trace spans." },
    { name: "Topology", description: "Infrastructure as a graph." },
    { name: "WebSocket monitor", description: "Live connection state." },
    { name: "Voice waveform", description: "Audio levels in real time." },
    { name: "Latency histogram", description: "Latency distributions." },
  ],
  packages: [
    {
      name: `${BRAND.npmScope}/ansi`,
      description: "ANSI parsing and formatting.",
    },
    {
      name: `${BRAND.npmScope}/retry`,
      description: "Retry strategies and backoff.",
    },
    { name: `${BRAND.npmScope}/logger`, description: "Structured logging." },
    {
      name: `${BRAND.npmScope}/worktree`,
      description: "Git worktree management.",
    },
    { name: `${BRAND.npmScope}/stream`, description: "Streaming utilities." },
    {
      name: `${BRAND.npmScope}/agent-core`,
      description: "Agent execution primitives.",
    },
    {
      name: `${BRAND.npmScope}/tokenizer`,
      description: "Token management utilities.",
    },
  ],
  tools: [
    {
      name: "Agent orchestrator",
      description: "Run coding agents in parallel.",
    },
    { name: "Worktree CLI", description: "Manage git worktrees." },
    { name: "Agent monitor", description: "A dashboard for coding agents." },
    {
      name: "Multi-agent debugger",
      description: "Inspect multi-agent execution.",
    },
    { name: "Agent harness", description: "Experiments with harness design." },
    { name: "Infra diagnostics", description: "Diagnose infrastructure." },
  ],
}

export const EMPTY_STATES: Record<SectionId, string> = {
  components: "No components published yet.",
  packages: "No packages published yet.",
  tools: "No tools released yet.",
  lab: "No experiments published yet.",
  writing: "No posts published yet.",
  docs: "No documentation yet.",
}
