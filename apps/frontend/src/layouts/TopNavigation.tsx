import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Bell, ShieldAlert, ChevronDown } from 'lucide-react';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';

interface TopNavigationProps {
  onOpenMobileMenu: () => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();

  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path.startsWith('/journal')) return { group: 'Wellness', title: 'Journal' };
    if (path.startsWith('/mood')) return { group: 'Wellness', title: 'Mood Tracker' };
    if (path.startsWith('/resources')) return { group: 'Wellness', title: 'Emergency Resources' };
    if (path.startsWith('/profile')) return { group: 'Account', title: 'Profile' };
    return { group: 'Overview', title: 'Dashboard' };
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-16 border-b border-border bg-page-elevated/90 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors duration-200">
      {/* Left Section: Mobile Menu Trigger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-text-secondary hover:bg-surface-subtle hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-text-muted">
          <span className="hidden sm:inline">{breadcrumbs.group}</span>
          <span className="hidden sm:inline mx-2 text-border-strong">/</span>
          <span className="text-text-primary font-semibold">{breadcrumbs.title}</span>
        </nav>
      </div>

      {/* Center Section: Reserved Space for Future Contextual Features */}
      <div className="flex-1 max-w-md mx-4 hidden md:block" />

      {/* Right Section: Emergency Resources, Theme Switcher, Notifications & Profile Avatar */}
      <div className="flex items-center gap-3">
        <Link
          to="/resources"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-accent bg-accent-soft hover:bg-surface-subtle border border-border rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus shadow-xs"
        >
          <ShieldAlert className="h-3.5 w-3.5 text-accent" />
          <span>Emergency Resources</span>
        </Link>

        {/* Notification Bell */}
        <button
          type="button"
          className="p-2 rounded-xl text-text-secondary hover:bg-surface-subtle hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus relative"
          aria-label="Notifications"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-accent ring-2 ring-page-elevated" />
        </button>

        {/* Theme Switcher Dropdown */}
        <ThemeSwitcher />

        {/* User Avatar Placeholder */}
        <div
          className="inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-full"
          title="User Profile Placeholder"
          tabIndex={0}
        >
          <div className="h-8 w-8 rounded-full bg-accent-soft text-accent font-bold text-xs flex items-center justify-center border border-border shadow-xs">
            U
          </div>
          <ChevronDown className="h-3 w-3 text-text-muted" />
        </div>
      </div>
    </header>
  );
};

