// =============================================================================
// Top Bar — Search, notifications, profile
// =============================================================================

import { Bell, Search, User, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopBarProps {
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
}

export function TopBar({ onMenuClick, sidebarCollapsed }: TopBarProps) {
  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-14 flex items-center justify-between',
        'bg-bg-secondary/80 backdrop-blur-md border-b border-border-primary',
        'px-4 lg:px-6 transition-[left] duration-200'
      )}
      style={{
        left: sidebarCollapsed ? '64px' : '260px',
      }}
    >
      {/* Left — Mobile menu + Search */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search incidents, alerts..."
            className={cn(
              'w-64 lg:w-80 h-8 pl-9 pr-3 rounded-md text-[13px]',
              'bg-bg-elevated border border-border-primary',
              'text-text-primary placeholder:text-text-tertiary',
              'focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30',
              'transition-colors duration-150'
            )}
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center gap-0.5 text-[10px] text-text-tertiary bg-bg-surface px-1.5 py-0.5 rounded border border-border-primary">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right — Notifications + Profile */}
      <div className="flex items-center gap-1">
        <button
          className={cn(
            'relative p-2 rounded-md text-text-tertiary',
            'hover:text-text-primary hover:bg-bg-hover transition-colors'
          )}
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {/* Notification dot */}
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent-blue rounded-full" />
        </button>

        <div className="w-px h-6 bg-border-primary mx-1" />

        <button
          className={cn(
            'flex items-center gap-2 p-1.5 rounded-md',
            'hover:bg-bg-hover transition-colors'
          )}
          aria-label="Profile"
        >
          <div className="w-7 h-7 rounded-full bg-accent-purple/20 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-accent-purple" />
          </div>
          <span className="hidden md:block text-[13px] text-text-secondary font-medium">
            Engineer
          </span>
        </button>
      </div>
    </header>
  );
}
