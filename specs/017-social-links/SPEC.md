# 017 — Social links

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [002](../002-design-v2-header-footer/SPEC.md), [007](../007-seo/SPEC.md) |
| Snapshot | 2026-12-28, commit `46c630b` |

## Description

The gallery page's introduction sends visitors to the bakery's Facebook and Instagram, and no page linked to either. Both are now linked where they are mentioned, in the menu, and on the contact page.

## 1. Where they are linked

| Place | Entry | Form |
| --- | --- | --- |
| Gallery introduction | `public/content/gallery.md` | The two names in the existing sentence are links |
| Contact form's footnote | `public/content/contact.md` | A sentence after the phone number and email address |
| Menu | `public/content/navigation/main.md` | Two links after Contact, at both widths |

All three are content, so the addresses are edited in the CMS. They are the ones in the SEO entry's `profiles` ([007§3.1](../007-seo/SPEC.md#31-content-fields)). That list stays separate because it is a statement to search engines and holds no labels, so a changed address has to be changed in each place.

## 2. Links that leave the site

A navigation link whose address carries its own protocol opens in a new tab, as a `LinkButton` does, so the site stays open behind it. Both get this from `Link` in `src/components/Link.tsx`, a plain anchor that adds the new-tab attributes when `hasProtocol` in `src/lib/utils/hasProtocol.ts` finds a protocol in the address. `Link` is not built on the router's `A`, because a navigation link has to stay a plain anchor ([002§2.3](../002-design-v2-header-footer/SPEC.md#23-current-page)); `LinkButton` still uses `A` for the pages of the site. Links inside text keep opening in the same tab, as every link written in Markdown does.
