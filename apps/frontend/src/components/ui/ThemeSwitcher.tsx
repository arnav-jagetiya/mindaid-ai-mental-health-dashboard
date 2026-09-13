import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Laptop, ChevronDown } from 'lucide-react';
import { useTheme, ThemeMode } from '@/providers/ThemeProvider';

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const options: { mode: ThemeMode; label: string; icon: React.ElementType }[] = [
    { mode: 'light', label: 'Light', icon: Sun },
    { mode: 'dark', label: 'Dark', icon: Moon },
    { mode: 'system', label: 'System', icon: Laptop },
  ];

  const CurrentIcon = resolvedTheme === 'dark' ? Moon : Sun;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="p-2 rounded-xl text-warning dark:text-accent hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 relative flex items-center gap-1"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Theme mode switcher"
        title={`Current mode: ${theme}`}
      >
        <CurrentIcon className="h-5 w-5" />
        <ChevronDown className={`h-3 w-3 text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1.5 w-36 rounded-2xl bg-surface border border-border shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100"
          role="menu"
          aria-orientation="vertical"
        >
          {options.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.mode;
            return (
              <button
                key={option.mode}
                type="button"
                onClick={() => {
                  setTheme(option.mode);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl transition-colors ${
                  isSelected
                    ? 'bg-[#E6F7F5] text-[#0E9A8C] font-semibold dark:bg-[#103538] dark:text-[#14B8A6]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-text-muted dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
                role="menuitem"
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-accent' : 'text-text-muted'}`} />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};


