// =============================================================================
// KPI Grid — Dashboard metrics grid
// =============================================================================

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ShieldCheck,
  Filter,
  TrendingUp,
  BarChart3,
  Target,
  Clock,
} from 'lucide-react';
import { KpiCard } from './kpi-card';
import { staggerContainer } from '@/animations/card-animations';
import type { CorrelationMetrics } from '@/types';

interface KpiGridProps {
  metrics: CorrelationMetrics;
  totalAlerts: number;
  totalHoursSaved: number;
}

export function KpiGrid({ metrics, totalAlerts, totalHoursSaved }: KpiGridProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="enter"
      className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3"
    >
      <KpiCard
        title="Raw Alerts"
        value={totalAlerts}
        icon={AlertTriangle}
        iconColor="text-severity-critical"
      />
      <KpiCard
        title="After Dedup"
        value={metrics.alerts_considered}
        icon={Filter}
        iconColor="text-accent-cyan"
        delta={`-${metrics.duplicates_removed} dupes`}
        deltaType="positive"
      />
      <KpiCard
        title="Incidents"
        value={metrics.incident_count}
        icon={ShieldCheck}
        iconColor="text-accent-purple"
      />
      <KpiCard
        title="NMI Score"
        value={metrics.nmi ?? 0}
        decimals={3}
        icon={TrendingUp}
        iconColor="text-accent-blue"
        description="Clustering accuracy"
      />
      <KpiCard
        title="ARI Score"
        value={metrics.ari ?? 0}
        decimals={3}
        icon={BarChart3}
        iconColor="text-accent-cyan"
        description="Adjusted Rand Index"
      />
      <KpiCard
        title="Silhouette"
        value={metrics.silhouette ?? 0}
        decimals={3}
        icon={Target}
        iconColor="text-accent-purple"
        description="Cluster separation"
      />
      <KpiCard
        title="Hours Saved"
        value={totalHoursSaved}
        decimals={1}
        suffix="h"
        icon={Clock}
        iconColor="text-success"
        deltaType="positive"
        delta={`$${Math.round(totalHoursSaved * 150)}`}
      />
    </motion.div>
  );
}
