// =============================================================================
// KPI Card — Animated metric card for dashboard
// =============================================================================

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { AnimatedCounter } from '@/components/shared/animated-counter';
import { cardVariants } from '@/animations/card-animations';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  icon: LucideIcon;
  iconColor?: string;
  delta?: string;
  deltaType?: 'positive' | 'negative' | 'neutral';
  description?: string;
  className?: string;
}

export function KpiCard({
  title,
  value,
  decimals = 0,
  prefix,
  suffix,
  icon: Icon,
  iconColor = 'text-accent-blue',
  delta,
  deltaType = 'neutral',
  description,
  className,
}: KpiCardProps) {
  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="enter"
      whileHover={{
        y: -3,
        scale: 1.01,
        borderColor: 'hsla(217, 91%, 60%, 0.45)',
        boxShadow: 'var(--shadow-xl), 0 0 25px hsla(217, 91%, 60%, 0.12)',
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={cn(
        'surface p-4 flex flex-col gap-3 transition-colors duration-200 cursor-pointer',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-text-secondary uppercase tracking-wide">
          {title}
        </span>
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', `${iconColor}/10`.replace('text-', 'bg-'))}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <AnimatedCounter
          value={value}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
          className="text-2xl font-bold text-text-primary"
        />
        {delta && (
          <span
            className={cn(
              'text-[11px] font-medium mb-1 px-1.5 py-0.5 rounded',
              deltaType === 'positive' && 'text-emerald-400 bg-emerald-500/10',
              deltaType === 'negative' && 'text-red-400 bg-red-500/10',
              deltaType === 'neutral' && 'text-text-tertiary bg-bg-surface'
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {description && (
        <p className="text-[12px] text-text-tertiary leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
}
