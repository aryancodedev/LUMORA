import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface NoiseAnalysisProps {
  clusteredCount: number;
  noiseCount: number;
}

export function NoiseAnalysis({ clusteredCount, noiseCount }: NoiseAnalysisProps) {
  const data = [
    { name: 'Correlated (Actionable)', value: clusteredCount },
    { name: 'Filtered Noise (Background)', value: noiseCount },
  ];

  const COLORS = ['hsl(263, 70%, 60%)', 'hsl(220, 15%, 25%)'];

  const total = clusteredCount + noiseCount;
  const reductionPct = total > 0 ? Math.round((noiseCount / total) * 100) : 0;

  return (
    <div className="surface p-4 flex flex-col justify-between">
      <div>
        <h4 className="text-[13px] font-medium text-text-primary mb-1">
          Noise Reduction Analysis
        </h4>
        <p className="text-[11px] text-text-tertiary">
          Visualizing raw alerts clustered into high-context incidents versus background noise.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 py-3">
        <div className="relative w-36 h-36 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={36}
                outerRadius={52}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(220, 25%, 12%)',
                  border: '1px solid hsl(220, 15%, 18%)',
                  borderRadius: '6px',
                  fontSize: '11px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-text-primary tabular-nums">{reductionPct}%</span>
            <span className="text-[9px] text-text-tertiary uppercase tracking-wider">Filtered</span>
          </div>
        </div>

        <div className="space-y-2.5 text-[12px] flex-1">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded bg-accent-purple" />
              <span className="text-text-secondary">Correlated Alerts</span>
            </div>
            <span className="font-semibold text-text-primary tabular-nums">{clusteredCount}</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded bg-border-hover" />
              <span className="text-text-secondary">Background Noise</span>
            </div>
            <span className="font-semibold text-text-primary tabular-nums">{noiseCount}</span>
          </div>
          <div className="pt-2 border-t border-border-primary flex justify-between items-center text-text-tertiary">
            <span>Total Log Ingestion</span>
            <span className="font-semibold text-text-primary tabular-nums">{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
