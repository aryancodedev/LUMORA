import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CostSavingsProps {
  hoursSaved: number;
}

export function CostSavings({ hoursSaved }: CostSavingsProps) {
  const savingsUsd = hoursSaved * 150;

  const data = [
    { name: 'Traditional Triage', value: hoursSaved * 2, color: 'hsl(0, 84%, 60%)' },
    { name: 'Lumora Fusion', value: hoursSaved * 0.15, color: 'hsl(142, 76%, 36%)' },
  ];

  return (
    <div className="surface p-4 flex flex-col justify-between">
      <div>
        <h4 className="text-[13px] font-medium text-text-primary mb-1">
          Operational Efficiency Gains
        </h4>
        <p className="text-[11px] text-text-tertiary">
          Estimated triage duration (hours) compared to traditional manual alert triage.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 py-3">
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 15%)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 45%)' }} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 45%)' }} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220, 25%, 12%)',
                border: '1px solid hsl(220, 15%, 18%)',
                borderRadius: '6px',
                fontSize: '11px',
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="space-y-2 text-[12px] shrink-0 w-full sm:w-44 border-t sm:border-t-0 sm:border-l border-border-primary pt-3 sm:pt-0 sm:pl-4">
          <div className="text-left">
            <span className="text-[11px] text-text-tertiary block">Triage Hours Saved</span>
            <span className="text-xl font-bold text-text-primary tabular-nums">
              {(hoursSaved * 1.85).toFixed(1)}h
            </span>
          </div>
          <div className="text-left mt-2">
            <span className="text-[11px] text-text-tertiary block">Financial Savings</span>
            <span className="text-xl font-bold text-success tabular-nums">
              ${savingsUsd.toLocaleString('en-US')}
            </span>
            <span className="text-[10px] text-text-tertiary block mt-0.5">Calculated at $150/hr</span>
          </div>
        </div>
      </div>
    </div>
  );
}
