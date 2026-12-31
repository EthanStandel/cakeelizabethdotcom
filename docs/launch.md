# Launch

What can only be done or checked once the site answers at `https://cakeelizabeth.com`. Remove an item when it is done, and this file when it is empty.

## Change

- [ ] **Point the CMS login at the real domain.** In the [GitHub OAuth App](https://github.com/settings/applications/3952655), set the authorization callback URL to `https://cakeelizabeth.com/api/callback`. GitHub sends an editor back to that address after they log in, and it accepts only one. Until launch it is the branch's Vercel address. Then log in at `https://cakeelizabeth.com/admin`. Visitors are not affected by this, but until it is changed nobody can log in to the CMS there.
- [ ] **Check the branch the CMS saves to.** `CMS_GITHUB_BRANCH` in `.env.local` names the branch that a built admin commits to. It must be the branch that the live site deploys from.
- [ ] **Submit the sitemap**, `https://cakeelizabeth.com/sitemap.xml`, in Google Search Console and Bing Webmaster Tools. Both need the domain verified first.
- [ ] **Update the website address** on the studio's Google Business Profile and social profiles, if it differs from `https://cakeelizabeth.com`.

## Check

- [ ] `http://cakeelizabeth.com` and `https://www.cakeelizabeth.com` each redirect permanently to `https://cakeelizabeth.com` in one hop. The host does this, not the code.
- [ ] A page's canonical address begins with `https://cakeelizabeth.com`, which shows that the build was given `SITE_URL`.
- [ ] `https://cakeelizabeth.com/robots.txt` allows the site and names the sitemap, and `robots.txt` on the host's own domain disallows everything.
- [ ] `https://cakeelizabeth.com/admin/index.html` answers with `X-Robots-Tag: noindex`. A host that serves static files itself may leave the header out.
- [ ] `npm run check:redirects -- https://cakeelizabeth.com` passes.
- [ ] The contact form delivers an email, and the logo shows in it. The email links to `https://cakeelizabeth.com/images/logo.svg`, which answers only once this site is live.
- [ ] Google's [Rich Results Test](https://search.google.com/test/rich-results) accepts the home page.
- [ ] A social card preview is right for a page and for the address of an open gallery photo.
- [ ] Lighthouse, run again on the live site, where responses are compressed. The last scores are in [known-gaps.md](known-gaps.md#speed-and-search).

## Afterwards

- If Google Search Console shows clicks or links for an address that [is left to answer 404](../scripts/data/redirects/README.md#left-to-answer-404), reconsider giving it a redirect.
