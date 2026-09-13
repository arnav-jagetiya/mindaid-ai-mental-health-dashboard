import React, { useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Smile,
  ShieldAlert,
  User,
  HeartPulse,
  ChevronsLeft,
  X,
  ArrowRight,
} from 'lucide-react';

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

interface NavGroup {
  groupName: string;
  items: NavItem[];
}

const navigationGroups: NavGroup[] = [
  {
    groupName: 'Overview',
    items: [{ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }],
  },
  {
    groupName: 'Wellness',
    items: [
      { name: 'Journal', path: '/journal', icon: BookOpen },
      { name: 'Mood Tracker', path: '/mood', icon: Smile },
      { name: 'Resources', path: '/resources', icon: ShieldAlert },
    ],
  },
  {
    groupName: 'Account',
    items: [{ name: 'Profile', path: '/profile', icon: User }],
  },
];

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) => {
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isMobileOpen) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  useEffect(() => {
    if (isMobileOpen) {
      onCloseMobile();
    }
  }, [location.pathname]);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between overflow-y-auto overflow-x-hidden relative">
      <div>
        {/* Brand Header with Slightly Larger Application Logo/Icon */}
        <div className="p-5 flex items-center justify-between border-b border-border">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-xl p-1"
          >
            {/* Logo Container & Icon size increased by 4-6px */}
            <div className="h-10 w-10 flex items-center justify-center shrink-0">
              <img src="/mindaid-logo-transparent.png" alt="MindAid" className="w-full h-full object-contain drop-shadow-sm" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <h1 className="font-bold text-sm text-text-primary truncate leading-tight">
                  MindAid
                </h1>
                <p className="text-[11px] font-semibold text-text-muted">Workspace</p>
              </div>
            )}
          </Link>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            aria-label="Close navigation drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <nav aria-label="Sidebar Navigation" className="p-3 space-y-6">
          {navigationGroups.map((group) => (
            <div key={group.groupName} className="space-y-1.5">
              {!isCollapsed && (
                <h2 className="px-3 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  {group.groupName}
                </h2>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus relative ${
                        isActive
                          ? 'bg-accent-soft text-accent font-semibold shadow-xs'
                          : 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                      }`
                    }
                    title={isCollapsed ? item.name : undefined}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-md bg-accent" />
                        )}
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : ''}`} />
                        {!isCollapsed && <span className="truncate">{item.name}</span>}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Neutral Emergency Banner */}
      {!isCollapsed && (
        <div className="p-4 m-3 rounded-2xl bg-gradient-to-b from-accent-soft to-page-elevated border-border shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none text-accent">
            <svg width="80" height="40" viewBox="0 0 100 50" fill="currentColor">
              <path d="M0 50 L30 20 L50 35 L80 10 L100 50 Z" />
            </svg>
          </div>
          <p className="text-xs font-semibold text-accent">Need Immediate Help?</p>
          <Link
            to="/resources"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B7E72] hover:underline dark:text-[#2DD4BF] mt-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded"
          >
            Emergency Resources <ArrowRight className="h-3 w-3 ml-0.5" />
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-border bg-page-elevated h-screen sticky top-0 transition-all duration-200 z-20 relative overflow-visible ${
          isCollapsed ? 'w-16' : 'w-[280px]'
        }`}
      >
        {/* Floating Edge Collapse Button */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex absolute -right-4 top-5 z-40 h-8 px-2 rounded-xl bg-accent-soft border-border text-accent items-center justify-center shadow-md transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronsLeft className={`h-4 w-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
        </button>

        {sidebarContent}
      </aside>

      {/* Mobile Off-Canvas Drawer Overlay & Panel */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-page-elevated shadow-2xl border-r border-border"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

