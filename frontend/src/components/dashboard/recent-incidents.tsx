// =============================================================================
// Recent Incidents — Dashboard incident summary list
// =============================================================================

import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { cn, truncate, formatPercent } from '@/lib/utils';
import { SeverityBadge } from '@/components/shared/severity-badge';
import { cardVariants, staggerContainer, staggerItem } from '@/animations/card-animations';
import { incidentDetailPath } from '@/config/routes';
import type { Incident } from '@/types';

interface RecentIncidentsProps {
  incidents: Incident[];
  className?: string;
}

export function RecentIncidents({ incidents, className }: RecentIncidentsProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="enter"
      className={cn('surface p-4', className)}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13px] font-medium text-text-primary">
          Recent Incidents
        </h3>
        <button
          onClick={() => navigate('/incidents')}
          className="text-[12px] text-accent-blue hover:text-accent-blue/80 flex items-center gap-1 transition-colors"
        >
          View all <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {incidents.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <ShieldAlert className="w-8 h-8 text-text-tertiary mb-2" />
          <p className="text-[13px] text-text-tertiary">No incidents yet</p>
          <p className="text-[11px] text-text-tertiary mt-0.5">Upload alerts and run correlation</p>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="enter"
          className="space-y-1"
        >
          {incidents.slice(0, 6).map((incident) => {
            const dominantSeverity = Object.entries(
              incident.severity_distribution
            ).sort((a, b) => b[1] - a[1])[0]?.[0] || 'info';

            return (
              <motion.button
                key={incident.id}
                variants={staggerItem}
                whileHover={{ scale: 1.006, x: 3, backgroundColor: 'var(--color-bg-hover)' }}
                whileTap={{ scale: 0.995 }}
                onClick={() => navigate(incidentDetailPath(incident.id))}
                className={cn(
                  'w-full flex items-center gap-3 p-2.5 rounded-lg text-left border border-transparent hover:border-border-primary/50 transition-all duration-200',
                  'group'
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[13px] font-medium text-text-primary">
                      {incident.id}
                    </span>
                    <SeverityBadge severity={dominantSeverity} size="sm" />
                  </div>
                  <p className="text-[12px] text-text-tertiary truncate">
                    {truncate(incident.summary, 80)}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-[12px] font-medium text-text-secondary tabular-nums">
                      {incident.alert_count} alerts
                    </p>
                    <p className="text-[11px] text-text-tertiary tabular-nums">
                      {formatPercent(incident.confidence)} conf
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-text-secondary transition-colors" />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
