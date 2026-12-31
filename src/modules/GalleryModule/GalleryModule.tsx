// The photo gallery: its tag filters, its uneven columns and the links that open each photo
import { Component, createMemo, For, Show, Suspense } from "solid-js";
import { cx } from "cva";
import { createQueryParamRouting } from "~/lib/utils/QueryParamSchemas";
import { GalleryModuleType } from "~/models/modules/GalleryModule.shape";
import { GalleryItemsShape } from "~/models/GalleryItems.shape";
import { TagsShape } from "~/models/Tags.shape";
import { getCollectionItem } from "~/lib/content";
import { createContentFetch } from "~/primitives/createContentFetch";
import { seededRandom } from "~/lib/utils/seededRandom";
import { compareDatesDescending } from "~/lib/utils/compareDatesDescending";
import { Content } from "~/components/Content";
import { ContentFor } from "~/components/ContentFor";
import { Link } from "~/components/Link";
import {
  CmsPathContextProvider,
  CmsSourceContextProvider,
} from "~/lib/cms/CmsPathContext";
import {
  BATCH_SIZE,
  COLUMN_INDICES,
  createGalleryFilterAnimation,
  DESKTOP_COLS,
  getItemsWithTag,
} from "./createGalleryFilterAnimation";
import { GalleryShowMoreButton } from "./GalleryShowMoreButton";
import { isModalTransitioning } from "~/components/modals/utils/createGalleryModalTransition";
import { createBreakpoint } from "~/lib/utils/createBreakpoint";
import "./GalleryModule.css";

const MOBILE_COLS = 2;

const MAX_RANDOM_HEIGHT = 0.5;
const seededAspectRatio = (imageUrl: string): string => {
  const heightToWidth =
    MAX_RANDOM_HEIGHT + seededRandom(imageUrl) * (1 - MAX_RANDOM_HEIGHT);
  return `1 / ${heightToWidth}`;
};

