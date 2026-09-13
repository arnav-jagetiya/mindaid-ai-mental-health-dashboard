import React, { useState, useMemo } from "react";
import { Compass, Loader2 } from "lucide-react";
import { useInfiniteResources } from "@/features/resources/hooks/useResourceData";
import { ResourceCard } from "@/features/resources/components/ResourceCard";
import { ResourceFilters } from "@/features/resources/components/ResourceFilters";
import { ResourceDetailModal } from "@/features/resources/components/ResourceDetailModal";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { ResourceQueryParams, Resource } from "@/features/resources/types/resource";

const ResourcesCatalogPage: React.FC = () => {
  const [filters, setFilters] = useState<Omit<ResourceQueryParams, "cursor" | "limit">>({});
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteResources(filters);

  const allResources = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) || [];
  }, [data]);

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Resources & Support
        </h1>
        <p className="text-base font-medium text-text-secondary max-w-2xl leading-relaxed">
          Explore evidence-based guides, exercises, and crisis helplines. 
          The resources provided here are for educational purposes and immediate support, 
          but do not replace professional medical advice.
        </p>
      </div>

      <ResourceFilters filters={filters} onChange={setFilters} />

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-32 rounded-[2rem]" />
          <Skeleton className="h-32 rounded-[2rem]" />
          <Skeleton className="h-32 rounded-[2rem]" />
        </div>
      ) : isError ? (
        <div className="p-8 text-center border rounded-[2rem] bg-danger/10 border-danger/20 text-danger">
          Failed to load resources. Please try again.
        </div>
      ) : allResources.length === 0 ? (
        <EmptyState
          title="No resources found"
          description="We couldn't find any resources matching your current filters. Try clearing your search or selecting a different category."
          icon={<Compass className="w-8 h-8 text-accent" />}
          onAction={() => setFilters({})}
          actionLabel="Clear Filters"
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            {allResources.map((resource) => (
              <ResourceCard 
                key={resource.id} 
                resource={resource} 
                onClick={setSelectedResource}
              />
            ))}
          </div>

          {hasNextPage && (
            <div className="flex justify-center pt-8">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="rounded-full px-8 bg-surface border-border/40 hover:bg-surface-elevated hover:scale-105 shadow-sm transition-all"
              >
                {isFetchingNextPage ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {isFetchingNextPage ? "Loading..." : "Load More Resources"}
              </Button>
            </div>
          )}
        </div>
      )}

      <ResourceDetailModal
        resource={selectedResource}
        isOpen={!!selectedResource}
        onClose={() => setSelectedResource(null)}
      />
    </div>
  );
};

export default ResourcesCatalogPage;
