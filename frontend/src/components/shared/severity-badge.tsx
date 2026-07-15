// =============================================================================
// Severity Badge — Color-coded severity indicator
// =============================================================================

import { cn } from '@/lib/utils';
import { getSeverityConfig } from '@/lib/utils';
import type { Severity } from '@/types';

interface SeverityBadgeProps {
  severity: Severity | string;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export function SeverityBadge({
  severity,
  size = 'sm',
  showDot = true,
  className,
}: SeverityBadgeProps) {
  const config = getSeverityConfig(severity);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        config.className,
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      {showDot && (
        <span className={cn('w-1.5 h-1.5 rounded-full', config.dotColor)} />
      )}
      {config.label}
    </span>
  );
}
