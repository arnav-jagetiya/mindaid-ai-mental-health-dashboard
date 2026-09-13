import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HeartPulse,
  LayoutDashboard,
  BookOpen,
  Smile,
  Compass,
  User,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { ThemeSelector } from "./ThemeSelector";
import { isFeatureEnabled } from "@/config/features";

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  const sections = [
    {
      header: "OVERVIEW",
      items: [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, enabled: true },
      ],
    },
    {
      header: "WELLNESS",
      items: [
        { to: "/journal", label: "Journal", icon: BookOpen, enabled: isFeatureEnabled("JOURNAL") },
        { to: "/mood", label: "Mood Tracker", icon: Smile, enabled: isFeatureEnabled("MOOD_TRACKING") },
        { to: "/resources", label: "Resources", icon: Compass, enabled: isFeatureEnabled("RESOURCES") },
        { to: "/insights", label: "AI Assistant", icon: HeartPulse, enabled: isFeatureEnabled("AI_INSIGHTS") },
      ],
    },
    {
      header: "ACCOUNT",
      items: [
        { to: "/profile", label: "Profile", icon: User, enabled: true },
      ],
    },
  ];

  return (
    <aside
      className={`relative bg-page border-r border-border/40 flex flex-col shrink-0 transition-all duration-300 z-40 ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* Floating Collapse / Expand Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-7 z-50 w-7 h-7 rounded-full bg-surface border border-border shadow-sm flex items-center justify-center text-text-muted hover:text-text-primary hover:scale-105 transition-all"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Brand Header */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 flex items-center justify-center shrink-0">
          <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-sm" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex flex-col justify-center">
            <h1 className="font-bold text-text-primary text-[13px] tracking-tight leading-none mb-1">
              MindAid
            </h1>
            <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider leading-none">Workspace</p>
          </div>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="px-4 pb-6 space-y-6 flex-1 overflow-y-auto overflow-x-hidden">
        {sections.map((sec) => {
          const validItems = sec.items.filter((i) => i.enabled);
          if (validItems.length === 0) return null;

          return (
            <div key={sec.header} className="space-y-1 relative">
              {!collapsed && (
                <h2 className="px-3 text-[10px] font-bold uppercase tracking-widest text-text-muted/70 mb-3">
                  {sec.header}
                </h2>
              )}

              {validItems.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                        isActive
                          ? "text-accent font-bold"
                          : "text-text-secondary font-medium hover:text-text-primary hover:bg-surface-subtle"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.div
                            layoutId="sidebar-active"
                            className="absolute inset-0 bg-accent/5 rounded-xl border border-accent/10"
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        )}
                        <Icon className={`w-4 h-4 shrink-0 relative z-10 transition-colors ${isActive ? "text-accent" : "text-text-muted group-hover:text-text-primary"}`} />
                        {!collapsed && <span className="relative z-10">{link.label}</span>}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom Area */}
      <div className="px-4 pb-6 mt-auto flex flex-col gap-4">
        {!collapsed && (
          <div className="p-4 rounded-2xl bg-surface-subtle border border-border/50 relative overflow-hidden group hover:border-border transition-colors">
            <div className="relative z-10">
              <p className="text-xs font-semibold text-text-primary mb-1">Need support?</p>
              <p className="text-[11px] text-text-muted mb-3 leading-relaxed">Access immediate resources or hotlines.</p>
              <NavLink
                to="/resources"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary hover:text-accent transition-colors"
              >
                Emergency help <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </NavLink>
            </div>
          </div>
        )}
        <div className={`flex ${collapsed ? 'justify-center' : 'px-2'}`}>
          <ThemeSelector />
        </div>
      </div>
    </aside>
  );
};
