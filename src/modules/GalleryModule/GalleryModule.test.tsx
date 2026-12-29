import { expect, test } from "vitest";
import {
  overrideSampleContent,
  sampleGalleryItems,
} from "~/test/sampleContent";
import { render, testScreenshot } from "~/test/utils";
import type { GalleryModuleType } from "~/models/modules/GalleryModule.shape";
import { GalleryItemsShape } from "~/models/GalleryItems.shape";
import { GalleryModule } from "./GalleryModule";

testScreenshot("allTags", () => (
  <GalleryModule shape={{ heading: "Gallery" } as GalleryModuleType} />
));

testScreenshot("presetTag", () => (
  <GalleryModule
    shape={{ heading: "Wedding gallery", tag: "Wedding" } as GalleryModuleType}
  />
));

test("a preset tag with no items renders nothing", async () => {
  const rendered = await render(() => (
    <GalleryModule
      shape={
        { heading: "Holiday gallery", tag: "Holiday" } as GalleryModuleType
      }
    />
  ));
  expect(rendered.element().childElementCount).toBe(0);
});

test("show more adds a batch until every photo is shown", async () => {
  overrideSampleContent(GalleryItemsShape, { items: sampleGalleryItems(30) });
  const rendered = await render(() => (
    <GalleryModule shape={{ heading: "Gallery" } as GalleryModuleType} />
  ));
  const photoCount = () => rendered.element().querySelectorAll("img").length;
  const showMore = rendered.getByRole("link", { name: "Show more" });

  expect(photoCount()).toBe(12);
  await showMore.click();
  await expect.poll(photoCount).toBe(24);
  await showMore.click();
  await expect.poll(photoCount).toBe(30);
  await expect.element(showMore).not.toBeInTheDocument();

  await rendered.getByRole("link", { name: "Birthday" }).click();
  await expect.poll(photoCount).toBe(10);
  await rendered.getByRole("link", { name: "All" }).click();
  await expect.poll(photoCount).toBe(12);
});
