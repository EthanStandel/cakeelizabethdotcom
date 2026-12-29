// Opens an address with its own protocol in a new tab, so that no link has to set that up for itself
import { Component, ComponentProps } from "solid-js";
import { hasProtocol } from "~/lib/utils/hasProtocol";

const newTabProps = { target: "_blank", rel: "noopener noreferrer" };

export const Link: Component<ComponentProps<"a"> & { href: string }> = (
  props,
) => <a {...(hasProtocol(props.href) ? newTabProps : {})} {...props} />;
