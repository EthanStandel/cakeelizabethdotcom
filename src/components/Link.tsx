// The one component every link goes through, so that addresses outside the site always open in a new tab
import { Component, ComponentProps } from "solid-js";
import { isExternalUrl } from "~/lib/utils/isExternalUrl";

export type LinkProps = ComponentProps<"a"> & { href: string };

const newTabProps = { target: "_blank", rel: "noopener noreferrer" };

// A plain anchor and not the router's `A`. The router follows any anchor, and
// reads `noScroll` and `replace` from it, while `A` takes a `tel:` or `mailto:`
// address for a path of this site and sets an `aria-current` that ignores
// letter case.
export const Link: Component<LinkProps> = (props) => (
  <a {...(isExternalUrl(props.href) ? newTabProps : {})} {...props} />
);
