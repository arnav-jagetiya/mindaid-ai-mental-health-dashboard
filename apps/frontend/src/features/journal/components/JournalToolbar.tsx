import React, { useState } from "react";
import { Search, SlidersHorizontal, ArrowDownAZ, X } from "lucide-react";
import { JournalQueryParams } from "@/features/journal/types/journal";
import { Button } from "@/components/ui/Button";

interface TagRead {
  id: string;
  name: string;
}

export interface JournalToolbarProps {
  filters: Omit<JournalQueryParams, "cursor" | "limit">;
  onChange: (filters: Omit<JournalQueryParams, "cursor" | "limit">) => void;
  availableTags?: TagRead[];
}

export const JournalToolbar: React.FC<JournalToolbarProps> = ({ filters, onChange, availableTags }) => {
  const [searchTerm, setSearchTerm] = useState(filters.search || "");
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);

  const handleSearchSubmit = (e?: React.FormEvent | React.KeyboardEvent) => {
    e?.preventDefault();
    onChange({ ...filters, search: searchTerm });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearchSubmit(e);
  };

  const applyFilters = () => {
    onChange(localFilters);
    setShowFilters(false);
  };

  const clearFilters = () => {
    const cleared = { search: searchTerm };
    setLocalFilters(cleared);
    onChange(cleared);
    setShowFilters(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-surface border border-border/40 p-2 pl-4 rounded-full shadow-sm w-full max-w-4xl mx-auto">
        <div className="relative flex-1 w-full flex items-center">
          <Search className="w-5 h-5 text-text-muted" />
          <input
            type="text"
            placeholder="Search entries..."
            className="w-full bg-transparent border-none focus:ring-0 text-text-primary px-3 py-2 text-sm placeholder:text-text-muted"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => handleSearchSubmit()}
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto relative">
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="rounded-full bg-surface-subtle border-border/60 hover:bg-surface-elevated px-4 gap-2 text-xs font-bold uppercase tracking-widest">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {(filters.mood_score || filters.start_date || filters.end_date) && (
              <span className="w-2 h-2 rounded-full bg-accent ml-1" />
            )}
          </Button>

          {showFilters && (
            <div className="absolute right-0 top-12 z-50 w-80 p-6 rounded-[2rem] border border-border/60 shadow-xl bg-surface animate-in fade-in zoom-in-95">
              <div className="space-y-6">
                <h4 className="font-bold text-text-primary leading-none">Filter Entries</h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Mood Score</label>
                    <select 
                      className="w-full p-2.5 rounded-xl border border-border/60 bg-surface text-sm font-medium"
                      value={localFilters.mood_score || ""}
                      onChange={(e) => setLocalFilters({...localFilters, mood_score: e.target.value ? Number(e.target.value) : undefined})}
                    >
                      <option value="">Any Mood</option>
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Neutral</option>
                      <option value="2">2 - Low</option>
                      <option value="1">1 - Very Low</option>
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2 block">From</label>
                      <input 
                        type="date" 
                        className="w-full p-2.5 rounded-xl border border-border/60 bg-surface text-sm font-medium"
                        value={localFilters.start_date || ""}
                        onChange={(e) => setLocalFilters({...localFilters, start_date: e.target.value || undefined})}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2 block">To</label>
                      <input 
                        type="date" 
                        className="w-full p-2.5 rounded-xl border border-border/60 bg-surface text-sm font-medium"
                        value={localFilters.end_date || ""}
                        onChange={(e) => setLocalFilters({...localFilters, end_date: e.target.value || undefined})}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1 rounded-full" onClick={clearFilters}>
                    Clear
                  </Button>
                  <Button className="flex-1 rounded-full bg-text-primary text-page hover:bg-text-secondary" onClick={applyFilters}>
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          )}

          <Button variant="outline" size="sm" className="rounded-full bg-surface-subtle border-border/60 hover:bg-surface-elevated px-4 gap-2 text-xs font-bold uppercase tracking-widest">
            <ArrowDownAZ className="w-3.5 h-3.5" />
            Newest
          </Button>
        </div>
      </div>
    </div>
  );
};

export const ActiveFilters: React.FC<{
  filters: Omit<JournalQueryParams, "cursor" | "limit">;
  onClear: (key: keyof JournalQueryParams) => void;
  onClearAll: () => void;
}> = ({ filters, onClear, onClearAll }) => {
  const activeKeys = Object.keys(filters).filter((k) => k !== "search" && filters[k as keyof Omit<JournalQueryParams, "cursor" | "limit">] !== undefined);
  if (activeKeys.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 max-w-4xl mx-auto px-4">
      <span className="text-xs font-bold text-text-muted uppercase tracking-widest mr-2">Active Filters:</span>
      {activeKeys.map((key) => (
        <span key={key} className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-elevated border border-border/60 rounded-full text-[11px] font-bold tracking-wide">
          {key}: {String(filters[key as keyof Omit<JournalQueryParams, "cursor" | "limit">])}
          <button onClick={() => onClear(key as keyof JournalQueryParams)} className="text-text-muted hover:text-text-primary hover:bg-surface-subtle rounded-full p-0.5">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <button onClick={onClearAll} className="text-[11px] font-bold uppercase tracking-widest text-text-muted hover:text-text-primary transition-colors ml-2">
        Clear All
      </button>
    </div>
  );
};
