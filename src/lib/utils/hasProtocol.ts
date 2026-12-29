// Tells an address with its own protocol (https:, tel:, mailto:) from a path of this site, so that only the first is treated as leaving it
export const hasProtocol = (href: string) => /^[a-z][a-z\d+.-]*:/i.test(href);
