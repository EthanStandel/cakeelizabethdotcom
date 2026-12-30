// The one component every link goes through, so that addresses outside the site always open in a new tab
import { Component, ComponentProps } from "solid-js";
import { isExternalUrl } from "~/lib/utils/isExternalUrl";

export type LinkProps = ComponentProps<"a"> & { href: string };

const newTabProps = { target: "_blank", rel: "noopener noreferrer" };

export const Link: Component<LinkProps> = (props) => (
  <a {...(isExternalUrl(props.href) ? newTabProps : {})} {...props} />
);
