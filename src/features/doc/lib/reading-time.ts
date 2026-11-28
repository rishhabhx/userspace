const WORDS_PER_MINUTE = 220

/** Minutes to read the prose; code blocks and JSX are skimmed, not read. */
export function getReadingTime(content: string) {
  const prose = content
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, "")
    .replace(/<[^>]+>/g, "")
    .replace(/^\s*import .*$/gm, "")

  const words = prose.match(/\S*\w\S*/g)?.length ?? 0

  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
