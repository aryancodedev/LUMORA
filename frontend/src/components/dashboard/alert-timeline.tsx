// =============================================================================
// Alert Timeline — Recharts severity timeline
// =============================================================================

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';
import type { Alert } from '@/types';

interface AlertTimelineProps {
  alerts: Alert[];
  className?: string;
}

interface TimelineBucket {
  time: string;
  critical: number;
  warning: number;
  info: number;
}

export function AlertTimeline({ alerts, className }: AlertTimelineProps) {
  const data = useMemo(() => {
    if (alerts.length === 0) return [];

    // Group alerts by minute
    const buckets = new Map<string, TimelineBucket>();
    for (const alert of alerts) {
      const date = new Date(alert.timestamp);
      const minute = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

      if (!buckets.has(minute)) {
        buckets.set(minute, { time: minute, critical: 0, warning: 0, info: 0 });
      }

      const bucket = buckets.get(minute)!;
      if (alert.severity === 'critical') bucket.critical++;
      else if (alert.severity === 'warning') bucket.warning++;
      else bucket.info++;
    }

    return Array.from(buckets.values()).sort((a, b) =>
      a.time.localeCompare(b.time)
    );
  }, [alerts]);

  if (data.length === 0) return null;

  return (
    <div className={cn('surface p-4', className)}>
      <h3 className="text-[13px] font-medium text-text-primary mb-4">
        Alert Volume Over Time
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradCritical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradWarning" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradInfo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(220, 15%, 15%)"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: 'hsl(215, 15%, 45%)' }}
            axisLine={{ stroke: 'hsl(220, 15%, 18%)' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'hsl(215, 15%, 45%)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(220, 25%, 12%)',
              border: '1px solid hsl(220, 15%, 18%)',
              borderRadius: '6px',
              fontSize: '12px',
              color: 'hsl(210, 40%, 96%)',
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
          />
          <Area
            type="monotone"
            dataKey="critical"
            stackId="1"
            stroke="hsl(0, 84%, 60%)"
            fill="url(#gradCritical)"
            strokeWidth={1.5}
          />
          <Area
            type="monotone"
            dataKey="warning"
            stackId="1"
            stroke="hsl(38, 92%, 50%)"
            fill="url(#gradWarning)"
            strokeWidth={1.5}
          />
          <Area
            type="monotone"
            dataKey="info"
            stackId="1"
            stroke="hsl(142, 71%, 45%)"
            fill="url(#gradInfo)"
            strokeWidth={1.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
