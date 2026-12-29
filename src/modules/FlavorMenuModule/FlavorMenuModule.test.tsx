import { expect, test } from "vitest";
import { overrideSampleContent } from "~/test/sampleContent";
import { render, testScreenshot } from "~/test/utils";
import { FlavorCategoriesShape } from "~/models/FlavorCategories.shape";
import type { FlavorMenuModuleType } from "~/models/modules/FlavorMenuModule.shape";
import { FlavorMenuModule } from "./FlavorMenuModule";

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
  overrideSampleContent(FlavorCategoriesShape, { categories });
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
