// Decides which photos sit in which column and animates the change when the filter or the count does
import {
  Accessor,
  createEffect,
  createSignal,
  on,
  onCleanup,
  untrack,
} from "solid-js";
import { withViewTransition } from "~/components/modals/utils/createGalleryModalTransition";
import {
  GALLERY_DURATION_MS,
  galleryTransition,
} from "~/lib/utils/galleryAnimations";

const BATCH_ROWS = 3;
export const DESKTOP_COLS = 4;
export const BATCH_SIZE = DESKTOP_COLS * BATCH_ROWS;

// Always every desktop column, with the extra ones hidden on mobile, so that a
// change of width never recreates them.
export const COLUMN_INDICES = Array.from({ length: DESKTOP_COLS }, (_, i) => i);

export type IndexedGalleryItem<T> = T & { originalIndex: number };

export const getItemsWithTag = <T extends { tags?: string[] }>(
  tag: string | null,
  items: ReadonlyArray<T>,
): ReadonlyArray<T> =>
  tag ? items.filter((item) => (item.tags ?? []).includes(tag)) : items;

// Distributes matching items round-robin across the columns visible at the
// current breakpoint, so no item is assigned to a hidden column. `orderedItems`
// is expected to already be in display order (e.g. sorted by date), with each
// entry carrying the original-array index so the returned indices still
// reference the correct items/CMS paths.
const buildColumnBuckets = <T extends { tags?: string[] }>(
  tag: string | null,
  orderedItems: ReadonlyArray<IndexedGalleryItem<T>>,
  activeColumns: number,
  shownCount: number,
): number[][] => {
  const matching = getItemsWithTag(tag, orderedItems).slice(0, shownCount);
  const columns: number[][] = Array.from({ length: DESKTOP_COLS }, () => []);
  matching.forEach((item, i) =>
    columns[i % activeColumns].push(item.originalIndex),
  );
  return columns;
};

// Derived from the columns instead of by unfreezing the list, because a page
// scrolled to its end would lose scroll position the moment the list shrank.
const measureUnfrozenHeight = (list: HTMLUListElement): number => {
  const { paddingTop, paddingBottom } = getComputedStyle(list);
  const columnHeights = Array.from(
    list.children,
    (column) => column.getBoundingClientRect().height,
  );
  return (
    Math.max(...columnHeights) +
    parseFloat(paddingTop) +
    parseFloat(paddingBottom)
  );
};

export const createGalleryFilterAnimation = <T extends { tags?: string[] }>(
  galleryFilterTag: Accessor<string | null>,
  orderedItems: Accessor<ReadonlyArray<IndexedGalleryItem<T>>>,
  activeColumns: Accessor<number>,
  shownCount: Accessor<number>,
): {
  displayBuckets: Accessor<number[][]>;
  leavingIndices: Accessor<ReadonlySet<number>>;
  enteringIndices: Accessor<ReadonlySet<number>>;
  containerRef: (el: HTMLUListElement) => void;
} => {
  const [displayBuckets, setDisplayBuckets] = createSignal<number[][]>(
    Array.from({ length: DESKTOP_COLS }, () => []),
  );
  const [leavingIndices, setLeavingIndices] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const [enteringIndices, setEnteringIndices] = createSignal<
    ReadonlySet<number>
  >(new Set());

  let listRef: HTMLUListElement | undefined;
  let releaseTimer: ReturnType<typeof setTimeout> | null = null;

  const clearReleaseTimer = () => {
    if (releaseTimer) {
      clearTimeout(releaseTimer);
      releaseTimer = null;
    }
  };

  const release = () => {
    clearReleaseTimer();
    if (!listRef) return;
    listRef.style.minHeight = "";
    listRef.style.transition = "";
  };

  // The list is held at its height while photos leave and arrive, so that the
  // page below it does not jump up and back.
  const freeze = () => {
    if (!listRef) return;
    clearReleaseTimer();
    listRef.style.transition = "";
    listRef.style.minHeight = `${listRef.offsetHeight}px`;
  };

  // Must run while entering items are still fully expanded, so that the height
  // it measures is the one the list settles at.
  const resizeToSettledHeight = () => {
    if (!listRef) return;
    const settledHeight = measureUnfrozenHeight(listRef);
    listRef.style.transition = galleryTransition("min-height");
    listRef.style.minHeight = `${settledHeight}px`;
    releaseTimer = setTimeout(release, GALLERY_DURATION_MS + 50);
  };

  let initialized = false;
  createEffect(() => {
    if (initialized) return;
    const items = orderedItems();
    if (!items.length) return;
    initialized = true;
    setDisplayBuckets(
      buildColumnBuckets(
        untrack(galleryFilterTag),
        items,
        untrack(activeColumns),
        untrack(shownCount),
      ),
    );
  });

  createEffect(
    on(
      activeColumns,
      (columns) => {
        const items = orderedItems();
        if (!items.length || !initialized) return;
        release();
        setEnteringIndices(new Set<number>());
        setLeavingIndices(new Set<number>());
        setDisplayBuckets(
          buildColumnBuckets(
            untrack(galleryFilterTag),
            items,
            columns,
            untrack(shownCount),
          ),
        );
      },
      { defer: true },
    ),
  );

  createEffect(
    on(
      [galleryFilterTag, shownCount],
      ([newTag, newShownCount]) => {
        const items = orderedItems();
        if (!items.length) return;

        const newBuckets = buildColumnBuckets(
          newTag,
          items,
          untrack(activeColumns),
          newShownCount,
        );
        const newActiveSet = new Set(newBuckets.flat());

        const currentActive = displayBuckets()
          .flat()
          .filter((i) => !leavingIndices().has(i));
        const currentActiveSet = new Set(currentActive);

        const toLeave = currentActive.filter((i) => !newActiveSet.has(i));
        const entering = newBuckets
          .flat()
          .filter((i) => !currentActiveSet.has(i));

        freeze();

        const commit = () => {
          withViewTransition(() => {
            // In this order, because photos no longer marked as leaving would
            // expand again before they are gone.
            setDisplayBuckets(newBuckets);
            setLeavingIndices(new Set<number>());
            resizeToSettledHeight();
            setEnteringIndices(new Set<number>(entering));
          }, ["gallery-filter"]);

          // Two frames, so that the entering photos are painted at no height
          // before they start to grow.
          requestAnimationFrame(() =>
            requestAnimationFrame(() => setEnteringIndices(new Set<number>())),
          );
        };

        if (toLeave.length > 0) {
          setLeavingIndices((prev) => new Set<number>([...prev, ...toLeave]));
          const commitTimer = setTimeout(commit, GALLERY_DURATION_MS + 10);
          onCleanup(() => clearTimeout(commitTimer));
        } else {
          commit();
        }
      },
      { defer: true },
    ),
  );

  onCleanup(clearReleaseTimer);

  return {
    displayBuckets,
    leavingIndices,
    enteringIndices,
    containerRef: (el) => {
      listRef = el;
    },
  };
};
