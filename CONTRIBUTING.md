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
5. Document it in `src/features/doc/content/registry/<name>.mdx`, and remove it from the roadmap.

Write `{{namespace}}` and `{{site}}` in content instead of the registry namespace and the site URL.

## Packages

npm packages live in `packages/` and are versioned independently. Work in another language gets its own repository.

The site imports package sources directly (`paths` in `tsconfig.json`), so nothing has to be built for development.

```bash
pnpm vitest packages/ansi
pnpm packages:build
```

A change that users will notice needs a changeset:

```bash
pnpm changeset
```

To release:

1. `pnpm changeset version` bumps the version and writes the changelog. Commit both.
2. Merge into `master`.
3. Start the Release workflow by hand from `master`. Leave "Publish to npm" off to only check, and turn it on to publish. It uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), without a token.

The first version of a package is published by hand with `npm publish --access public`, since trusted publishing is configured on the page of an existing package:

- Workflow filename `release.yml`, no environment, and "Allow npm publish" turned on.
- Add it right before a release. npm discards it unless it publishes something within two days.
- Afterwards, set the package's publishing access to require two-factor authentication and disallow tokens.

Packages are published under `@userspace-dev` (`BRAND.npmScope` in `src/config/site.ts`). The registry namespace stays `@userspace`; it is set in the `components.json` of each project and is independent of npm.
