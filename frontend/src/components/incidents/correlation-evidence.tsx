import { formatPercent } from '@/lib/utils';
import type { CorrelationEvidence as EvidenceType } from '@/types';

interface CorrelationEvidenceProps {
  evidence: EvidenceType;
}

export function CorrelationEvidence({ evidence }: CorrelationEvidenceProps) {
  const signals = [
    {
      label: 'Temporal Alignment',
      value: evidence.avg_temporal_score,
      desc: 'Closeness in time of the raw alerts',
      color: 'bg-accent-blue',
    },
    {
      label: 'Semantic Similarity',
      value: evidence.avg_semantic_score,
      desc: 'Textual meaning similarity matching',
      color: 'bg-accent-purple',
    },
    {
      label: 'Topological Proximity',
      value: evidence.avg_topological_score,
      desc: 'Physical rack hierarchy distance',
      color: 'bg-accent-cyan',
    },
  ];

  return (
    <div className="surface p-4">
      <h4 className="text-[13px] font-medium text-text-primary mb-3.5">
        Correlation Evidence (Signal Fusion)
      </h4>
      <div className="space-y-4">
        {signals.map((sig) => (
          <div key={sig.label}>
            <div className="flex items-center justify-between mb-1 text-[12px]">
              <span className="font-medium text-text-secondary">{sig.label}</span>
              <span className="font-semibold text-text-primary tabular-nums">
                {formatPercent(sig.value)}
              </span>
            </div>
            <div className="w-full h-1.5 bg-bg-surface rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${sig.color}`}
                style={{ width: `${Math.max(0, Math.min(100, sig.value * 100))}%` }}
              />
            </div>
            <span className="text-[10px] text-text-tertiary block mt-0.5">{sig.desc}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3.5 border-t border-border-primary text-[11px] text-text-tertiary">
        <span className="font-medium text-text-secondary">Summary:</span> {evidence.explanation}
      </div>
    </div>
  );
}
