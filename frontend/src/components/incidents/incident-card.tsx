import { motion } from 'framer-motion';
import { ShieldAlert, Clock, BarChart3, ChevronRight } from 'lucide-react';
import { SeverityBadge } from '@/components/shared/severity-badge';
import { formatPercent, formatTime, truncate } from '@/lib/utils';
import type { Incident } from '@/types';

interface IncidentCardProps {
  incident: Incident;
  isActive?: boolean;
  onClick?: () => void;
}

export function IncidentCard({ incident, isActive, onClick }: IncidentCardProps) {
  const dominantSeverity = Object.entries(incident.severity_distribution)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'info';

  const durationStr = incident.time_range_start && incident.time_range_end
    ? `${formatTime(incident.time_range_start)} - ${formatTime(incident.time_range_end)}`
    : 'No timeframe';

  return (
    <motion.div
      whileHover={{ y: -1 }}
      className={`surface cursor-pointer p-4 transition-all duration-150 border-l-4 ${
        isActive ? 'border-accent-blue bg-bg-hover shadow-md' : 'hover:border-border-hover border-transparent'
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-text-primary tracking-tight">
            {incident.id}
          </span>
          <SeverityBadge severity={dominantSeverity} size="sm" />
        </div>
        <span className="text-[11px] font-medium text-text-secondary tabular-nums">
          {formatPercent(incident.confidence)} conf
        </span>
      </div>

      <p className="text-[13px] text-text-secondary line-clamp-2 mb-3 leading-relaxed">
        {truncate(incident.summary, 120)}
      </p>

      <div className="flex items-center justify-between border-t border-border-primary/50 pt-2.5 text-[11px] text-text-tertiary">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            {incident.alert_count} alerts
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {durationStr}
          </span>
        </div>
        <ChevronRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-text-primary transition-colors" />
      </div>
    </motion.div>
  );
}
