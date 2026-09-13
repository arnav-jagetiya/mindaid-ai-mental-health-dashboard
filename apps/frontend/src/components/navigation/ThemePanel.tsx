import React from "react";
import { Sun, Moon, Monitor, CheckCircle2 } from "lucide-react";
import { useTheme, ThemeMode } from "@/context/ThemeContext";

export const ThemePanel: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTheme(e.target.value as ThemeMode);
  };

  const keyImprovements = [
    { title: "Warm, premium light palette", desc: "Soft neutrals with calming accents" },
    { title: "Refined dark theme", desc: "Deeper surfaces with elegant glow" },
    { title: "Elegant collapse/expand button", desc: "Attached to sidebar with soft opacity" },
    { title: "Theme dropdown with all modes", desc: "System / Light / Dark / Auto" },
    { title: "Consistent spacing, typography", desc: "and elevated components" },
  ];

  const colorSwatches = [
    { name: "Primary", hex: "#0D9488", bg: "bg-[#0D9488]" },
    { name: "Secondary", hex: "#4F46E5", bg: "bg-[#4F46E5]" },
    { name: "Accent", hex: "#F59E0B", bg: "bg-[#F59E0B]" },
    { name: "Neutral", hex: "#64748B", bg: "bg-[#64748B]" },
    { name: "Text", hex: "#0F172A", bg: "bg-[#0F172A] dark:bg-white" },
    { name: "Success", hex: "#10B981", bg: "bg-[#10B981]" },
    { name: "Warning", hex: "#F59E0B", bg: "bg-[#F59E0B]" },
    { name: "Danger", hex: "#EF4444", bg: "bg-[#EF4444]" },
    { name: "Info", hex: "#3B82F6", bg: "bg-[#3B82F6]" },
    { name: "Muted", hex: "#94A3B8", bg: "bg-[#94A3B8]" },
  ];

  return (
    <div className="w-80 flex flex-col gap-5 shrink-0 hidden xl:flex">
      {/* Theme Control Card */}
      <div className="p-5 rounded-2xl bg-surface border border-border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-text-primary">Theme</h3>
        </div>

        <div className="relative">
          <select
            value={theme}
            onChange={handleSelectChange}
            className="w-full px-3.5 py-2 rounded-xl text-sm font-medium border border-border bg-surface-elevated text-text-primary outline-none focus:ring-2 focus:ring-focus"
          >
            <option value="light">☀️ Light</option>
            <option value="dark">🌙 Dark</option>
            <option value="system">💻 System</option>
          </select>
        </div>

        <div>
          <p className="text-xs font-medium text-text-muted mb-2">Quick Preview</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setTheme("light")}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                theme === "light"
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border hover:bg-surface-elevated text-text-muted"
              }`}
            >
              <Sun className="w-5 h-5 mb-1" />
            </button>

            <button
              onClick={() => setTheme("dark")}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                theme === "dark"
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border hover:bg-surface-elevated text-text-muted"
              }`}
            >
              <Moon className="w-5 h-5 mb-1" />
            </button>

            <button
              onClick={() => setTheme("system")}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                theme === "system"
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border hover:bg-surface-elevated text-text-muted"
              }`}
            >
              <Monitor className="w-5 h-5 mb-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Improvements Card */}
      <div className="p-5 rounded-2xl bg-surface border border-border shadow-sm space-y-3.5">
        <h3 className="text-sm font-bold text-text-primary">Key Improvements</h3>
        <ul className="space-y-3">
          {keyImprovements.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-text-primary">{item.title}</p>
                <p className="text-[11px] text-text-muted">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Color Palette Swatches */}
      <div className="p-5 rounded-2xl bg-surface border border-border shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-text-primary">Color Palette (Light & Dark)</h3>
        <div className="grid grid-cols-5 gap-2 pt-1">
          {colorSwatches.map((s) => (
            <div key={s.name} className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-lg ${s.bg} shadow-sm border border-black/10`} />
              <span className="text-[9px] font-medium text-text-muted">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

