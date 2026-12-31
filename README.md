# cakeelizabeth.com

SolidStart site with an aggressively customized Decap CMS admin interface. Content is stored as Markdown files in `public/content/` and committed to the repo.

## Specs

The architecture, environment, and behavior of the project are documented in the specs. Each feature has a spec at `specs/NNN-feature-name/SPEC.md`. The specs are organized by feature, so a feature that spans the site and the admin has one spec. They are numbered in the order the features build on each other: reading them in order explains the project from the ground up, and none depends on a later one.

[`specs/GLOBAL_ACCEPTANCE_CRITERIA.md`](specs/GLOBAL_ACCEPTANCE_CRITERIA.md) holds the global acceptance criteria: the architectural decisions every feature in the main application must satisfy regardless of its own spec.

The conventions for writing specs are in [`specs/SPEC_CONVENTIONS.md`](specs/SPEC_CONVENTIONS.md). Claude is used to scaffold new specs; when it reads and updates them is in [CLAUDE.md](CLAUDE.md#specs).

## Dev

```bash
npm install
npm run dev
```

The processes this starts, their ports, and debugging are described in [000§4](specs/000-initial/SPEC.md#4-local-development).

[`.mcp.json`](.mcp.json) gives Claude Code a Playwright browser, for checking its changes in the running site.

## Build

```bash
npm run build
```

The build steps are described in [000§5](specs/000-initial/SPEC.md#5-build), and the environment variables a production build needs in [000§4.2](specs/000-initial/SPEC.md#42-environment-variables).

## Test

```bash
# Check against existing files
npm test
# Update screenshots
npm run test:update
```

Screenshot tests compare every module, the header and the footer with committed baselines. Each test is a `*.test.tsx` in its component's directory that renders the component directly, with its baselines in a `__screenshots__` folder next to it; `npm run test:update` rewrites the baselines that changed. `npm run build` runs the tests first on macOS and stops if one fails; on Vercel they are skipped. They are described in [012](specs/012-module-screenshot-tests/SPEC.md).

## Lint

```bash
npm run lint
```

`npm run build` runs this first and stops if it fails. The only rule keeps every link going through the shared `Link` component, described in [017§2](specs/017-social-links/SPEC.md#2-one-link-component).

## Type check

```bash
npm run typecheck
```

`npm run build` runs this after the lint and stops if it fails. Every npm script that runs a file from `scripts/`, `npm run dev` included, checks that folder on its own first. Both are described in [018](specs/018-type-checks/SPEC.md).

## Commit

Every commit runs `npm run build` first and stops if it fails, through a [Husky](https://typicode.github.io/husky/) hook that `npm install` sets up. `git commit --no-verify` skips it. It is described in [012§1](specs/012-module-screenshot-tests/SPEC.md#1-tooling).

## Deploy

The site deploys to Vercel. Everything specific to Vercel is kept in [`vercel.json`](vercel.json).
