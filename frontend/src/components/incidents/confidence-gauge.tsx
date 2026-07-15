import { cn } from '@/lib/utils';

interface ConfidenceGaugeProps {
  value: number;
  className?: string;
}

export function ConfidenceGauge({ value, className }: ConfidenceGaugeProps) {
  const pct = Math.round(value * 100);
  const strokeDashoffset = 113 - (113 * pct) / 100;

  // Determine color theme
  let strokeColor = 'stroke-success';
  let textColor = 'text-success';
  if (value < 0.6) {
    strokeColor = 'stroke-severity-critical';
    textColor = 'text-severity-critical';
  } else if (value < 0.8) {
    strokeColor = 'stroke-severity-warning';
    textColor = 'text-severity-warning';
  }

  return (
    <div className={cn('flex flex-col items-center justify-center p-3 surface', className)}>
      <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary mb-2">
        Confidence Score
      </span>
      <div className="relative w-18 h-18">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 44 44">
          <circle
            cx="22"
            cy="22"
            r="18"
            className="stroke-border-primary fill-none"
            strokeWidth="3.5"
          />
          <circle
            cx="22"
            cy="22"
            r="18"
            className={cn('fill-none transition-all duration-500 ease-out', strokeColor)}
            strokeWidth="3.5"
            strokeDasharray="113"
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-sm font-semibold tabular-nums', textColor)}>
            {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
