# Architecture

The decisions that shape the whole project and belong to no single file. How a mechanism works is in its code, and a comment beside the code says why it is built in a way that looks odd.

## The shape of the project

1. **The site is a SolidStart application rendered on the server.** Every page the CMS holds is rendered once, during the build. An address with a query, such as an open gallery photo, is rendered per request.
2. **Content is Markdown with YAML front matter, committed to this repository and edited through Decap CMS.** There is no content database. The admin is a separate bundle in `admin/`, served from the site's own origin, with the real site as its preview and a click in the preview opening the field behind it. [`admin/README.md`](../admin/README.md) describes it.
3. **The content model is defined once, in TypeScript.** The definitions in `src/models/` produce the CMS's configuration, the check of every content file in a build, and the types of what the site fetches.

The site replaces a Next.js and TinaCMS one, which is still on the `main` branch.

## Rules for every feature

These hold for everything served to visitors from `src/`. The admin is exempt from those that only make sense for a visitor.

1. **Everything a visitor can perceive comes from the CMS.** Any text, image, link target or accessibility label (visible copy, `src`, `href`, `alt`, `aria-label`, `title`, `<title>`) is stored in a collection and read at runtime, never written into a component. What belongs to an item lives on that item's collection. One-off interface wording goes in the `constants` collection. Avoid a fallback such as `?? "Close"`; where one is needed, it matches the field's default.

2. **Every CMS value on the page can be clicked to edit it in the preview.** Render values through `Content`, `ContentFor` or `useCmsFieldProps`, which derive the `data-cms-*` attributes from the context. Never write the attributes by hand, because a handwritten path drifts from the context around it without a sign. They go on the element an editor would click: the chip that shows a tag, not a wrapper around it. Content from another collection passes `source`, which starts a new root, so pass it only there. A feature is done when clicking each of its values focuses the right field.

3. **The content model is defined once.** Add collections and fields in `src/models/` with `defineCollection` and the `fields` builders. `public/admin/config.yml` is generated and never edited. A shape the builders cannot express is added to `src/lib/cms/define.ts`, so that the Zod schema, the Decap widget and the TypeScript type stay in step.

4. **Components tolerate missing and changing data.** Every root field is optional, and the live preview sends an unfinished draft on every keystroke. A feature renders without throwing when any field is `undefined`, follows preview data that replaces fetched data, and keeps no value derived from an earlier version of the content.

5. **Content is read through the shared primitives.** Page content and entries that follow the live preview use `createCmsContent`, other single-entry collections use `createContentFetch`, and both go through `getCollectionItem` or `getCollection`. Any other way of fetching loses server rendering, the query cache or the live preview.

6. **Every route renders on the server and hydrates cleanly.** `window`, `document`, `matchMedia` and `localStorage` are touched only in `onMount`, effects and event handlers. Anything whose first render depends on the width uses `createBreakpoint`, which reports mobile on the server and until mount, so the server's markup is the mobile markup.

7. **State a visitor could share or return to lives in the URL.** Open modals, filters and the like are query parameters defined with `defineQueryParams` and a Zod schema. They can then be linked to, rendered on the server and closed with Back. Links that change such state use `noScroll`. Personal details and confirmations are not such state, and neither is whether the mobile menu is open.

