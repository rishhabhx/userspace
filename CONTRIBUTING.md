# Contributing

## Checks

CI runs these on every pull request. Run them locally first:

```bash
pnpm lint
pnpm format:check
pnpm check-types
pnpm test:run
pnpm registry:build
pnpm registry:validate
pnpm build
```

## Branches and commits

Work lands on `staging` and is merged into `master`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary`, in lowercase, with a scope that names the area or file.

## Identity and configuration

| What                              | Where                                           |
| --------------------------------- | ----------------------------------------------- |
| Brand name, site metadata, source | `src/config/site.ts`                            |
| Sections, navigation, shortcuts   | `src/config/sections.ts`                        |
| Registry namespace                | `src/config/registry.ts`                        |
| Profile, links, experience, stack | `src/features/portfolio/data/`                  |
| Planned work                      | `src/features/doc/data/roadmap.ts`              |
| Pages                             | `src/features/doc/content/<section>/<slug>.mdx` |

A home page section without data is hidden, so nothing has to be filled in for its own sake.

## Adding a registry item

The registry can publish every kind listed in `src/registry/kinds.ts`. These steps are for a component; another kind gets its own folder with a `_registry.ts`, and a line in `src/registry/index.ts`.

1. Create `src/registry/components/<name>/<name>.tsx` and an `index.ts`.
2. Register it in `src/registry/components/_registry.ts`.
3. Add an example in `src/registry/examples/` and register it there.
4. Run `pnpm registry:build`. Never edit its output: `registry.json`, `registry-stats.json`, `src/registry/__index__.tsx` and `public/r/`.
5. Document it in `src/features/doc/content/components/<name>.mdx`, and remove it from the roadmap.

Write `{{namespace}}` and `{{site}}` in content instead of the registry namespace and the site URL.

## Publishing a package

There are no packages yet, so there is no workspace either. With the first one:

1. Add `packages/*` to `pnpm-workspace.yaml` and create `packages/<name>/`. The site can stay at the root.
2. Add [Changesets](https://github.com/changesets/changesets) for versions and changelogs.
3. Publish from CI with [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), without long-lived tokens.
4. Add `src/features/doc/content/packages/<name>.mdx` with the `npm` field set. The latest version is read from npm.

Packages are published under `@userspace-dev` (`BRAND.npmScope` in `src/config/site.ts`), which has to be registered on npm first. The registry namespace stays `@userspace`; it is set in the `components.json` of each project and is independent of npm.
