// =============================================================================
// Application Constants
// =============================================================================

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const APP_NAME = 'Lumora';
export const APP_DESCRIPTION = 'AI-Powered Alert Correlation & Incident Intelligence';
export const APP_VERSION = '1.0.0';

/** Severity levels ordered by priority (highest first) */
export const SEVERITY_ORDER: Record<string, number> = {
  critical: 3,
  warning: 2,
  info: 1,
};

export const SEVERITY_COLORS = {
  critical: {
    bg: 'var(--severity-critical-bg)',
    text: 'var(--severity-critical)',
    dot: 'hsl(0, 84%, 60%)',
  },
  warning: {
    bg: 'var(--severity-warning-bg)',
    text: 'var(--severity-warning)',
    dot: 'hsl(38, 92%, 50%)',
  },
  info: {
    bg: 'var(--severity-info-bg)',
    text: 'var(--severity-info)',
    dot: 'hsl(142, 71%, 45%)',
  },
} as const;

export const DEFAULT_WEIGHTS = {
  temporal: 0.3,
  semantic: 0.5,
  topological: 0.2,
};

/** Recharts color palette for charts */
export const CHART_COLORS = [
  'hsl(217, 91%, 60%)',   // Blue
  'hsl(263, 70%, 60%)',   // Purple
  'hsl(192, 91%, 56%)',   // Cyan
  'hsl(142, 76%, 36%)',   // Emerald
  'hsl(38, 92%, 50%)',    // Amber
  'hsl(0, 84%, 60%)',     // Red
  'hsl(330, 65%, 55%)',   // Pink
  'hsl(45, 93%, 47%)',    // Yellow
];

/** Cost per engineer hour (USD) for savings calculations */
export const ENGINEER_HOURLY_RATE = 150;

/** Polling interval for system status (ms) */
export const STATUS_POLL_INTERVAL = 30_000;

/** Max file upload size (10MB) */
export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
