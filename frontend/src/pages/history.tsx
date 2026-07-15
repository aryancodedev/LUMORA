import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { pageVariants } from '@/animations/page-transitions';
import { History, Eye, Trash2, ArrowRight } from 'lucide-react';
import { formatDateTime, formatPercent, formatMetric } from '@/lib/utils';
import type { CorrelationHistoryEntry } from '@/types';

export default function HistoryPage() {
  const [history, setHistory] = useState<CorrelationHistoryEntry[]>([
    {
      id: 'run-901',
      user_id: 'mock-u-101',
      alert_count: 427,
      incident_count: 12,
      noise_count: 15,
      weights_temporal: 0.3,
      weights_semantic: 0.5,
      weights_topological: 0.2,
      nmi: 0.784,
      ari: 0.692,
      silhouette: 0.423,
      created_at: '2026-07-13T14:30:00Z',
    },
    {
      id: 'run-902',
      user_id: 'mock-u-101',
      alert_count: 210,
      incident_count: 5,
      noise_count: 10,
      weights_temporal: 0.4,
      weights_semantic: 0.4,
      weights_topological: 0.2,
      nmi: 0.712,
      ari: 0.623,
      silhouette: 0.384,
      created_at: '2026-07-14T09:15:00Z',
    },
  ]);

  const handleDelete = (id: string) => {
    setHistory(history.filter((item) => item.id !== id));
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="space-y-4"
    >
      <PageHeader
        title="Correlation History Log"
        subtitle="Review logs of past alert correlation executions and tuning benchmarks"
      />

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-primary bg-bg-secondary text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">
                <th className="py-3 px-4">Run Date</th>
                <th className="py-3 px-4">Run ID</th>
                <th className="py-3 px-4">Alert Ingestion</th>
                <th className="py-3 px-4">Clusters Generated</th>
                <th className="py-3 px-4">Fusion Weights</th>
                <th className="py-3 px-4">NMI Score</th>
                <th className="py-3 px-4">ARI / Silhouette</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-primary/50 text-[13px]">
              {history.map((run) => (
                <tr
                  key={run.id}
                  className="hover:bg-bg-hover transition-colors duration-150"
                >
                  <td className="py-2.5 px-4 text-text-secondary whitespace-nowrap">
                    {formatDateTime(run.created_at)}
                  </td>
                  <td className="py-2.5 px-4 font-mono font-medium text-text-primary whitespace-nowrap">
                    {run.id}
                  </td>
                  <td className="py-2.5 px-4 text-text-secondary tabular-nums">
                    {run.alert_count} alerts
                  </td>
                  <td className="py-2.5 px-4 text-text-secondary tabular-nums">
                    {run.incident_count} incidents
                  </td>
                  <td className="py-2.5 px-4 text-text-tertiary font-mono">
                    T:{run.weights_temporal.toFixed(1)} / S:{run.weights_semantic.toFixed(1)} / P:{run.weights_topological.toFixed(1)}
                  </td>
                  <td className="py-2.5 px-4 text-accent-blue font-semibold tabular-nums">
                    {formatPercent(run.nmi)}
                  </td>
                  <td className="py-2.5 px-4 text-text-secondary font-mono text-[12px] tabular-nums">
                    {formatMetric(run.ari)} / {formatMetric(run.silhouette)}
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        className="p-1 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-surface transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(run.id)}
                        className="p-1 rounded text-text-tertiary hover:text-red-400 hover:bg-bg-surface transition-colors"
                        title="Delete run record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-tertiary">
                    No past correlation executions logged
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