export const GalleryModule: Component<{ shape: GalleryModuleType }> = (
  props,
) => {
  const galleryData = createContentFetch(GalleryItemsShape.name, () =>
    getCollectionItem(GalleryItemsShape, "main"),
  );

  const galleryTagsData = createContentFetch(TagsShape.name, () =>
    getCollectionItem(TagsShape, "main"),
  );

  const { galleryFilterTag, getGalleryFilterTagHref } =
    createQueryParamRouting.galleryFilterTag.href();
  const { galleryShownCount, getGalleryShownCountHref } =
    createQueryParamRouting.galleryShownCount.href();
  const { getModalHref } = createQueryParamRouting.modal.href();

  const presetTag = () => props.shape?.tag ?? null;
  const activeTag = () => presetTag() ?? galleryFilterTag();
  const shownCount = createMemo(() =>
    Math.max(BATCH_SIZE, galleryShownCount() ?? BATCH_SIZE),
  );
  // Clears the count, so that each filter starts from its first batch.
  const getFilterHref = (tag: string | null) =>
    getGalleryFilterTagHref(tag, getGalleryShownCountHref(null));
  // The modal reads the filter from the URL to know which photos to step
  // through, so a gallery with a preset tag passes that tag along.
  const getItemHref = (imageUrl: string) => {
    const modalHref = getModalHref({ type: "gallery", payload: { imageUrl } });
    const tag = presetTag();
    return tag ? getGalleryFilterTagHref(tag, modalHref) : modalHref;
  };

  const allItems = createMemo(() => galleryData()?.items ?? []);
  // Counts by the preset tag alone. A visitor's filter that matches nothing
  // must not hide the gallery, because the filters that lead back out would go
  // with it.
  const hasItems = createMemo(
    () => getItemsWithTag(presetTag(), allItems()).length > 0,
  );
  const hasMoreItems = createMemo(
    () => getItemsWithTag(activeTag(), allItems()).length > shownCount(),
  );
  const allTags = createMemo(() => galleryTagsData()?.tags ?? []);
  // Each photo keeps its place in the file, because click-to-edit paths refer
  // to that and not to the order shown.
  const dateSortedItems = createMemo(() =>
    allItems()
      .map((item, originalIndex) => ({ ...item, originalIndex }))
      .toSorted((a, b) => compareDatesDescending(a.date, b.date)),
  );

  const isMobile = createBreakpoint.IsMobileView();
  const activeColumns = () => (isMobile() ? MOBILE_COLS : DESKTOP_COLS);

  const { displayBuckets, leavingIndices, enteringIndices, containerRef } =
    createGalleryFilterAnimation(
      activeTag,
      dateSortedItems,
      activeColumns,
      shownCount,
    );

  return (
    <Show when={hasItems()}>
      <section class="mt-module-dsk-gap @max-dsk:mt-module-mbl-gap page-container">
        <div class="content-container">
          <Content content={props.shape} property="heading" type="string">
            {(heading, cmsProp) => <h2 {...cmsProp()}>{heading()}</h2>}
          </Content>

          <Suspense>
            <Show when={allTags().length > 0 && !presetTag()}>
              <div class="flex flex-wrap gap-2 my-6">
                <Link
                  href={getFilterHref(null)}
                  noScroll
                  aria-selected={galleryFilterTag() === null}
                  class="rounded-full px-4 py-1 text-sm @max-dsk:text-base border cursor-pointer border-border text-secondary-foreground hover:border-primary aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:border-primary button-hover"
                >
                  All
                </Link>
                <ContentFor
                  each={galleryTagsData()}
                  field="tags"
                  source={{ collection: TagsShape.name, slug: "main" }}
                >
                  {(tag, _index, cmsProp) => (
                    <Link
                      href={getFilterHref(tag)}
                      noScroll
                      aria-selected={galleryFilterTag() === tag}
                      {...cmsProp()}
                      class="rounded-full px-4 py-1 text-sm @max-dsk:text-base border cursor-pointer border-border text-secondary-foreground hover:border-primary aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:border-primary button-hover"
                    >
                      {tag}
                    </Link>
                  )}
                </ContentFor>
              </div>
            </Show>

            <ul
              ref={containerRef}
              style={{
                "--mobile-cols": MOBILE_COLS,
                "--desktop-cols": DESKTOP_COLS,
              }}
              class="block-padding grid gap-4 items-start grid-cols-[repeat(var(--desktop-cols),minmax(0,1fr))] @max-dsk:grid-cols-[repeat(var(--mobile-cols),minmax(0,1fr))]"
            >
              <For each={COLUMN_INDICES}>
                {(colIndex) => {
                  const colIndices = () => displayBuckets()[colIndex] ?? [];
                  return (
                    <li
                      class={
                        colIndex >= MOBILE_COLS
                          ? "flex flex-col @max-dsk:hidden"
                          : "flex flex-col"
                      }
                    >
                      <For each={colIndices()}>
                        {(originalIndex) => {
                          const item = () => allItems()[originalIndex];
                          const isLeaving = () =>
                            leavingIndices().has(originalIndex);
                          const isEntering = () =>
                            enteringIndices().has(originalIndex);
                          return (
                            <div
                              class={cx(
                                "grid overflow-hidden rounded-2xl last:mb-0",
                                !isEntering() &&
                                  "transition-[grid-template-rows,margin-bottom]",
                                isLeaving() || isEntering()
                                  ? "grid-rows-[0fr] mb-0"
                                  : "grid-rows-[1fr] mb-4",
                              )}
                            >
                              <CmsSourceContextProvider
                                collection={GalleryItemsShape.name}
                                slug="main"
                              >
                                <CmsPathContextProvider
                                  value={`items.${originalIndex}`}
                                >
                                  <Link
                                    href={getItemHref(item().image ?? "")}
                                    noScroll
                                    class="block button-hover rounded-2xl overflow-hidden min-h-0"
                                    style={{
                                      "aspect-ratio": seededAspectRatio(
                                        item().image ?? "",
                                      ),
                                      // An entering photo grows by its own
                                      // height, and one with a name would be
                                      // drawn as a finished snapshot instead.
                                      "view-transition-name":
                                        isEntering() || isModalTransitioning()
                                          ? "none"
                                          : `gallery-item-${originalIndex}`,
                                    }}
                                  >
                                    <Content
                                      content={item()}
                                      property="image"
                                      type="string"
                                    >
                                      {(_, cmsProp) => (
                                        <img
                                          src={item().image ?? ""}
                                          alt={item().title ?? ""}
                                          class="w-full h-full object-cover"
                                          {...cmsProp()}
                                        />
                                      )}
                                    </Content>
                                  </Link>
                                </CmsPathContextProvider>
                              </CmsSourceContextProvider>
                            </div>
                          );
                        }}
                      </For>
                    </li>
                  );
                }}
              </For>
            </ul>

            <Show when={hasMoreItems()}>
              <GalleryShowMoreButton
                href={getGalleryShownCountHref(shownCount() + BATCH_SIZE)}
              />
            </Show>
          </Suspense>
        </div>
      </section>
    </Show>
  );
};
