import { z } from "zod";

const MAX_TAGS_PER_ENTRY = 5;
const MAX_TAG_LENGTH = 30;
const MAX_TITLE_LENGTH = 150;

const tagArraySchema = z
  .array(z.string().max(MAX_TAG_LENGTH, `Tag must be ${MAX_TAG_LENGTH} characters or fewer`))
  .max(MAX_TAGS_PER_ENTRY, `Maximum ${MAX_TAGS_PER_ENTRY} tags allowed`)
  .default([]);

/**
 * Schema for creating a new journal entry.
 * Title is optional (backend allows null).
 * Content is required.
 */
export const journalCreateSchema = z.object({
  title: z
    .string()
    .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer`)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  content: z.string().min(1, "Write something before saving your reflection."),
  mood_score: z.number().int().min(1).max(5).optional().nullable(),
  entry_date: z.string().optional(),
  tags: tagArraySchema,
});

/**
 * Schema for updating an existing journal entry.
 * All fields optional.
 */
export const journalUpdateSchema = z.object({
  title: z
    .string()
    .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer`)
    .optional()
    .transform((v) => (v?.trim() ? v.trim() : undefined)),
  content: z.string().min(1, "Content cannot be empty.").optional(),
  mood_score: z.number().int().min(1).max(5).optional().nullable(),
  entry_date: z.string().optional(),
  tags: tagArraySchema.optional(),
});

export type JournalCreateSchemaType = z.infer<typeof journalCreateSchema>;
export type JournalUpdateSchemaType = z.infer<typeof journalUpdateSchema>;

// Keep backward compatibility alias
export const journalEntrySchema = journalCreateSchema;
export type JournalEntrySchemaType = JournalCreateSchemaType;
