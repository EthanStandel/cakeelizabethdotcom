// The admin's entry point: starts Decap and gives every collection the live site preview
import CMS from "decap-cms-app";
import { collectionRegistry } from "../src/models";
import { buildIframePreviewComponent } from "./IframePreview";
import "./browser-patches";
import "./admin.css";
import "./navigateToField";

// Set here and not in config.yml, because one build is served from several domains
// and Decap compares this address with the login window's.
// Without it, logins go through Netlify's proxy, which does not know this site.
CMS.init({
  config: { backend: { base_url: window.location.origin } },
} as Parameters<typeof CMS.init>[0]);
collectionRegistry.forEach((collection) => {
  CMS.registerPreviewTemplate(
    collection.name,
    buildIframePreviewComponent({
      collection: collection.name,
      previewPath: collection.previewPath,
    }),
  );
});
