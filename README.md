# cakeelizabeth.com

SolidStart site with an aggressively customized Decap CMS admin interface. Content is stored as Markdown files in `public/content/` and committed to the repo.

## Docs

- [`docs/architecture.md`](docs/architecture.md): the decisions that shape the project, and the rules every feature must meet
- [`docs/known-gaps.md`](docs/known-gaps.md): what is known to be missing, fragile or wrong
- [`docs/launch.md`](docs/launch.md): what can only be done or checked on the live site
- [`admin/README.md`](admin/README.md): how the CMS admin works

Why a piece of code is the way it is stands in a comment beside it.

## Dev

```bash
npm install
npm run dev
```

The processes this starts, their ports, and debugging are described in [`docs/architecture.md`](docs/architecture.md#development).

[`.mcp.json`](.mcp.json) gives Claude Code a Playwright browser, for checking its changes in the running site.

## Build

```bash
npm run build
```

The steps are the `prebuild` and `build` scripts in [`package.json`](package.json), and the environment variables it needs are described in [`.env.example`](.env.example). To run the result, see [Checking a production build](docs/architecture.md#checking-a-production-build).

## Test

```bash
# Check against existing files
npm test
# Update screenshots
npm run test:update
```

Screenshot tests compare every module, the header and the footer with committed baselines. Each test is a `*.test.tsx` in its component's directory that renders the component directly, with its baselines in a `__screenshots__` folder next to it; `npm run test:update` rewrites the baselines that changed. `npm run build` runs the tests first on macOS and stops if one fails; on Vercel they are skipped.

## Lint

```bash
npm run lint
```

`npm run build` runs this first and stops if it fails. The only rule keeps every link going through the shared `Link` component, [`Link.tsx`](src/components/Link.tsx).

## Type check

```bash
npm run typecheck
```

`npm run build` runs this after the lint and stops if it fails. Every npm script that runs a file from `scripts/`, `npm run dev` included, checks that folder on its own first.

## Commit

Every commit runs `npm run build` first and stops if it fails, through a [Husky](https://typicode.github.io/husky/) hook that `npm install` sets up. `git commit --no-verify` skips it.

## Deploy

The site deploys to Vercel. Everything specific to Vercel is kept in [`vercel.json`](vercel.json).
