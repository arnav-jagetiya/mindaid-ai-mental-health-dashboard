import React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { ResourceQueryParams } from "@/features/resources/types/resource";
import { useResourceCategories } from "@/features/resources/hooks/useResourceData";

interface ResourceFiltersProps {
  filters: Omit<ResourceQueryParams, "cursor" | "limit">;
  onChange: (filters: Omit<ResourceQueryParams, "cursor" | "limit">) => void;
}

export const ResourceFilters: React.FC<ResourceFiltersProps> = ({ filters, onChange }) => {
  const { data: categories = [], isLoading: isLoadingCategories } = useResourceCategories();
  
  // Local state for debounced search
  const [searchValue, setSearchValue] = React.useState(filters.search || "");
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const searchVal = searchValue || undefined;
      if (filters.search !== searchVal) {
        onChange({ ...filters, search: searchVal });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchValue, filters, onChange]);

  const contentTypes = [
    { label: "All Types", value: "" },
    { label: "Helplines", value: "HELPLINE" },
    { label: "Articles", value: "ARTICLE" },
    { label: "Exercises", value: "EXERCISE" },
    { label: "Videos", value: "VIDEO" },
  ];

  return (
    <div className="space-y-4 mb-8">
      {/* Search and Type row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <Input 
            type="text" 
            placeholder="Search for guides, tools, support..." 
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-9 h-11 bg-surface"
          />
          {searchValue && (
            <button 
              onClick={() => setSearchValue("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        
        <select
          value={filters.content_type || ""}
          onChange={(e) => onChange({ ...filters, content_type: (e.target.value as any) || undefined })}
          className="h-11 px-4 rounded-xl text-sm font-medium bg-surface border border-slate-200 dark:border-slate-800 outline-none focus:ring-2 focus:ring-focus cursor-pointer min-w-[160px]"
        >
          {contentTypes.map((type) => (
            <option key={type.label} value={type.value}>{type.label}</option>
          ))}
        </select>
      </div>
      
      {/* Category Chips */}
      {!isLoadingCategories && categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onChange({ ...filters, category: undefined })}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              !filters.category 
                ? "bg-accent text-white shadow-soft" 
                : "bg-surface-subtle text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
            }`}
          >
            All Topics
          </button>
          
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onChange({ ...filters, category: cat.name })}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                filters.category === cat.name
                  ? "bg-accent text-white shadow-soft" 
                  : "bg-surface-subtle text-text-secondary hover:bg-surface-elevated hover:text-text-primary"
              }`}
            >
              {cat.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

