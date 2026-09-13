import React, { useState, useMemo, useEffect } from "react";
import { BookOpen, Plus } from "lucide-react";
import { 
  useInfiniteJournals, 
  useJournalTags, 
  useCreateJournalMutation,
  useUpdateJournalMutation,
  useDeleteJournalMutation
} from "@/features/journal/hooks/useJournalData";
import { JournalCard } from "@/features/journal/components/JournalCard";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { JournalToolbar, ActiveFilters } from "@/features/journal/components/JournalToolbar";
import { JournalFormModal } from "@/features/journal/components/JournalFormModal";
import { JournalDetailDrawer } from "@/features/journal/components/JournalDetailDrawer";
import { DeleteConfirmDialog } from "@/features/journal/components/DeleteConfirmDialog";
import { JournalQueryParams, JournalEntry } from "@/features/journal/types/journal";
import { JournalCreateSchemaType } from "@/features/journal/schemas/journalSchema";

const JournalListPage: React.FC = () => {
  // Query state
  const [filters, setFilters] = useState<Omit<JournalQueryParams, "cursor" | "limit">>({});

  // Data fetching
  const { 
    data, 
    isLoading, 
    isFetchingNextPage, 
    hasNextPage, 
    fetchNextPage 
  } = useInfiniteJournals(filters);
  const { data: tags = [] } = useJournalTags();

  // Mutations
  const createMutation = useCreateJournalMutation();
  const updateMutation = useUpdateJournalMutation();
  const deleteMutation = useDeleteJournalMutation();

  // UI state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null);
  
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);

  // Keyboard shortcut for search is handled in the input, but we can do global here if needed.
  // We'll let the user click the search input or use Tab for now.

  const entries = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) || [];
  }, [data]);

  // Handlers for Toolbar
  const handleFilterClear = (key: keyof JournalQueryParams, value?: string) => {
    if (key === "tags" && value && filters.tags) {
      const newTags = filters.tags.filter((t) => t !== value);
      setFilters({ ...filters, tags: newTags.length > 0 ? newTags : undefined });
    } else {
      setFilters({ ...filters, [key]: undefined });
    }
  };

  const handleClearAllFilters = () => setFilters({});

  // Handlers for Form Modal (Create/Edit)
  const handleOpenCreate = () => {
    setEditEntry(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (entry: JournalEntry) => {
    setEditEntry(entry);
    setIsFormOpen(true);
    setIsDetailOpen(false); // Close drawer if open
  };

  const handleFormSubmit = async (formData: JournalCreateSchemaType) => {
    try {
      if (editEntry) {
        await updateMutation.mutateAsync({ id: editEntry.id, data: formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      setIsFormOpen(false);
      setEditEntry(null);
    } catch (error) {
      // Error is handled by mutation hook (toast)
    }
  };

  // Handlers for Detail Drawer
  const handleOpenDetail = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (entry) {
      setSelectedEntry(entry);
      setIsDetailOpen(true);
    }
  };

  // Handlers for Delete
  const handleOpenDelete = (entry: JournalEntry) => {
    setEntryToDelete(entry);
    setIsDetailOpen(false); // Close drawer if open
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    try {
      await deleteMutation.mutateAsync(entryToDelete.id);
      setEntryToDelete(null);
    } catch (error) {
      // Handled by hook
    }
  };

  // Compute states
  const isFiltering = Object.keys(filters).length > 0;
  const showEmptyState = entries.length === 0 && !isLoading;
  const tagNames = tags.map(t => t.name);

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            Journal
          </h1>
          <p className="text-base font-medium text-text-secondary mt-1">
            Capture your personal thoughts, feelings, and daily progress.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="shrink-0 rounded-full px-6 bg-text-primary text-page hover:bg-text-secondary hover:scale-105 shadow-xl transition-all">
          <Plus className="w-4 h-4 mr-2" />
          New Reflection
        </Button>
      </div>

      {/* Toolbar & Filters */}
      <div className="space-y-2">
        <JournalToolbar
          filters={filters}
          onChange={setFilters}
          availableTags={tags}
        />
        <ActiveFilters
          filters={filters}
          onClear={handleFilterClear}
          onClearAll={handleClearAllFilters}
        />
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-[180px]" />
            <Skeleton className="h-[180px]" />
            <Skeleton className="h-[180px]" />
          </div>
        </div>
      ) : showEmptyState ? (
        <div className="pt-8">
          {isFiltering ? (
            <EmptyState
              title="No reflections match these filters."
              description="Try adjusting your search terms or clearing some filters to see more results."
              actionLabel="Clear Filters"
              onAction={handleClearAllFilters}
              icon={<BookOpen className="w-8 h-8 text-text-muted" />}
            />
          ) : (
            <EmptyState
              title="Your Journal is a Quiet Space"
              description="Every reflection begins with a single thought. Capture how you're feeling today, celebrate small wins, or simply clear your mind."
              actionLabel="Write Your First Reflection"
              onAction={handleOpenCreate}
              icon={<BookOpen className="w-8 h-8 text-accent" />}
            />
          )}
        </div>
      ) : (
        <div className="space-y-6 pt-4 max-w-4xl mx-auto">
          <div className="flex flex-col gap-2">
            {entries.map((entry, idx) => (
              <JournalCard 
                key={entry.id} 
                entry={entry} 
                onSelect={handleOpenDetail}
                isFeatured={idx === 0 && !isFiltering}
              />
            ))}
          </div>
          
          {/* Pagination Load More */}
          {hasNextPage && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                isLoading={isFetchingNextPage}
              >
                Load More
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modals & Drawers */}
      <JournalFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        editEntry={editEntry}
        tagSuggestions={tagNames}
      />

      <JournalDetailDrawer
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        entry={selectedEntry}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      <DeleteConfirmDialog
        isOpen={Boolean(entryToDelete)}
        onClose={() => setEntryToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
        title={entryToDelete?.title || "Untitled Reflection"}
      />
    </div>
  );
};

export default JournalListPage;

