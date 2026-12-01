import "server-only"

import { unstable_cache } from "next/cache"

const fetchLatestVersion = unstable_cache(
  async (name: string): Promise<string> => {
    const response = await fetch(
      `https://registry.npmjs.org/${name.replace("/", "%2F")}/latest`
    )

    // Throwing keeps "not published" out of the cache, so a release shows up.
    if (!response.ok) {
      throw new Error(`Failed to fetch ${name}: ${response.status}`)
    }

    const { version } = (await response.json()) as { version: string }
    return version
  },
  ["npm-version"],
  { revalidate: 3600 } // 1 hour
)

/** Latest published version, or null when the package is not on npm. */
export async function getLatestNpmVersion(
  name: string
): Promise<string | null> {
  try {
    return await fetchLatestVersion(name)
  } catch {
    return null
  }
}
