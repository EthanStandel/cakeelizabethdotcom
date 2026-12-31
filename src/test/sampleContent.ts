// Stands in for the site's CMS content in tests, so that an edit in the CMS never changes a screenshot
import { onTestFinished } from "vitest";
import type { CmsFieldsMap, CollectionDefinition } from "~/lib/cms/types";
import { ConstantsShape, NavigationShape, SeoShape } from "~/models";
import { FlavorCategoriesShape } from "~/models/FlavorCategories.shape";
import { GalleryItemsShape } from "~/models/GalleryItems.shape";
import { TagsShape } from "~/models/Tags.shape";

const SAMPLE_IMAGE = "/test/test.png";
const SAMPLE_SLUG = "main";
const SAMPLE_TAGS = ["Birthday", "Wedding", "Cupcakes"];

const sampleLink = (label: string, url: string) => ({
  type: "link",
  variant: "primary",
  label,
  url,
});

const sampleCategory = (name: string, flavors: string[]) => ({
  name,
  flavors: flavors.map((flavor) => ({ name: flavor })),
});

// Each address differs, because the gallery tells its photos apart by it and
// derives their heights from it.
export const sampleGalleryItems = (length: number) =>
  Array.from({ length }, (_, index) => ({
    image: `${SAMPLE_IMAGE}?item=${index}`,
    title: `Cake ${index + 1}`,
    description: "A test cake.",
    date: `2024-01-${String(index + 1).padStart(2, "0")}`,
    tags: [SAMPLE_TAGS[index % SAMPLE_TAGS.length]],
  }));

const collectionNamesByFolder = new Map<string, string>();
const sampleContent = new Map<string, object>();

const addSample = <Fields extends CmsFieldsMap>(
  { name, collectionConfig }: CollectionDefinition<Fields>,
  content: object,
) => {
  collectionNamesByFolder.set(
    collectionConfig.folder.replace(/^public/, ""),
    name,
  );
  sampleContent.set(name, content);
};

addSample(ConstantsShape, {
  name: "Constants",
  siteName: "Sample Bakery",
  logo: SAMPLE_IMAGE,
  phone: "207 555-0123",
  email: "hello@example.com",
  copyright: "© 2024 Sample Bakery",
  galleryClose: "Close",
  galleryPrevious: "Previous image",
  galleryNext: "Next image",
  galleryShowMore: "Show more",
  inquireLabel: "Inquire",
});

addSample(NavigationShape, {
  name: "Navigation",
  links: [
    sampleLink("Weddings", "/weddings"),
    sampleLink("Gallery", "/gallery"),
    sampleLink("Flavors", "/flavors"),
    sampleLink("About", "/about"),
    sampleLink("Contact", "/contact"),
    sampleLink("Elsewhere", "https://example.com/"),
  ],
  menuOpen: "Open navigation",
  menuClose: "Close navigation",
});

addSample(SeoShape, { name: "SEO", titleTemplate: "{title} | Sample Bakery" });

addSample(FlavorCategoriesShape, {
  name: "Flavor Categories",
  categories: [
    sampleCategory("Cake flavors", [
      "Vanilla",
      "Chocolate",
      "Lemon",
      "Red Velvet",
      "Almond",
      "Strawberry",
      "Coconut",
      "Carrot (specialty flavor)",
      "Pumpkin (specialty flavor)",
    ]),
    sampleCategory("Fillings", [
      "Pastry Cream",
      "Raspberry",
      "Lemon Curd",
      "Chocolate Ganache",
    ]),
    sampleCategory("Buttercream", [
      "Vanilla Bean",
      "Cream Cheese",
      "Salted Caramel",
      "Mocha",
      "White Chocolate",
      "Mixed Berry",
    ]),
  ],
});

addSample(GalleryItemsShape, {
  name: "Gallery Items",
  items: sampleGalleryItems(8),
});

addSample(TagsShape, { name: "Tags", tags: SAMPLE_TAGS });

export const overrideSampleContent = <Fields extends CmsFieldsMap>(
  { name }: CollectionDefinition<Fields>,
  content: object,
) => {
  const original = sampleContent.get(name)!;
  sampleContent.set(name, { ...original, ...content });
  onTestFinished(() => {
    sampleContent.set(name, original);
  });
};

const sampleManifest = () => ({
  collections: [...collectionNamesByFolder].map(([folder, name]) => ({
    name,
    folder,
    slugs: [SAMPLE_SLUG],
  })),
});

// Parses in a microtask rather than by reading the body as a stream, because
// `settle` counts requests and would not see a parse still under way.
const jsonResponse = (content: object) =>
  Object.assign(Response.json(content), {
    json: async () => structuredClone(content),
  });

// Answers 404 for content that has no sample, so that a test can never read the
// site's own content by accident.
export const respondWithSampleContent = (
  request: RequestInfo | URL,
): Response | undefined => {
  const address = request instanceof Request ? request.url : request;
  const { pathname } = new URL(address, location.origin);
  if (pathname === "/cms-manifest.json") return jsonResponse(sampleManifest());
  if (!pathname.startsWith("/content/")) return undefined;
  const folder = pathname.replace(`/${SAMPLE_SLUG}.json`, "");
  const content = sampleContent.get(collectionNamesByFolder.get(folder) ?? "");
  return content ? jsonResponse(content) : new Response(null, { status: 404 });
};
