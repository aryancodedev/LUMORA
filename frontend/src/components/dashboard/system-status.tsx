// =============================================================================
// System Status — Health indicator panel
// =============================================================================

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cardVariants } from '@/animations/card-animations';
import type { SystemStatus as SystemStatusType } from '@/types';

interface SystemStatusProps {
  status: SystemStatusType;
  className?: string;
}

const STATUS_LABELS: Record<string, string> = {
  api: 'API Server',
  embedding_model: 'Embedding Model',
  gemini_llm: 'Gemini LLM',
  groq_backup: 'Groq Backup',
  hdbscan: 'HDBSCAN Engine',
};

function getStatusDot(status: string) {
  switch (status) {
    case 'healthy':
    case 'available':
    case 'configured':
      return 'status-dot status-dot-healthy';
    case 'degraded':
      return 'status-dot status-dot-degraded';
    default:
      return 'status-dot status-dot-error';
  }
}

export function SystemStatus({ status, className }: SystemStatusProps) {
  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="enter"
      className={cn('surface p-4', className)}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13px] font-medium text-text-primary">
          System Health
        </h3>
        <span className={cn(
          'text-[11px] font-medium px-2 py-0.5 rounded-full',
          status.overall === 'healthy'
            ? 'bg-emerald-500/10 text-emerald-400'
            : 'bg-amber-500/10 text-amber-400'
        )}>
          {status.overall === 'healthy' ? 'All Systems Operational' : 'Degraded'}
        </span>
      </div>

      <div className="space-y-2.5">
        {Object.entries(status.components).map(([key, component]) => (
          <div
            key={key}
            className="flex items-center justify-between py-1"
          >
            <div className="flex items-center gap-2.5">
              <span className={getStatusDot(component.status)} />
              <span className="text-[13px] text-text-secondary">
                {STATUS_LABELS[key] || key}
              </span>
            </div>
            <span className="text-[11px] text-text-tertiary capitalize">
              {component.status}
              {component.model && ` · ${component.model}`}
            </span>
          </div>
        ))}
      </div>

      {status.last_correlation && (
        <div className="mt-3 pt-3 border-t border-border-primary">
          <p className="text-[11px] text-text-tertiary">
            Last run: {status.last_correlation.alerts_processed} alerts → {status.last_correlation.incident_count} incidents
          </p>
        </div>
      )}
    </motion.div>
  );
}
