import { For, JSX } from "solid-js";
import { expect, test } from "vitest";
import { DSK_BREAKPOINT_PX } from "~/lib/utils/createBreakpoint";
import { render } from "~/test/utils";
import { ModuleTransition, ModuleTransitionProvider } from ".";

const Filled = () => (
  <section>
    <div>
      <p>Content</p>
    </div>
  </section>
);

const RuledHero = () => (
  <section class="m-10" data-rule-above>
    <div>
      <p>Content</p>
    </div>
  </section>
);

const Empty = () => null;

const EmptyGrid = () => (
  <section class="hidden">
    <div />
  </section>
);

const renderPage = async (modules: (() => JSX.Element)[]) => {
  const rendered = await render(() => (
    <ModuleTransitionProvider>
      <main class="module-stack">
        <For each={modules}>
          {(Module, index) => (
            <ModuleTransition index={index()}>
              <Module />
            </ModuleTransition>
          )}
        </For>
      </main>
    </ModuleTransitionProvider>
  ));
  return rendered.element().querySelector("main")!;
};

const delaysOfFilledModules = (main: Element) =>
  [...main.children]
    .filter((slot) => slot.querySelector("p"))
    .map((slot) => parseFloat(getComputedStyle(slot).transitionDelay));

const spaceBelowContent = (main: Element) =>
  main.getBoundingClientRect().bottom -
  [...main.querySelectorAll("section:has(p)")].at(-1)!.getBoundingClientRect()
    .bottom;

const moduleGap = () =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      window.innerWidth >= DSK_BREAKPOINT_PX
        ? "--spacing-module-dsk-gap"
        : "--spacing-module-mbl-gap",
    ),
  );

test.each([
  ["no empty modules", [Filled, Filled, Filled]],
  ["one empty module", [Filled, Empty, Filled, Filled]],
  ["an empty grid", [Filled, EmptyGrid, Filled, Filled]],
  ["three empty modules", [Empty, Filled, Empty, EmptyGrid, Filled, Filled]],
])("the entrance is even with %s", async (_, modules) => {
  const [first, second, third] = delaysOfFilledModules(
    await renderPage(modules),
  );
  expect(first).toBe(0);
  expect(second).toBeGreaterThan(0);
  expect(third).toBeCloseTo(second * 2);
});

test.each([
  ["nothing", []],
  ["empty modules", [Empty, EmptyGrid]],
])("a last module followed by %s ends in the gap", async (_, modules) => {
  const main = await renderPage([Filled, Filled, ...modules]);
  expect(spaceBelowContent(main)).toBe(moduleGap());
});

test.each([
  ["nothing", []],
  ["empty modules", [Empty, EmptyGrid]],
])("a ruled hero followed by %s ends the page", async (_, modules) => {
  const main = await renderPage([Filled, RuledHero, ...modules]);
  expect(spaceBelowContent(main)).toBe(0);
});
