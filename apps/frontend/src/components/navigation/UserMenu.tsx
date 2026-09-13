import React, { useState } from "react";
import { User, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

export const UserMenu: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const displayName = profile?.display_name || user?.full_name || "User";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all outline-none"
      >
        <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-medium flex items-center justify-center text-xs shadow-sm">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-medium text-text-primary hidden sm:inline-block">
          {displayName}
        </span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface shadow-lg z-20 py-1 text-sm">
            <div className="px-4 py-2.5 border-b border-border">
              <p className="font-semibold text-text-primary">{displayName}</p>
              <p className="text-xs text-text-muted truncate">{user?.email}</p>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                navigate("/profile");
              }}
              className="w-full px-4 py-2 text-left flex items-center gap-2 text-text-secondary hover:bg-surface-elevated transition-colors"
            >
              <Settings className="w-4 h-4" /> Profile & Settings
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-left flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
};

