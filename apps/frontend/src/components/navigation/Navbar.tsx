import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ShieldAlert, Bell, ChevronRight } from "lucide-react";
import { UserMenu } from "@/components/navigation/UserMenu";
import { ThemeSelector } from "@/components/navigation/ThemeSelector";

export const Navbar: React.FC = () => {
  const location = useLocation();

  const getBreadcrumbs = () => {
    const path = location.pathname.substring(1);
    if (!path || path === "dashboard") return "Overview";
    const formatted = path.charAt(0).toUpperCase() + path.slice(1);
    return formatted;
  };

  return (
    <header className="h-16 border-b border-border/40 bg-page/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left Breadcrumb Navigation */}
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-medium text-text-muted">Workspace</span>
        <ChevronRight className="w-3.5 h-3.5 text-text-muted/50" />
        <span className="text-[13px] font-semibold text-text-primary">
          {getBreadcrumbs()}
        </span>
      </div>

      {/* Right Header Actions */}
      <div className="flex items-center gap-2.5">
        {/* Emergency Resources Pill */}
        <Link
          to="/resources"
          className="border border-danger/20 text-danger bg-danger/5 hover:bg-danger/10 rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Emergency Help</span>
        </Link>

        {/* Centralized Theme Selector */}
        <ThemeSelector />

        {/* User Menu Avatar */}
        <div className="pl-2 border-l border-border/50 ml-1">
          <UserMenu />
        </div>
      </div>
    </header>
  );
};
