This file covers how to work in this repository: git, edits, where reasons are written down and code style. Architecture lives in [docs/architecture.md](docs/architecture.md).

## Git staging

NEVER change what is staged without asking first. The index is curated by hand, and what is staged versus unstaged is deliberate. That rules out `git add`, `git restore --staged`, `git reset`, `git rm`, `git mv`, `git stash`, `git commit`, and any other command that stages, unstages or rewrites the index, unless the request for it came in the current conversation. Edit files in the working tree only and leave the result unstaged. If a task seems to need a staging change, stop and ask.

## Editing files

Files are frequently edited by hand between turns, so what was read earlier in a conversation may be stale. Always re-read a file immediately before modifying it, and build the edit on what is there now. Never revert a change you didn't make: if the file differs from what you last saw, that difference is deliberate, so keep it and work around it. If it conflicts with the task, stop and ask.

Prefer targeted edits over full-file overwrites. Rewrite a whole file only when creating it or when nearly every line changes.

### Markdown tables

Write each table row with exactly one space between a `|` and the cell's content, and `---` for each column of the separator row. Never pad cells to line the columns up: padding makes a change to one cell rewrite every row, so the whole table shows as modified in a diff. In a table that is already padded, write only the rows you add or change this way and leave the others untouched. Do not run Prettier, or any formatter that aligns tables, over a Markdown file.

## Docs

