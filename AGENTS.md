# AI agent guidelines

Next.js (App Router) personal site, shadcn registry and documentation.

**Stack**: TypeScript, React 19, Tailwind CSS v4, shadcn/ui on Base UI, MDX, Vitest, pnpm.

## Structure

| Directory                 | Purpose                                                            |
| ------------------------- | ------------------------------------------------------------------ |
| `src/config/`             | Single source of truth for brand, sections and registry            |
| `src/app/`                | Routes; `[section]` and `[section]/[slug]` serve all content       |
| `src/features/doc/`       | Content, frontmatter schema, documentation layout                  |
| `src/features/portfolio/` | Home page sections and their data                                  |
| `src/registry/`           | Published components and the examples that preview them            |
| `src/components/`         | Shared UI; `brand/` draws the mark and wordmark from pixel bitmaps |
| `src/scripts/`            | Registry build                                                     |

## Rules

- Never edit the output of `pnpm registry:build`: `registry.json`, `registry-stats.json`, `src/registry/__index__.tsx`, `public/r/`.
- Read names and URLs from `src/config/`. In MDX, write `{{namespace}}` and `{{site}}`.
- Never invent releases, versions, download counts, metrics or personal details. Planned work belongs in `src/features/doc/data/roadmap.ts`.
- No trackers, analytics or third-party requests from the browser.
- TypeScript strict mode, kebab-case files, comments for "why" and not "what", no emojis.
- Headings in sentence case.
- Server components by default; light and dark mode, keyboard access and reduced motion are part of done.

## Commands

```bash
pnpm dev                # http://localhost:3000
pnpm check-types        # generates route types, then tsc
pnpm lint
pnpm test:run
pnpm registry:build
pnpm registry:validate
pnpm build
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
