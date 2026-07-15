// =============================================================================
// Sidebar — Collapsible navigation sidebar
// =============================================================================

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getNavSections } from '@/config/navigation';
import {
  sidebarVariants,
  sidebarLabelVariants,
  sidebarSectionVariants,
} from '@/animations/sidebar-animations';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const sections = getNavSections();

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={collapsed ? 'collapsed' : 'expanded'}
      initial={false}
      className={cn(
        'fixed left-0 top-0 z-40 h-screen flex flex-col',
        'bg-bg-secondary border-r border-border-primary',
        'overflow-hidden select-none'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-border-primary shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-accent-blue/10 flex items-center justify-center shrink-0">
            <Zap className="w-4.5 h-4.5 text-accent-blue" />
          </div>
          <motion.span
            variants={sidebarLabelVariants}
            animate={collapsed ? 'collapsed' : 'expanded'}
            className="font-semibold text-text-primary text-[15px] tracking-tight whitespace-nowrap"
          >
            Lumora
          </motion.span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5">
        {sections.map(({ section, items }) => (
          <div key={section} className="mb-4">
            <motion.div
              variants={sidebarSectionVariants}
              animate={collapsed ? 'collapsed' : 'expanded'}
              className="overflow-hidden"
            >
              <span className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary block">
                {section}
              </span>
            </motion.div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const isActive = location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path));
                const Icon = item.icon;

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={cn(
                        'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium',
                        'transition-colors duration-150',
                        isActive
                          ? 'bg-accent-blue/10 text-accent-blue'
                          : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon
                        className={cn(
                          'w-4 h-4 shrink-0',
                          isActive ? 'text-accent-blue' : 'text-text-tertiary'
                        )}
                      />
                      <motion.span
                        variants={sidebarLabelVariants}
                        animate={collapsed ? 'collapsed' : 'expanded'}
                        className="whitespace-nowrap min-w-0"
                      >
                        {item.label}
                      </motion.span>
                      {item.badge && !collapsed && (
                        <span className="ml-auto text-[11px] bg-accent-blue/20 text-accent-blue px-1.5 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="border-t border-border-primary p-2.5 shrink-0">
        <button
          onClick={onToggle}
          className={cn(
            'w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-md',
            'text-text-tertiary hover:text-text-secondary hover:bg-bg-hover',
            'transition-colors duration-150 text-[13px]'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
