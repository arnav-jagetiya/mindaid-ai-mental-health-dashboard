import React, { useState, useRef, useCallback, useEffect } from "react";
import { X } from "lucide-react";
import { clsx } from "clsx";

const MAX_TAGS_PER_ENTRY = 5;
const MAX_TAG_LENGTH = 30;

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  disabled?: boolean;
  placeholder?: string;
}

export const TagInput: React.FC<TagInputProps> = ({
  value,
  onChange,
  suggestions = [],
  disabled = false,
  placeholder = "Add a tag…",
}) => {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedValue = value.map((t) => t.toLowerCase().trim());

  const filteredSuggestions = suggestions.filter((s) => {
    const normalized = s.toLowerCase().trim();
    return (
      normalized.includes(inputValue.toLowerCase().trim()) &&
      !normalizedValue.includes(normalized)
    );
  });

  const addTag = useCallback(
    (tag: string) => {
      const normalized = tag.toLowerCase().trim();
      if (!normalized) return;
      if (normalized.length > MAX_TAG_LENGTH) return;
      if (normalizedValue.includes(normalized)) return;
      if (value.length >= MAX_TAGS_PER_ENTRY) return;

      onChange([...value, normalized]);
      setInputValue("");
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    },
    [value, normalizedValue, onChange]
  );

  const removeTag = useCallback(
    (index: number) => {
      const next = [...value];
      next.splice(index, 1);
      onChange(next);
    },
    [value, onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredSuggestions.length) {
        addTag(filteredSuggestions[highlightedIndex]);
      } else if (inputValue.trim()) {
        addTag(inputValue);
      }
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeTag(value.length - 1);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1
      );
    } else if (e.key === "," || e.key === "Tab") {
      if (inputValue.trim()) {
        e.preventDefault();
        addTag(inputValue);
      }
    }
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const atLimit = value.length >= MAX_TAGS_PER_ENTRY;

  return (
    <div ref={containerRef} className="relative">
      <div
        className={clsx(
          "flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl border transition-all min-h-[42px]",
          "bg-white dark:bg-slate-900",
          disabled
            ? "opacity-50 cursor-not-allowed border-slate-200 dark:border-slate-800"
            : "border-slate-300 dark:border-slate-700 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/30"
        )}
        onClick={() => !disabled && inputRef.current?.focus()}
      >
        {value.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            #{tag}
            {!disabled && (
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeTag(idx);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        {!atLimit && (
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setShowSuggestions(true);
              setHighlightedIndex(-1);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={value.length === 0 ? placeholder : ""}
            maxLength={MAX_TAG_LENGTH}
            className="flex-1 min-w-[80px] bg-transparent border-none outline-none text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            aria-label="Add tag"
            aria-autocomplete="list"
            aria-expanded={showSuggestions && filteredSuggestions.length > 0}
          />
        )}

        {atLimit && value.length > 0 && (
          <span className="text-[10px] text-slate-400 ml-auto">
            {MAX_TAGS_PER_ENTRY}/{MAX_TAGS_PER_ENTRY}
          </span>
        )}
      </div>

      {/* Autocomplete dropdown */}
      {showSuggestions && filteredSuggestions.length > 0 && !atLimit && (
        <div
          className="absolute z-50 w-full mt-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131B2E] shadow-lg max-h-40 overflow-y-auto"
          role="listbox"
        >
          {filteredSuggestions.map((suggestion, idx) => (
            <button
              key={suggestion}
              type="button"
              role="option"
              aria-selected={idx === highlightedIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                addTag(suggestion);
              }}
              onMouseEnter={() => setHighlightedIndex(idx)}
              className={clsx(
                "w-full text-left px-3 py-2 text-sm transition-colors",
                idx === highlightedIndex
                  ? "bg-accent/10 text-accent"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              )}
            >
              #{suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

