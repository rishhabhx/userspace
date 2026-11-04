import { SITE_INFO } from "@/config/site"

export { cn } from "cn"

export function absoluteUrl(path: string) {
  return new URL(path, SITE_INFO.url).toString()
}
