# Old addresses

The addresses this domain has published before, gathered to write the redirects in [`src/lib/redirects.ts`](../../../src/lib/redirects.ts).

- `live.csv` is a crawl of the previous site on 2026-10-15, while it was still live, with each page's title, description and images.
- `wayback.csv` lists the pages and images the Wayback Machine captured under the domain. `html_captures` is how often a page was captured, which stood in for how much an address matters, since there was no Search Console export.
- `new-site.csv` merges the two and records what the new site answered to each address before the redirects were written. `npm run check:redirects -- <base address>` reads its addresses from here, so a row added to it is checked too.

They come from four sites:

| Platform | Years | Address shape |
| --- | --- | --- |
| Static HTML | 2012 | `/Our_Products.html`, in mixed case |
| WordPress | 2012–2016 | `/products/wondrous-wedding-cakes` |
| WordPress | 2019–2023 | `/birthday-cakes`, paged as `/birthday-cakes/page/2`, and articles at the root |
| Next.js | 2023– | `/product/birthday-cakes`, `/policies-and-pricing` |

## Choosing a target

In order: the page that now holds the old page's content, the gallery filtered to its subject, the nearest page. Some choices are not obvious:

- Policies, prices and tastings go to `/contact`. No page holds them now, and the steps on the contact page are the nearest thing.
- Shower cakes go to the Baby Shower tag, and the product pages of tags that were removed from the gallery go to the whole gallery.
- Cake pops and cookies shared one product page. It goes to the Cake Pops tag, which comes first in its name.

A tag that is renamed or removed in the CMS leaves its redirects pointing at a filter that matches nothing. The build does not catch this, because it checks a target's path and not its query.

## Left to answer 404

An address with no sensible target answers 404. Search engines treat a redirect to the home page as a 404 anyway.

| Addresses | Why there is no target |
| --- | --- |
| `/draft/**` | The Next.js site's preview toggles for editors |
| `/classes-2` | Decorating classes, which the site no longer offers |
| `/blog`, `/category/**`, `/tag/**`, `/author/**`, `/2012/**`, `/page/**` | The blogs' indexes and archives; the site has no blog |
| `/our-process`, `/test-post`, `/product` | Already answered 404 on the site that published them |
| `/wp-content/**`, `/resources/**`, `/photocrati_ajax`, `/scripts/blank.html` | Images and files of the earlier sites, each captured once or twice. The Next.js site's first images, `/resources/pages/<category>/<n>.jpg`, are now `/images/<category>-<n>.jpg`, but a redirect rule cannot rename a path that way, and they have not been served since 2023 |
| `/sitemap-0.xml`, `/page-sitemap.xml`, `/feed.xml`, `/feeds/all.atom.xml`, `/atom.xml`, `/index.xml`, `/ads.txt`, `/app-ads.txt` | Files for machines |
| Images at `assets.tina.io` | TinaCMS's own servers, which this site does not answer for |
