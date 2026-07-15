// =============================================================================
// Route Definitions
// =============================================================================

export const ROUTES = {
  // Auth
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',

  // Main
  DASHBOARD: '/',
  LIVE_ALERTS: '/alerts',
  INCIDENTS: '/incidents',
  INCIDENT_DETAIL: '/incidents/:id',
  ANALYTICS: '/analytics',
  HISTORY: '/history',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  SCREENSHOT_ANALYSIS: '/screenshot-analysis',
  WEIGHT_OPTIMIZATION: '/weight-optimization',
  DOCS: '/docs',
} as const;

/**
 * Generate a parameterized route path.
 */
export function incidentDetailPath(id: string): string {
  return `/incidents/${id}`;
}
