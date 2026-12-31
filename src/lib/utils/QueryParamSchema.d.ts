// Types one URL parameter: its key and the schema its value must match
import type { ZodType } from "zod";

export type QueryParamSchema<TKey extends string = string, TSchema extends ZodType = ZodType> = {
  readonly key: TKey;
  schema: TSchema;
};
