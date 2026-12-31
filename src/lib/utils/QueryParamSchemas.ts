// Lists every URL parameter that holds page state, such as the open modal and the gallery's filter
import z from "zod";
import { defineQueryParams } from "./createQueryParamRouting";

const galleryModalSchema = z.object({
  type: z.literal("gallery"),
  payload: z.object({ imageUrl: z.string() }),
});

export const createQueryParamRouting = defineQueryParams({
  modal: {
    key: "modal",
    schema: z.discriminatedUnion("type", [galleryModalSchema]),
  },
  galleryFilterTag: {
    key: "galleryFilterTag",
    schema: z.string(),
  },
  galleryShownCount: {
    key: "galleryShownCount",
    schema: z.number().int().positive(),
  },
});
