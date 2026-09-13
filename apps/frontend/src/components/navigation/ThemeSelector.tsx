import React from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { motion } from "framer-motion";

export const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: "light", icon: Sun, label: "Light" },
    { value: "system", icon: Monitor, label: "System" },
    { value: "dark", icon: Moon, label: "Dark" },
  ] as const;

  return (
    <div className="inline-flex items-center p-1 bg-surface-subtle border border-border/40 rounded-full shadow-inner relative">
      {options.map((opt) => {
        const isActive = theme === opt.value;
        const Icon = opt.icon;
        
        return (
          <button
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            className={`relative flex items-center justify-center w-10 h-10 rounded-full text-sm transition-colors z-10 ${
              isActive ? "text-accent" : "text-text-muted hover:text-text-primary"
            }`}
            title={opt.label}
            aria-label={`Set theme to ${opt.label}`}
          >
            {isActive && (
              <motion.div
                layoutId="theme-pill"
                className="absolute inset-0 bg-surface border border-border/60 shadow-sm rounded-full -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Icon className="w-4 h-4" />
          </button>
        );
      })}
    </div>
  );
};
