// =============================================================================
// Dashboard Page — Main dashboard view
// =============================================================================

import { motion } from 'framer-motion';
import { pageVariants } from '@/animations/page-transitions';
import { PageHeader } from '@/components/shared/page-header';
import { KpiGrid } from '@/components/dashboard/kpi-grid';
import { AlertTimeline } from '@/components/dashboard/alert-timeline';
import { SystemStatus } from '@/components/dashboard/system-status';
import { RecentIncidents } from '@/components/dashboard/recent-incidents';

// Mock data — will be replaced with API hooks
import { MOCK_METRICS, MOCK_CORRELATION_RESULT } from '@/mock/correlation-result';
import { MOCK_ALERTS } from '@/mock/alerts';
import { MOCK_SYSTEM_STATUS } from '@/mock/system-status';

export default function DashboardPage() {
  const totalHoursSaved = MOCK_CORRELATION_RESULT.incidents.reduce(
    (acc, inc) => acc + inc.engineer_hours_saved,
    0
  );

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
    >
      <PageHeader
        title="Dashboard"
        subtitle="AI-Powered Alert Correlation & Incident Intelligence"
      />

      {/* KPI Metrics */}
      <KpiGrid
        metrics={MOCK_METRICS}
        totalAlerts={MOCK_ALERTS.length * 45}
        totalHoursSaved={totalHoursSaved}
      />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mt-4">
        <div className="lg:col-span-2">
          <AlertTimeline alerts={MOCK_ALERTS} />
        </div>
        <SystemStatus status={MOCK_SYSTEM_STATUS} />
      </div>

      {/* Recent Incidents */}
      <div className="mt-4">
        <RecentIncidents incidents={MOCK_CORRELATION_RESULT.incidents} />
      </div>
    </motion.div>
  );
}
