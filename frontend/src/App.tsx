// =============================================================================
// App — Root component with routing
// =============================================================================

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/auth-context';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppLayout } from '@/components/layout/app-layout';
import DashboardPage from '@/pages/dashboard';
import LiveAlertsPage from '@/pages/live-alerts';
import IncidentsPage from '@/pages/incidents';
import AnalyticsPage from '@/pages/analytics';
import ScreenshotAnalysisPage from '@/pages/screenshot-analysis';
import WeightOptimizationPage from '@/pages/weight-optimization';
import HistoryPage from '@/pages/history';
import SettingsPage from '@/pages/settings';
import DocsPage from '@/pages/docs';
import LoginPage from '@/pages/auth/login';
import SignupPage from '@/pages/auth/signup';
import NotFoundPage from '@/pages/not-found';
import { ROUTES } from '@/config/routes';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.SIGNUP} element={<SignupPage />} />

            {/* Protected Workspace Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
              <Route path={ROUTES.LIVE_ALERTS} element={<LiveAlertsPage />} />
              <Route path={ROUTES.INCIDENTS} element={<IncidentsPage />} />
              <Route path={ROUTES.ANALYTICS} element={<AnalyticsPage />} />
              <Route path={ROUTES.SCREENSHOT_ANALYSIS} element={<ScreenshotAnalysisPage />} />
              <Route path={ROUTES.WEIGHT_OPTIMIZATION} element={<WeightOptimizationPage />} />
              <Route path={ROUTES.HISTORY} element={<HistoryPage />} />
              <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
              <Route path={ROUTES.DOCS} element={<DocsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
