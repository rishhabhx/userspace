import { BRAND, SITE_INFO } from "@/config/site"

/**
 * Where the shadcn CLI resolves components from. Both values can be overridden
 * per deployment, so the namespace is tied neither to a domain nor to a name
 * that may turn out to be taken.
 *
 * @see https://ui.shadcn.com/docs/registry/namespace
 */
export const registryConfig = {
  /** e.g. `npx shadcn@latest add @userspace/terminal` */
  namespace: process.env.NEXT_PUBLIC_REGISTRY_NAMESPACE || `@${BRAND.name}`,
  /** The CLI replaces `{name}` with the item name. */
  namespaceUrl:
    process.env.NEXT_PUBLIC_REGISTRY_NAMESPACE_URL ||
    `${SITE_INFO.url}/r/{name}.json`,
}
