# 017 — Social links

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [002](../002-design-v2-header-footer/SPEC.md), [007](../007-seo/SPEC.md) |
| Snapshot | 2026-12-29, commit `2529932` |

## Description

The gallery page's introduction sends visitors to the bakery's Facebook and Instagram, and no page linked to either. Both are now linked where they are mentioned, in the menu, and on the contact page.

## 1. Where they are linked

| Place | Entry | Form |
| --- | --- | --- |
| Gallery introduction | `public/content/gallery.md` | The two names in the existing sentence are links |
| Contact form's footnote | `public/content/contact.md` | A sentence after the phone number and email address |
| Menu | `public/content/navigation/main.md` | Two links after Contact, at both widths |

All three are content, so the addresses are edited in the CMS. They are the ones in the SEO entry's `profiles` ([007§3.1](../007-seo/SPEC.md#31-content-fields)). That list stays separate because it is a statement to search engines and holds no labels, so a changed address has to be changed in each place.

## 2. One link component

Every link the site renders is a `Link`, from `src/components/Link.tsx`, or a `LinkButton`, which is a `Link` with a button's look. `Link` is a plain anchor. When `isExternalUrl` in `src/lib/utils/isExternalUrl.ts` finds that the address is a web address (`http:`, `https:` or `//`) and not a path, it opens in a new tab, so the site stays open behind it. `tel:` and `mailto:` addresses are left alone: they open another app, and a new tab could be left behind empty.

`Link` does not use the router's `A`, for three reasons:

- The router follows any anchor of the site without a reload, and reads `noScroll` and `replace` from its attributes, so `A` is not needed for navigation or for the transitions that follow it.
- `A` resolves every address as a path of the site, so an external, `tel:` or `mailto:` address needs a plain anchor anyway.
- `A` sets `aria-current="page"` by comparing paths without the query string, and a caller cannot override it. On the gallery page that marked every filter and every photo as the current page. A navigation link sets the attribute by its own rule ([002§2.3](../002-design-v2-header-footer/SPEC.md#23-current-page)).

An address in the content is therefore written from the site's root (`/contact`). `A` would be worth returning to if the site gained nested routes or were served from a subfolder.

`npm run lint` keeps this in place: `eslint.config.js` rejects `<a>`, `<A>` and an import of the router's `A` anywhere in `src`. It exempts `Link` itself and `ContactEmail.tsx`, whose markup is an email and not a page. It is the only rule in the configuration. `prebuild` runs it before anything else, so a violation fails the build.

Links inside text keep opening in the same tab, as every link written in Markdown does, because they are rendered as HTML and not as components.
