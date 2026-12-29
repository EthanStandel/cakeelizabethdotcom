# 016 — Gallery "Show more"

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [014](../014-empty-galleries/SPEC.md) |
| Snapshot | 2026-12-28, commit `46c630b` |

## Description

A gallery drew at most 12 photos and gave no sign that there were more ([000§14.2](../000-initial/SPEC.md#142-layout)). It still starts with 12, so that a page does not load every photo at once, and now ends in a button that adds 12 more at a time.

## 1. The button

The button is `GalleryShowMoreButton` in `src/modules/GalleryModule/`, a secondary `LinkButton` centered under the grid. It is drawn only while the active filter matches more photos than are shown, so a gallery of 12 or fewer looks as it did. It applies to a gallery with a preset tag as well.

Its label is `galleryShowMore` in the constants ([GAC§1](../GLOBAL_ACCEPTANCE_CRITERIA.md)), "Show more" by default.

## 2. How many are shown

The number of photos shown is the query parameter `galleryShownCount` ([GAC§7](../GLOBAL_ACCEPTANCE_CRITERIA.md)), so a visitor who opens a page from the gallery and comes back finds as many photos as they left. A missing value, or one below 12, counts as 12.

- **It replaces the history entry.** Back leaves the gallery, and does not take away one batch at a time.
- **Changing the filter clears it.** Each filter starts from its first 12.
- **Opening a photo keeps it.** The modal steps through every photo of the filter, shown or not, as it did before.

## 3. Animation

Added photos enter as they do on a filter change ([000§14.4](../000-initial/SPEC.md#144-filter-animation)): `createGalleryFilterAnimation` follows the count as well as the tag. Photos are dealt to the columns in order, so those already shown keep their places and the new ones grow in below them.

## Known gaps

- **Focus is lost with the last batch.** The button goes away once every photo is shown, and a visitor using a keyboard starts again from the top of the page.
