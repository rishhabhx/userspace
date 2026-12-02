import type { TraceSpan } from "@/registry/components/trace-waterfall"
import { TraceWaterfall } from "@/registry/components/trace-waterfall"

/** An illustration: one agent run with a research subagent and a failed test. */
const SPANS: TraceSpan[] = [
  {
    id: "run",
    name: "answer question",
    kind: "agent",
    start: 0,
    duration: 9800,
  },
  {
    id: "plan",
    parentId: "run",
    name: "plan",
    kind: "model",
    start: 0,
    duration: 1400,
    detail: "1.2k tokens in, 180 out",
  },
  {
    id: "files",
    parentId: "run",
    name: "search_files",
    kind: "tool",
    start: 1400,
    duration: 500,
    detail: "2 matches",
  },
  {
    id: "research",
    parentId: "run",
    name: "research",
    kind: "agent",
    start: 1900,
    duration: 4200,
    detail: "subagent with its own context",
  },
  {
    id: "query",
    parentId: "research",
    name: "write query",
    kind: "model",
    start: 1900,
    duration: 700,
  },
  {
    id: "search",
    parentId: "research",
    name: "web_search",
    kind: "retrieval",
    start: 2600,
    duration: 1100,
    detail: "2 results",
  },
  {
    id: "fetch",
    parentId: "research",
    name: "web_fetch",
    kind: "retrieval",
    start: 3700,
    duration: 1500,
    detail: "aws.amazon.com",
  },
  {
    id: "summary",
    parentId: "research",
    name: "summarize",
    kind: "model",
    start: 5200,
    duration: 900,
    detail: "returns 300 tokens to the parent",
  },
  {
    id: "read",
    parentId: "run",
    name: "read_file",
    kind: "tool",
    start: 6100,
    duration: 300,
  },
  {
    id: "tests",
    parentId: "run",
    name: "run_tests",
    kind: "tool",
    start: 6400,
    duration: 1300,
    status: "error",
    detail: "1 of 6 failed",
  },
  {
    id: "answer",
    parentId: "run",
    name: "answer",
    kind: "model",
    start: 7700,
    duration: 2100,
    detail: "420 tokens out",
  },
]

export default function TraceWaterfallDemo() {
  return (
    <TraceWaterfall
      className="w-full max-w-2xl"
      spans={SPANS}
      defaultSelectedId="tests"
    />
  )
}
