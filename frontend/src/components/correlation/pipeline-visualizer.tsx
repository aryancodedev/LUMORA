import { motion } from 'framer-motion';
import { Filter, Brain, Target, Merge, Network, Search, FileText, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  pipelineContainerVariants,
  pipelineStepVariants,
} from '@/animations/pipeline-animations';

interface PipelineVisualizerProps {
  activeStep?: string;
  className?: string;
}

const icons: Record<string, any> = {
  dedup: Filter,
  embed: Brain,
  score: Target,
  fuse: Merge,
  cluster: Network,
  root: Search,
  summary: FileText,
};

const steps = [
  { id: 'dedup', label: 'Dedup' },
  { id: 'embed', label: 'Embed' },
  { id: 'score', label: 'Score' },
  { id: 'fuse', label: 'Fuse' },
  { id: 'cluster', label: 'Cluster' },
  { id: 'root', label: 'Root Cause' },
  { id: 'summary', label: 'Summarize' },
] as const;

export function PipelineVisualizer({ activeStep, className }: PipelineVisualizerProps) {
  const activeIndex = steps.findIndex((s) => s.id === activeStep);

  return (
    <div className={cn('surface p-4 flex flex-col gap-3', className)}>
      <h4 className="text-[12px] font-medium text-text-secondary uppercase tracking-wide">
        AI Signal Correlation Pipeline
      </h4>

      <motion.div
        variants={pipelineContainerVariants}
        initial="initial"
        animate="animate"
        className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-1.5 py-2 overflow-x-auto"
      >
        {steps.map((step, idx) => {
          const Icon = icons[step.id];
          const isComplete = idx < activeIndex;
          const isActive = step.id === activeStep;

          return (
            <div key={step.id} className="flex items-center gap-1.5 shrink-0">
              <motion.div
                variants={pipelineStepVariants}
                animate={isActive ? 'active' : 'animate'}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-all duration-300',
                  isActive
                    ? 'bg-accent-blue/10 border-accent-blue text-accent-blue shadow-glow-blue glow-blue'
                    : isComplete
                    ? 'bg-success/5 border-success/30 text-success'
                    : 'bg-bg-elevated border-border-primary text-text-tertiary'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-accent-blue' : isComplete ? 'text-success' : 'text-text-tertiary')} />
                <span>{step.label}</span>
              </motion.div>

              {idx < steps.length - 1 && (
                <ChevronRight className={cn('w-3.5 h-3.5', isComplete ? 'text-success' : 'text-text-tertiary')} />
              )}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
