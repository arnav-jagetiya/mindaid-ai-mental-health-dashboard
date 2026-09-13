import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getStoredTheme, setStoredTheme } from "@/utils/storage";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode | string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const stored = getStoredTheme();
    if (stored) {
      const lower = stored.toLowerCase() as ThemeMode;
      if (lower === "light" || lower === "dark" || lower === "system") {
        return lower;
      }
    }
    return "system";
  });

  const updateDOM = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    let isDark = false;

    if (mode === "system") {
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } else {
      isDark = mode === "dark";
    }

    if (isDark) {
      root.classList.remove("light");
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.style.colorScheme = "light";
    }
  }, []);

  const setTheme = useCallback((newTheme: ThemeMode | string) => {
    const lower = (newTheme || "").toLowerCase() as ThemeMode;
    const validTheme: ThemeMode = ["light", "dark", "system"].includes(lower) ? lower : "system";
    setThemeState(validTheme);
    setStoredTheme(validTheme);
    updateDOM(validTheme);
  }, [updateDOM]);

  useEffect(() => {
    updateDOM(theme);

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => updateDOM("system");
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [theme, updateDOM]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