A reason goes in a comment beside the code it explains ([Comments](#comments)). What belongs to no single place in the code goes in `docs/`:

- [docs/architecture.md](docs/architecture.md): **read before any frontend build-out.** The rules every feature of the site must meet, such as CMS-sourced strings, click-to-edit, server rendering, URL state and modules, and the decisions that span the project.
- [docs/known-gaps.md](docs/known-gaps.md): **read before changing a feature.** In the same change, remove a gap that was fixed and add one that was found. Mark a gap _accepted_ only when the user decides not to fix it.
- [docs/launch.md](docs/launch.md): **add to it** whatever can only be done or checked on the live site.

Before changing `src/lib/redirects.ts`, read [scripts/data/redirects/README.md](scripts/data/redirects/README.md): how a target is chosen, and which old addresses are left to answer 404.

## Explaining files

Every file in `src/`, `scripts/` and `admin/` says why it exists. Anything else at the root, whether a file or a directory, is decided case by case: ask before documenting a new one, and keep the descriptions that are already there.

The reason goes in one of two places:

- **A first-line comment**, in any file that can hold one: a single line about as long as `// Tells real music videos from lyric or audio uploads, with a YouTube search as the last resort`. Only lines that must come first stay above it, such as a shebang. Where a file's role is standard, such as `src/middleware.ts`, leave the role out and say what this one does. When a change makes the line untrue, update it in the same change.
- **A `README.md` in the same directory**, for a file that cannot hold comments, such as JSON or CSV. Create it or add to it.

These need neither:

- Markdown files, which explain themselves.
- Assets, such as images, fonts and screenshot baselines.
- Common standard files: `.gitignore`, `.prettierrc.json`, `package.json`, `package-lock.json`, `tsconfig.json` and the like.
- Standardized directories, such as `.claude`, `.husky`, `.vscode` and `.git`, and the files in them.
- Barrel files: an `index.ts` that only re-exports.
- Entry points that are clear from the file name: any `index.html`, `src/app.tsx`, `src/app.css`, `src/entry-client.tsx`, `src/entry-server.tsx`, `src/global.d.ts` and the like. One whose name doesn't show it, such as `admin/admin.tsx`, gets a line saying that it is an entry point.
- A file whose name already says everything the line would, such as `Footer.tsx`. Use judgement here.
- `.env*` files. Instead, `.env.example` says above each key what it is for and which values are valid; update it whenever a key or how it is read changes.
- A test beside the file it tests and named after it: `x.test.tsx` beside `x.tsx`.

Leave files that a tool generates unedited, and give a brief overview of them in a `README.md` instead.

Before adding a comment or a `README.md`, check that nothing will trip over it: some tools read every file in a folder, fingerprint contents or reject comments. In that case the reason goes in the `README.md` of the nearest safe parent directory. Here that applies to `public/`, which is served as it is, and above all to `public/content/`, where every `.md` file is a page.

## Playwright screenshots

When taking screenshots with the Playwright MCP server, always pass a filename with the `.playwright-mcp/` directory prefix (e.g. `filename: ".playwright-mcp/my-screenshot.png"`) so they don't land in the project root.

## Code conventions

Architectural rules live in [docs/architecture.md](docs/architecture.md#rules-for-every-feature) and are not repeated here; that includes sourcing every perceivable string from the CMS and click-to-edit on every rendered CMS value.

### Tailwind responsive variants

Use desktop styles as defaults and `@max-dsk:` to override on mobile. Use `@dsk:` when a style only applies at desktop. Never use `sm:` / `max-sm:` or other built-in Tailwind breakpoints — `@dsk` and `@max-dsk` are the only responsive variants in this project. They are container variants, and `<body>` is the container, so they resolve against the viewport.

### Magic numbers

When a magic number is externalized into a named constant, every place that depends on that value must reference the constant explicitly (e.g. `style={{ height: CONST }}`) rather than reproducing it implicitly (e.g. via padding/spacing utility classes that happen to add up to the same value). No implicit ties to an externalized constant.

### Class composition

Always use `cx` from `cva` (i.e. `import { cx } from "cva"`) for dynamic/conditional class name composition. Never build class strings with template literals, `classnames`/`clsx`, array joins, or manual ternaries concatenated into a string.

### Inline styles

Prefer Tailwind utility classes (composed via `cx`, see above) over the `style` prop. A conditional that toggles between a small, known set of values (e.g. `opacity() ? "1" : "0"`, a transform between two fixed states, a background/box-shadow on/off) must be expressed as conditional Tailwind classes instead of an inline style — including via Tailwind's arbitrary-property syntax (e.g. `[view-transition-name:foo]`) when no built-in utility exists.

`style` is only for values that are genuinely computed at runtime and can't be enumerated as a fixed set of classes — continuous drag offsets, ResizeObserver-derived heights, per-item computed aspect ratios, or a view-transition-name keyed by a dynamic id. The externalized-constant exception from [Magic numbers](#magic-numbers) still applies: `style={{ height: CONST }}` (or a CSS custom property bridging a JS constant into a Tailwind arbitrary value, e.g. `--desktop-cols`) is correct where the alternative would hardcode that constant's value into a class.

### Naming

Prefer full name descriptors over abbreviations, e.g. `viewTransition` (or `transition` for a short-lived variable) instead of `vt`, `intersectionObserver` (or `observer` for a short-lived variable) instead of `ro`.

Allowlisted shortenings (rare exceptions): `dsk` (desktop), `mbl` (mobile).

### Comments

Below the file's first-line comment ([Explaining files](#explaining-files)), a comment says why something surprising is there: a workaround, an order that matters, a value that looks arbitrary, an obvious alternative that does not work. It is one short sentence or two, directly above what it explains, whether that is a function, a constant, a CSS rule or a single line. Wrap it at 80 columns, over as many lines as it needs: only the file's first-line comment stays on one line whatever its length. For example, above `createBreakpoint`: it reports mobile on the server so that the first client render matches.

What the code does is said by its names. Where a comment would describe behavior, rename or extract instead. When a change makes a comment untrue, update or remove it in the same change.

### File and JSX size limits

A file stays within 500 lines and a single JSX block within 150. Past either limit, extract:

- What only one component uses goes beside it, in a directory named after that component (e.g. `ComponentName/ComponentName.tsx` plus its helpers). An extracted component may instead stay in the same file while the file limit holds.
- A standardized, broadly reusable utility goes in `src/lib/utils`; a component likely to be reused goes in `src/components`.
