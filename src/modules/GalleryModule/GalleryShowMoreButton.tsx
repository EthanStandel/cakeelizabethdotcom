// Leads to the next batch of photos, kept apart from the gallery because its label comes from the constants
import { Component } from "solid-js";
import { Content } from "~/components/Content";
import { LinkButton } from "~/components/LinkButton";
import { CmsSourceContextProvider } from "~/lib/cms/CmsPathContext";
import { ConstantsShape } from "~/models";
import { useSiteWide } from "~/primitives/SiteWideContext";

// Replaces the history entry, so that Back leaves the gallery instead of taking
// away one batch at a time.
export const GalleryShowMoreButton: Component<{ href: string }> = (props) => {
  const [constants] = useSiteWide("constants");

  return (
    <CmsSourceContextProvider collection={ConstantsShape.name} slug="main">
      <Content content={constants()} property="galleryShowMore" type="string">
        {(label, cmsProp) => (
          <div class="block-padding flex justify-center">
            <LinkButton
              href={props.href}
              variant="secondary"
              noScroll
              replace
              {...cmsProp()}
            >
              {label()}
            </LinkButton>
          </div>
        )}
      </Content>
    </CmsSourceContextProvider>
  );
};
