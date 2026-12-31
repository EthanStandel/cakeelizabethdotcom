# Known gaps

What is known to be missing, fragile or wrong. Remove an entry when it is fixed, and add what is found. An entry marked _accepted_ was left as it is on purpose.

## Pages and modules

- **Two pieces of the gallery are not in the CMS.** The filter's "All" chip is written in `GalleryModule.tsx`, and the photo's Inquire button always leads to `/contact`.
- **A general module works only inside a grid.** At the top level of a page it has no width limit and no spacing, because it does not use `module-section` and `module-content`. No page does this.
- **The header assumes a white page.** Its background is a tint of white, and the page sets no background of its own.
- **One line of the menu icon moves by a different unit.** The bottom line travels `-translate-y-1.5`, which follows the root font size, and the top one `6px`. The cross is off center at a larger browser font size.
- **"Show more" loses keyboard focus on its last use.** The button goes away once every photo is shown, and focus starts again from the top of the page.
- **Gallery photos are not in the server's markup** (_accepted_ 2026-10-20). The columns are filled in the browser, so a crawler that runs no scripts finds no photos.

## Moving between pages

- **A click before the page has hydrated plays no leaving.** The browser follows the link itself, so only the arrival plays.
- **Back and Forward play only the arrival.** `createModuleTransition.ts` says why.
- **The arrival starts at the top of the page wherever the window is.** After a reload or Back, the modules in view wait a step for each one above them.
- **The footer does not wait.** It jumps to its new place when the new page's modules are put in, before they have arrived.
- **A reused gallery may show through while its module fades in.** Home and Weddings both have a gallery in the same position, and a view transition draws photos without their wrapper's opacity. This follows from how the two work and has not been seen.
- **The tab has no title for a moment** on the way to a not-found address inside the app, while that entry loads.

## Contact form

- **Nothing limits how often it can be sent.** A program that sends the endpoint valid JSON is not stopped. If junk arrives, the next steps are a challenge such as Cloudflare Turnstile and a rate limit at the host.
- **A filled honeypot fails every retry.** A visitor whose browser fills the hidden input cannot see it to empty it. The address in the failure message is their only way through.
- **A submit before the page has hydrated sends nothing**, and puts what was typed in the address. This follows from giving the form no `action`, which `ContactFormModule.tsx` explains.
- **An address without an ending passes.** `ada@gmail` is accepted, and the visitor is promised a reply that cannot reach them. The panel they are shown repeats the address, which is their one chance to notice.
- **The environment check looks at the build and not at the server.** It also asks only whether a variable is set, so a wrong key passes.
- **`NO_MAIL` left on in production is silent.** Every visitor is thanked and nothing is sent.
- **The email has not been seen in Outlook on Windows or in a dark mail app**, although its markup allows for both.
- **The admin does not explain `{firstName}` and `{email}`** (_accepted_ 2026-10-20). Fields cannot carry help text, so only the initial wording of the thank-you panel shows that they exist.

## Speed and search

- **Pages are slow on a phone.** Lighthouse scored every page 56 for mobile performance on 2026-10-20. The causes were images served as they were uploaded, 1.2 MB of fonts as TrueType where WOFF2 would be about a third, and a 428 KB script of which about 290 KB is unused at first. The largest image has been replaced since, and the audit has not been repeated.
- **`HeadProvider` copies how `@solidjs/meta` 0.29 writes tags.** Check it when that package is upgraded.
- **`/api/contact/`, with a trailing slash, is redirected**, which turns a `POST` into a `GET`. Nothing uses that address.

## Admin

- **Finding the clicked field depends on Decap's markup** and on fixed delays. An upgrade of Decap can break it without an error.
- **A click on a link in the preview also follows it.** The field is focused, and the preview moves to the link's page. The router hears the click before the preview can cancel it.
- **Without `decap-server`, saves in development seem to work and are lost.** Decap falls back to keeping them in memory.
- **Editors can log in on one domain only**, the one registered in the GitHub OAuth App.

## Build and server

- **The admin is built twice** by `npm run build`, once in `prebuild` and once at the end.
- **Old admin bundles pile up** in `public/admin/assets/`, about 5 MB for each build, and are copied into the output. Deleting the folder is safe: the next build writes what it needs.
- **A content file that is missing while pages are prerendered makes the build loop** until it runs out of connections, instead of failing. The not-found page it falls through to fetches its own content over an address that leads back to it.
- **A content file that fails to load shows as not found.** When the manifest lists an entry and its file does not answer, the page is a 404 and not a 500.
- **A failed page stays empty until a reload.** The error boundary is never reset, so Back and later links still show nothing.
- **A failed page carries the server's stack**, file paths included, in the data sent for hydration.
- **A forged `Host` makes the server fetch content from that host** and show it to whoever sent the request. No other visitor is affected, and Vercel does not deliver such a request; a plain Node server on a public port would.

## Checks

- **Only Chromium is tested**, on macOS, and not in CI. The gallery modal and hover and focus styles have no screenshots.
- **The root config files are in no TypeScript project**, so `vite.config.ts`, `vite.config.admin.ts` and `vitest.config.ts` are not type-checked.
- **Our own `.d.ts` files are not checked.** `skipLibCheck` skips every one. It is on because the declarations of some dependencies name packages that are not installed.
- **Prettier is installed but not enforced.**

## Leftovers

- `src/components/modals/TagsField.tsx` is never imported, and `handleShare` in `GalleryModal.tsx` is never called.
- `fields.union` in `define.ts` and the `navigate` half of `createQueryParamRouting.ts` are never used.
- `text-pr` and `bg-secondary` in `LinkButton.tsx`, and `group-first/submodule:` in `GalleryModalContent.tsx`, are classes that do nothing.
- `ListItemChip` lets a caller's `class` replace its own styles instead of adding to them. No caller passes one.
- `package.json` is still named `example-basic`, and `.gitignore` lists the outputs of hosts that are not used.
