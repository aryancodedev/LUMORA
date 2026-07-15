import { Compass, GitMerge } from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils';
import { SeverityBadge } from '@/components/shared/severity-badge';
import type { TimelineEntry } from '@/types';

interface IncidentTimelineProps {
  timeline: TimelineEntry[];
}

export function IncidentTimeline({ timeline }: IncidentTimelineProps) {
  return (
    <div className="surface p-4">
      <h4 className="text-[13px] font-medium text-text-primary mb-4">
        Incident Event Chronology
      </h4>
      <div className="relative border-l border-border-primary ml-3 pl-5 space-y-5">
        {timeline.map((entry, index) => {
          return (
            <div key={index} className="relative">
              {/* Timeline marker */}
              <div
                className={cn(
                  'absolute -left-[26px] top-1 w-3 h-3 rounded-full border border-bg-elevated flex items-center justify-center',
                  entry.is_root_cause
                    ? 'bg-accent-blue scale-125 ring-2 ring-accent-blue/20'
                    : entry.severity === 'critical'
                    ? 'bg-severity-critical'
                    : entry.severity === 'warning'
                    ? 'bg-severity-warning'
                    : 'bg-severity-info'
                )}
              >
                {entry.is_root_cause && <Compass className="w-1.5 h-1.5 text-white" />}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-medium text-text-tertiary tabular-nums">
                    {formatDateTime(entry.timestamp)}
                  </span>
                  <span className="text-[11px] font-semibold text-text-secondary bg-bg-surface px-1.5 py-0.5 rounded border border-border-primary">
                    {entry.service}
                  </span>
                  <span className="text-[11px] text-text-tertiary font-mono">
                    {entry.host}
                  </span>
                  {entry.is_root_cause && (
                    <span className="text-[9px] font-semibold tracking-wider text-accent-blue bg-accent-blue/15 border border-accent-blue/25 px-1.5 py-0.5 rounded uppercase">
                      Detected Root Cause
                    </span>
                  )}
                </div>
                <SeverityBadge severity={entry.severity} size="sm" showDot={false} />
              </div>

              <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
                {entry.message}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
