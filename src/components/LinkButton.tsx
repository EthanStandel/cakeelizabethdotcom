// Links that look like buttons, with the same styles exported for the real buttons that must match them
import { cx } from "cva";
import { Component, splitProps } from "solid-js";
import { Link, LinkProps } from "~/components/Link";

const textButtonBase =
  "uppercase inline-flex tracking-wide text-sm @max-dsk:text-base px-6 py-4 border hover:brightness-90 rounded-full @max-dsk:flex-[1_1_auto] text-center button-hover justify-center gap-2";

export const iconLinkButtonClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border hover:brightness-90 button-hover text-pr bg-primary text-primary-foreground border-primary";

export const primaryLinkButtonClass = cx(
  textButtonBase,
  "text-pr bg-primary text-primary-foreground border-primary",
);

export const secondaryLinkButtonClass = cx(
  textButtonBase,
  "text-primary-foreground dark:text-dark-primary-foreground bg-secondary hover:bg-primary hover:text-primary-foreground hover:border-primary border-current",
);

const variants = {
  primary: primaryLinkButtonClass,
  secondary: secondaryLinkButtonClass,
  icon: iconLinkButtonClass,
};

export const LinkButton: Component<
  { variant?: keyof typeof variants } & LinkProps
> = (props) => {
  const [local, linkProps] = splitProps(props, ["variant", "class"]);

  return (
    <Link
      {...linkProps}
      class={cx(variants[local.variant ?? "primary"], local.class)}
    />
  );
};