8. **A section of a page is a module.** Editors build pages from modules, so a feature does not add a route for content that a module could hold. [Adding a module](#adding-a-module) lists the steps.

9. **There is one breakpoint.** Desktop styles are the defaults and `@max-dsk:` overrides them on mobile; `@dsk:` is for what applies on desktop alone. The threshold is the `--container-dsk` token, and JavaScript reads it from there. Every feature is checked at both sizes. A new visual value is a token in `src/app.css`, not a one-off arbitrary value.

10. **Motion uses the shared timing and degrades gracefully.** Transitions use `--default-transition-duration` and `--default-transition-timing-function`, or a token of their own where a surface needs longer. A timer that must match reads its value from the token, as `src/lib/utils/galleryAnimations.ts` does. View transitions go through `withViewTransition`, so that a browser without them still changes state. Reduced motion is respected. A surface that is dragged handles touch and mouse as two thin adapters over one implementation.

11. **The admin and the site talk only through typed messages.** A new interaction adds a type to `CmsMessageMap` and uses `dispatch` and `createMessageHandler` on both sides. The two must share an origin.

12. **Modules share one layout vocabulary**, so that every section lines up with its neighbors. The root is a `<section>` holding a container that holds the content. A leaf module takes its width and spacing from `module-section` and `module-content`, and the space between its blocks from `block-padding` and the defaults for headings and paragraphs. The space between sections and around rules is the module gap (`module-dsk-gap`, `@max-dsk:module-mbl-gap`), never a step of the spacing scale. A rule or divider is the 2px primary line. Eyebrows, buttons and chips are `Eyebrow`, `LinkButton` or `CtaList`, and `ListItemChip`. A list whose markers are hidden carries `role="list"`. Layout that no module has yet is added as a shared component or a utility.

13. **A module with nothing to show renders nothing.** A module whose content can run out, because an editor can empty its list or it reads another collection, renders no element at all, heading and buttons included. It does not hide with a class or leave an empty `<section>`. The page and the grid read a module's absence from the markup, in CSS, to close its space and its step in the entrance animation; a flag or a callback would arrive after the server had sent the space. That is also why rule 12 fixes the structure. A filter with no matches does not make a module empty, because the visitor can change it.

## Adding a module

In this order, each piece type-checks against the one before it:

1. **Shape.** `src/models/modules/<Name>Module.shape.ts` exports the shape and its type.
2. **Shape registration.** A leaf goes in `baseModuleFieldGroups` in `src/models/BaseModuleRegistry.shape.ts`, which also makes it available inside a grid. A container goes in `src/models/ModuleRegistry.shape.ts` beside `grid` and builds its items from `baseModuleFieldGroups`. Containers hold leaves, never other containers.
3. **Component.** `src/modules/<Name>Module/`, taking the shape as its `shape` prop, with a screenshot test beside it.
4. **Component registration.** The same key in `moduleRegistry` in `src/modules/ModuleRegistry.tsx`. A shape without a component fails the type check.

## Decisions without a file of their own

- **Design.** The pages follow the file `Cake Elizabeth All Pages v2.html`, and the contact email follows `Cake Elizabeth Contact Email.html`, both in the [Claude Design project](https://claude.ai/design/p/7d1db719-b904-41d7-9765-c9131205684b). The tokens in `src/app.css` win over the design's colors, and existing spacing wins over its pixel values. It has no mobile layouts: what sits side by side on desktop stacks on mobile in document order. The home page has no design; the page as built is the accepted one.
- **Search.** A page's canonical address drops its query, so that each filter and each open photo counts as the page that holds it instead of as a page of its own.
- **Redirects are code and not content.** A visitor never perceives one, it has to be in place before the server answers, and a build can check it. All are permanent, reach their target in one hop, and never hide a page. The old addresses are in [`scripts/data/redirects`](../scripts/data/redirects/README.md).
- **Hosting.** The site deploys to Vercel, but nothing in the code depends on it. What Vercel needs is in `vercel.json`, and without Vercel a build produces a plain Node server.
- **Screenshot tests run on macOS only.** Fonts are drawn differently on each system, so Vercel, which builds on Linux, skips them. A deployment is therefore never held back by a failing test.
- **The commit hook checks the working tree**, not what is staged, so changes left out of a commit are checked with it. An edit made in the CMS is committed through GitHub and never runs the hook.

## Development

`npm run dev` starts four processes: the site on port 5173, the admin on 5174, reached through the site at `/admin`, `decap-server`, which writes the admin's saves to the working tree, and a watcher that regenerates the CMS's files when a Markdown file changes. A change to a model needs a restart.

To debug the server, run "Attach to Vite" in VS Code, which attaches to port 9229. Debug the browser's code in the browser.

`.env.example` lists every environment variable with its purpose and valid values. Secrets go in `.env`, never in `.env.local`, which is committed.

## Checking a production build

```bash
SKIP_ENV_CHECK=true SITE_URL=http://localhost:3100 npm run build
PORT=3100 NO_MAIL=true npm start
```

The build ends by reporting 0 prerendered routes, because Nitro counts only the pages it writes to the public folder and these are kept inside the server. Run `npm run generate:cms:dev` afterwards: a build leaves the production CMS configuration in place, and a running dev server would use it.
