// Tells a web address from a path of this site and from a tel: or mailto: address, so that only the first opens in a new tab
export const isExternalUrl = (href: string) => /^(https?:)?\/\//i.test(href);
