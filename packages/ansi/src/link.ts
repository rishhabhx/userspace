export const SAFE_PROTOCOLS: readonly string[] = ["http:", "https:", "mailto:"]

/**
 * Reads the target of a hyperlink command (`OSC 8 ; params ; uri`). Returns null
 * for other commands, and undefined where a link ends or is not allowed.
 */
export function readLink(
  osc: string,
  protocols: readonly string[]
): string | undefined | null {
  if (!osc.startsWith("8;")) {
    return null
  }

  const separator = osc.indexOf(";", 2)
  const uri = separator < 0 ? "" : osc.slice(separator + 1)

  return isAllowed(uri, protocols) ? uri : undefined
}

/** Output is untrusted, so a link is only kept if its protocol is known. */
export function isAllowed(uri: string, protocols: readonly string[]) {
  try {
    return protocols.includes(new URL(uri).protocol)
  } catch {
    return false
  }
}
