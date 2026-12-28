# 014 — Empty galleries

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [001](../001-design-v2-modules/SPEC.md), [004](../004-module-transitions/SPEC.md), [012](../012-module-screenshot-tests/SPEC.md) |
| Snapshot | 2026-12-22, commit `f80a058` |

## Description

A gallery with a preset tag that no item carries drew its heading over an empty space. A gallery with nothing to show now renders nothing, and the page is laid out as if the module were not there.

## 1. When a gallery is empty

| Gallery | Empty when |
| --- | --- |
| With a preset tag | No gallery item carries the tag |
| Without a preset tag | There are no gallery items at all |

The visitor's own filter ([000§14.3](../000-initial/SPEC.md#143-filtering)) does not count. A gallery filtered to a tag with no items stays, because hiding it would take away the chips that lead back out of the filter.

`getItemsWithTag` in `createGalleryFilterAnimation.ts` decides which items a tag matches, both for this check and for filling the columns, so the two cannot disagree.

The check follows the content. A gallery appears once an item with its tag exists, in the admin preview as well. Until then an empty gallery cannot be clicked in the preview, and its fields are reached from the editor.

## 2. The space around it

`GalleryModule` leaves out its whole `<section>`. The gap above a module is that section's own margin, and the wrapper of [004§1](../004-module-transitions/SPEC.md#1-what-moves) has no size of its own, so nothing is left between the modules on either side. The wrapper still counts as a step of the arrival.

A grid can hold a gallery, and its columns and gap belong to `GridModule`:

- With one cell empty, the other spans every column. The divider and the inner paddings already depend on a cell having a neighbor, so they go too.
- With both cells empty, the grid is hidden with its gap.

## 3. Tests

`GalleryModule.test.tsx` and `GridModule.test.tsx` check these cases by what is rendered and how large it is, and not by screenshot, since the expected result is that there is nothing to capture.
