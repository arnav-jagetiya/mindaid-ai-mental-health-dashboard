import React, { useCallback, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { FormLabel } from "@/components/forms/FormLabel";
import { FormMessage } from "@/components/forms/FormMessage";
import { MoodSelector } from "@/features/journal/components/MoodSelector";
import { TagInput } from "@/features/journal/components/TagInput";
import {
  journalCreateSchema,
  JournalCreateSchemaType,
} from "@/features/journal/schemas/journalSchema";
import { JournalEntry, TagRead } from "@/features/journal/types/journal";

interface JournalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: JournalCreateSchemaType) => void;
  isSubmitting?: boolean;
  /** When provided, form enters edit mode pre-filled with entry data. */
  editEntry?: JournalEntry | null;
  tagSuggestions?: string[];
}

export const JournalFormModal: React.FC<JournalFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  editEntry = null,
  tagSuggestions = [],
}) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstFocusRef = useRef<HTMLInputElement>(null);

  const isEditMode = Boolean(editEntry);

  const getTagNames = (tags: (string | TagRead)[]): string[] =>
    tags.map((t) => (typeof t === "string" ? t : t.name));

  const defaultValues: JournalCreateSchemaType = editEntry
    ? {
        title: editEntry.title || undefined,
        content: editEntry.content,
        mood_score: editEntry.mood_score ?? undefined,
        entry_date: editEntry.entry_date,
        tags: getTagNames(editEntry.tags),
      }
    : {
        title: undefined,
        content: "",
        mood_score: undefined,
        entry_date: undefined,
        tags: [],
      };

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<JournalCreateSchemaType>({
    resolver: zodResolver(journalCreateSchema),
    defaultValues,
  });

  // Reset form when modal opens/closes or editEntry changes
  useEffect(() => {
    if (isOpen) {
      reset(
        editEntry
          ? {
              title: editEntry.title || undefined,
              content: editEntry.content,
              mood_score: editEntry.mood_score ?? undefined,
              entry_date: editEntry.entry_date,
              tags: getTagNames(editEntry.tags),
            }
          : {
              title: undefined,
              content: "",
              mood_score: undefined,
              entry_date: undefined,
              tags: [],
            }
      );
      // Focus first input after animation
      setTimeout(() => firstFocusRef.current?.focus(), 100);
    }
  }, [isOpen, editEntry, reset]);

  // Handle ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  // Ctrl+Enter to submit
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  const handleClose = useCallback(() => {
    if (isDirty && !isSubmitting) {
      const confirmed = window.confirm(
        "You have unsaved changes that will be lost. Discard your reflection?"
      );
      if (!confirmed) return;
    }
    onClose();
  }, [isDirty, isSubmitting, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditMode ? "Edit journal reflection" : "New journal reflection"}
    >
      <div className="w-full h-[95vh] sm:h-auto sm:max-h-[90vh] sm:max-w-lg bg-white dark:bg-[#131B2E] rounded-t-2xl sm:rounded-2xl shadow-2xl border-t sm:border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-text-primary">
            {isEditMode ? "Edit Reflection" : "New Reflection"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-subtle transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {/* Title (optional) */}
          <div>
            <FormLabel htmlFor="journal-title">Title</FormLabel>
            <Input
              id="journal-title"
              {...register("title")}
              ref={(e) => {
                register("title").ref(e);
                (firstFocusRef as React.MutableRefObject<HTMLInputElement | null>).current = e;
              }}
              placeholder="Give your reflection a title (optional)"
              error={Boolean(errors.title)}
              disabled={isSubmitting}
            />
            <FormMessage error={errors.title?.message} />
          </div>

          {/* Content (required) */}
          <div>
            <FormLabel htmlFor="journal-content" required>
              Reflection
            </FormLabel>
            <Textarea
              id="journal-content"
              {...register("content")}
              placeholder="What's on your mind today?"
              rows={6}
              error={Boolean(errors.content)}
              disabled={isSubmitting}
            />
            <FormMessage error={errors.content?.message} />
          </div>

          {/* Mood Score */}
          <div>
            <FormLabel>How are you feeling?</FormLabel>
            <Controller
              name="mood_score"
              control={control}
              render={({ field }) => (
                <MoodSelector
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                />
              )}
            />
          </div>

          {/* Tags */}
          <div>
            <FormLabel>Tags</FormLabel>
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  suggestions={tagSuggestions}
                  disabled={isSubmitting}
                />
              )}
            />
            <FormMessage error={errors.tags?.message} />
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            onClick={handleSubmit(onSubmit)}
            className="bg-accent hover:bg-accent-hover text-white shadow-soft"
          >
            {isEditMode ? "Save Changes" : "Save Reflection"}
          </Button>
        </div>
      </div>
    </div>
  );
};

