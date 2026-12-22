# 013 — Optional gallery dates

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md) |
| Snapshot | 2026-12-22, commit `88b8837` |

## Description

Every gallery item needed a date, which made adding a photo depend on remembering when the cake was made. The date is now optional. Separately, the first save of the gallery from the CMS failed the build, because content validation rejected the way the CMS writes dates.

## 1. The date field

`date` in `src/models/GalleryItems.shape.ts` is declared with `required: false`. It stays a string in the schema and is parsed where it is used: nothing filters by date, so a structured date would have no use beyond the two below.

| Use | Without a date |
| --- | --- |
| Order of the grid and the modal ([000§14](../000-initial/SPEC.md#14-gallery-module)) | The item follows every dated item; undated items keep their order in the file |
| Date above the title in the modal ([000§15](../000-initial/SPEC.md#15-gallery-modal)) | Nothing is rendered in its place |

A date cleared in the editor is saved as an empty string, which behaves the same as a missing one.

## 2. Validating dates the CMS writes

Decap writes a date without quotes (`date: 2022-02-10`). `gray-matter` reads an unquoted date as a `Date`, which a string schema rejects, so any save of the gallery failed `validate:content` ([000§6.8](../000-initial/SPEC.md#68-validation)).

`scripts/validate-content.ts` now passes the front matter through JSON before checking it. The site only ever loads the JSON that `generate:cms` writes from the same front matter, so validation checks the values the site receives, where a date is already a string.
