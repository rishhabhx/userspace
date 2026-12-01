# userspace

Personal site, component registry and documentation of Rishabh Prashar.

- **Components**: editable React components, distributed through a [shadcn registry](https://ui.shadcn.com/docs/registry).
- **Packages, tools and lab**: versioned libraries, standalone tools and experiments, as they are released.
- **Writing and docs**: MDX, with every page also available as Markdown.

## Stack

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui and Base UI, MDX, Vitest.

## Development

Requires Node.js 22 or newer and pnpm 10 or newer.

```bash
pnpm install
pnpm dev
```

The site runs at http://localhost:3000 without any environment variables. `.env.example` lists the optional ones.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the checks, the registry and how content is written.

## License

[MIT](./LICENSE). See [third-party notices](./THIRD_PARTY_NOTICES.md).
