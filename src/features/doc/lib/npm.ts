import "server-only"

import { unstable_cache } from "next/cache"

/** Latest published version, or null when the package is not on npm. */
export const getLatestNpmVersion = unstable_cache(
  async (name: string): Promise<string | null> => {
    try {
      const response = await fetch(
        `https://registry.npmjs.org/${name.replace("/", "%2F")}/latest`
      )

      if (!response.ok) {
        return null
      }

      const json = (await response.json()) as { version?: string }
      return json.version ?? null
    } catch {
      return null
    }
  },
  ["npm-latest-version"],
  { revalidate: 86400 } // 1 day
)
