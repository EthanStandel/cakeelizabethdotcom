import { expect, onTestFinished, test, vi } from "vitest";
import { render, testScreenshot } from "~/test/utils";
import { FlavorCategoriesShape } from "~/models/FlavorCategories.shape";
import type { FlavorMenuModuleType } from "~/models/modules/FlavorMenuModule.shape";
import { FlavorMenuModule } from "./FlavorMenuModule";

let emptiedCategories: unknown[] | undefined;

vi.mock(import("~/lib/content"), async (importOriginal) => {
  const content = await importOriginal();
  return {
    ...content,
    getCollectionItem: async (collection, slug) =>
      emptiedCategories && collection.name === FlavorCategoriesShape.name
        ? ({ _slug: slug, categories: emptiedCategories } as never)
        : content.getCollectionItem(collection, slug),
  };
});

testScreenshot("columns", () => (
  <FlavorMenuModule shape={{ layout: "columns" } as FlavorMenuModuleType} />
));

testScreenshot("stacked", () => (
  <FlavorMenuModule
    shape={
      {
        heading: "Flavor menu",
        footnote:
          "All cakes are fully customizable! Mix and match any combination!",
      } as FlavorMenuModuleType
    }
  />
));

test.each([
  ["no categories", []],
  ["only categories without flavors", [{ name: "Fillings", flavors: [] }]],
])("%s render nothing", async (_, categories) => {
  emptiedCategories = categories;
  onTestFinished(() => {
    emptiedCategories = undefined;
  });
  const rendered = await render(() => (
    <FlavorMenuModule
      shape={
        {
          heading: "Flavor menu",
          footnote: "Mix and match!",
        } as FlavorMenuModuleType
      }
    />
  ));
  expect(rendered.element().childElementCount).toBe(0);
});
