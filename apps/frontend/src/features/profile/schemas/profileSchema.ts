import { z } from "zod";

export const profileUpdateSchema = z.object({
  first_name: z.string().min(1, "First name is required").max(100),
  last_name: z.string().max(100).nullable().optional(),
  bio: z.string().max(250, "Bio must be at most 250 characters").nullable().optional(),
  timezone: z.string().default("UTC"),
});

export type ProfileUpdateSchemaType = z.infer<typeof profileUpdateSchema>;
