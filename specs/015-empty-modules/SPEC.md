# 015 — Empty modules

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [001](../001-design-v2-modules/SPEC.md), [003](../003-universal-suffix-modules/SPEC.md), [004](../004-module-transitions/SPEC.md), [014](../014-empty-galleries/SPEC.md) |
| Snapshot | 2026-12-28, commit `f80a058` |

## Description

[014](../014-empty-galleries/SPEC.md) made an empty gallery render nothing. This spec makes that the way any module reports itself as empty ([GAC§13](../GLOBAL_ACCEPTANCE_CRITERIA.md)), extends it to the other modules that can run out of content, and removes the two traces an empty module still left on its page: a step in the entrance animation, and the wrong space at the page's end.

## 1. How a module reports itself

A module with nothing to show renders no element. There is no flag and no callback. A parent told by a callback would learn of it after it had rendered, which on the server is too late: the space would be in the page's markup and collapse in the browser.

What surrounds the module reads its absence from the markup, in CSS. The wrapper of [004§1](../004-module-transitions/SPEC.md#1-what-moves) carries `data-module-slot`, and a slot is empty when its module's `<section>` and the container inside it hold no element, which the `:has(> * > * > *)` selector tests. A slot with no module at all is empty by that test, and so is one whose grid has only empty cells, although the grid's own elements are there ([014§2](../014-empty-galleries/SPEC.md#2-the-space-around-it)).

## 2. Which modules can be empty

| Module | Empty when |
| --- | --- |
| Gallery | [014§1](../014-empty-galleries/SPEC.md#1-when-a-gallery-is-empty) |
| Flavor menu | No flavor category holds a flavor |
| Flavor combinations | There are no combinations |
| Horizontal list | There are no items |

The heading, footnote and buttons of such a module go with it, since they only introduce what is missing.

`FlavorMenuModule` reads its flavors before it draws anything, where it drew its heading first and the flavors when they arrived. The page therefore waits for them, as it does for the gallery's items.

## 3. Entrance and leaving

A module's delay counted every module before it ([004§3](../004-module-transitions/SPEC.md#3-arriving-on-a-page-load)). It now counts those that show something. `src/app.css` sets `--module-skipped` on a slot to the number of empty slots before it, and the delay subtracts it from the module's position.

CSS cannot count without a limit, so there is one rule for each number of empty slots, up to three. The rules name no module and do not change when one is added. After a fourth empty module on one page, the modules below it start one step late.

On leaving, a slot with no height takes no turn ([004§4.2](../004-module-transitions/SPEC.md#42-leaving)).

## 4. The end of the page

`<main>` held the space at the page's end, and dropped it when its last child was a ruled hero ([003§3](../003-universal-suffix-modules/SPEC.md#3-rendering)). An empty module after that hero became the last child and brought the space back. The last slot that is not empty now holds the space, unless it is a ruled hero, which still ends the page without it. Both live in the `module-stack` utility in `src/app.css`, which the page route puts on `<main>`.

A browser without `:has()` or `:nth-last-child(… of …)` keeps the earlier rules: an empty module counts as a step, and the space is decided by `<main>`'s last child.

## 5. Tests

The test of each module in [§2](#2-which-modules-can-be-empty) checks that it renders nothing when it is empty. `ModuleTransition.test.tsx` checks the delays and the space at the end of a page with empty modules among the others.
