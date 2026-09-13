import { z } from "zod";

export const resourceFilterSchema = z.object({
  category: z.string().optional(),
  content_type: z.enum(["ARTICLE", "VIDEO", "HELPLINE", "EXERCISE", "MEDITATION"]).optional(),
  search: z.string().optional(),
});

export type ResourceFilterSchemaType = z.infer<typeof resourceFilterSchema>;
