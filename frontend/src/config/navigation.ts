// =============================================================================
// Navigation Configuration
// =============================================================================

import {
  LayoutDashboard,
  Radio,
  ShieldAlert,
  BarChart3,
  History,
  Settings,
  Camera,
  SlidersHorizontal,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from './routes';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: string | number;
  section?: string;
}

export const MAIN_NAV: NavItem[] = [
  {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    section: 'Overview',
  },
  {
    label: 'Live Alerts',
    path: ROUTES.LIVE_ALERTS,
    icon: Radio,
    section: 'Overview',
  },
  {
    label: 'Incidents',
    path: ROUTES.INCIDENTS,
    icon: ShieldAlert,
    section: 'Investigation',
  },
  {
    label: 'Analytics',
    path: ROUTES.ANALYTICS,
    icon: BarChart3,
    section: 'Investigation',
  },
  {
    label: 'Screenshot Analysis',
    path: ROUTES.SCREENSHOT_ANALYSIS,
    icon: Camera,
    section: 'Tools',
  },
  {
    label: 'Weight Optimization',
    path: ROUTES.WEIGHT_OPTIMIZATION,
    icon: SlidersHorizontal,
    section: 'Tools',
  },
  {
    label: 'History',
    path: ROUTES.HISTORY,
    icon: History,
    section: 'System',
  },
  {
    label: 'Settings',
    path: ROUTES.SETTINGS,
    icon: Settings,
    section: 'System',
  },
  {
    label: 'Documentation',
    path: ROUTES.DOCS,
    icon: FileText,
    section: 'System',
  },
];

/**
 * Group navigation items by section for sidebar rendering.
 */
export function getNavSections(): { section: string; items: NavItem[] }[] {
  const sectionMap = new Map<string, NavItem[]>();
  for (const item of MAIN_NAV) {
    const section = item.section || 'Other';
    if (!sectionMap.has(section)) {
      sectionMap.set(section, []);
    }
    sectionMap.get(section)!.push(item);
  }
  return Array.from(sectionMap.entries()).map(([section, items]) => ({
    section,
    items,
  }));
}
