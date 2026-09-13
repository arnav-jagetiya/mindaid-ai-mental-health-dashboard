import React, { useState, useMemo, useCallback } from "react";
import { Smile, Loader2 } from "lucide-react";
import { useInfiniteMoods, useUpdateMoodMutation, useDeleteMoodMutation } from "@/features/mood/hooks/useMoodData";
import { MoodCard } from "@/features/mood/components/MoodCard";
import { MoodStats } from "@/features/mood/components/MoodStats";
import { MoodTrendChart } from "@/features/mood/components/MoodTrendChart";
import { MoodToolbar } from "@/features/mood/components/MoodToolbar";
import { MoodFormModal } from "@/features/mood/components/MoodFormModal";
import { DeleteMoodDialog } from "@/features/mood/components/DeleteMoodDialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { MoodQueryParams, MoodEntry } from "@/features/mood/types/mood";
import { MoodEntrySchemaType } from "@/features/mood/schemas/moodSchema";
import { DailyCheckIn } from "@/features/mood/components/DailyCheckIn";

const subDays = (d: Date, days: number) => new Date(d.getTime() - days * 24 * 60 * 60 * 1000);
const formatDate = (d: Date) => d.toISOString().split("T")[0];
const formatShortDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const MoodTrackerPage: React.FC = () => {
  const [filters, setFilters] = useState<Omit<MoodQueryParams, "cursor" | "limit">>({
    start_date: formatDate(subDays(new Date(), 30)),
    end_date: formatDate(new Date()),
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<MoodEntry | null>(null);
  
  const [entryToDelete, setEntryToDelete] = useState<MoodEntry | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteMoods(filters);

  const updateMutation = useUpdateMoodMutation();
  const deleteMutation = useDeleteMoodMutation();

  const allEntries = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) || [];
  }, [data]);

  const handleOpenEdit = useCallback((entry: MoodEntry) => {
    setEntryToEdit(entry);
    setIsFormOpen(true);
  }, []);

  const handleOpenDelete = useCallback((entry: MoodEntry) => {
    setEntryToDelete(entry);
    setIsDeleteDialogOpen(true);
  }, []);

  const handleFormSubmit = async (formData: MoodEntrySchemaType) => {
    if (entryToEdit) {
      await updateMutation.mutateAsync({ id: entryToEdit.id, data: formData });
    }
    setIsFormOpen(false);
    setEntryToEdit(null);
  };

  const handleDeleteConfirm = async () => {
    if (entryToDelete) {
      await deleteMutation.mutateAsync(entryToDelete.id);
      setIsDeleteDialogOpen(false);
      setEntryToDelete(null);
    }
  };

  return (
    <div className="space-y-8 pb-10 max-w-5xl mx-auto">
      {/* Primary Interaction Area */}
      <DailyCheckIn />

      {/* Secondary Area: Trends and Insights */}
      <div className="bg-surface-subtle border border-border/40 rounded-[2.5rem] p-6 md:p-10 space-y-10">
        
        {/* Toolbar */}
        <MoodToolbar filters={filters} onChange={setFilters} />

        {/* Stats & Trends */}
        <div className="space-y-6">
          <MoodStats entries={allEntries} isLoading={isLoading} />
          <MoodTrendChart entries={allEntries} isLoading={isLoading} />
        </div>

        {/* History */}
        <div className="space-y-6 pt-4">
          <h2 className="text-xl font-bold text-text-primary tracking-tight">
            History
          </h2>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
            </div>
          ) : isError ? (
            <div className="p-8 text-center border rounded-3xl bg-danger/10 border-danger/20 text-danger">
              Failed to load mood entries. Please try again.
            </div>
          ) : allEntries.length === 0 ? (
            <EmptyState
              title="No check-ins found"
              description="There are no mood records for the selected date range."
              icon={<Smile className="w-8 h-8 text-accent" />}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allEntries.map((entry) => (
                <MoodCard
                  key={entry.id}
                  entry={entry}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDelete}
                />
              ))}
            </div>
          )}

          {hasNextPage && (
            <div className="pt-4 flex justify-center">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="rounded-full px-8 bg-surface-elevated hover:bg-surface border-border/40 hover:scale-105 transition-all"
              >
                {isFetchingNextPage ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {isFetchingNextPage ? "Loading..." : "Load More"}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal Only */}
      <MoodFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEntryToEdit(null);
        }}
        onSubmit={handleFormSubmit}
        isSubmitting={updateMutation.isPending}
        editEntry={entryToEdit}
      />

      <DeleteMoodDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setEntryToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        isDeleting={deleteMutation.isPending}
        dateStr={entryToDelete ? formatShortDate(entryToDelete.entry_date) : ""}
      />
    </div>
  );
};

export default MoodTrackerPage;
