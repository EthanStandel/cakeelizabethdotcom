// The logo that links home, shared by the header and the footer
import { Component } from "solid-js";
import { Content } from "~/components/Content";
import { Link } from "~/components/Link";
import { HOME_PAGE_PATH } from "~/models/Page.shape";
import { useSiteWide } from "~/primitives/SiteWideContext";

export const Logo: Component<{ onClick?: () => void }> = (props) => {
  const [constants] = useSiteWide("constants");

  return (
    <Content content={constants()} property="logo" type="string">
      {(logo, cmsProp) => (
        <Link
          href={HOME_PAGE_PATH}
          class="shrink-0"
          onClick={() => props.onClick?.()}
        >
          <img
            src={logo()}
            alt={constants()?.siteName ?? "Cake Elizabeth"}
            class="h-12 w-auto"
            {...cmsProp()}
          />
        </Link>
      )}
    </Content>
  );
};
