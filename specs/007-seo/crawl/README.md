# Crawl lists

The addresses gathered for the redirects of [007](../SPEC.md#8-tasks). The spec holds the decisions taken from them.

- `live.csv` is a crawl of the previous site while it was still live, with each page's title, description and images.
- `wayback.csv` lists the addresses the Wayback Machine captured under the domain, which reach back to the platforms before that site.
- `new-site.csv` merges the two and records what the new site answered to each address before the redirects were written. `npm run check:redirects` reads its addresses from here, so a row added to it is checked too.
