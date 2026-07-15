import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const mockTrendData = [
  { run: 'Run 1', NMI: 0.65, ARI: 0.58, Silhouette: 0.32 },
  { run: 'Run 2', NMI: 0.68, ARI: 0.61, Silhouette: 0.35 },
  { run: 'Run 3', NMI: 0.72, ARI: 0.65, Silhouette: 0.39 },
  { run: 'Run 4', NMI: 0.75, ARI: 0.67, Silhouette: 0.41 },
  { run: 'Run 5', NMI: 0.78, ARI: 0.69, Silhouette: 0.42 },
];

export function MetricsChart() {
  return (
    <div className="surface p-4">
      <h4 className="text-[13px] font-medium text-text-primary mb-4">
        AI Clustering Performance Trend (NMI / ARI / Silhouette)
      </h4>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={mockTrendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 15%)" vertical={false} />
          <XAxis dataKey="run" tick={{ fontSize: 11, fill: 'hsl(215, 15%, 45%)' }} tickLine={false} />
          <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: 'hsl(215, 15%, 45%)' }} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(220, 25%, 12%)',
              border: '1px solid hsl(220, 15%, 18%)',
              borderRadius: '6px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
          <Line type="monotone" dataKey="NMI" stroke="hsl(217, 91%, 60%)" strokeWidth={2} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey="ARI" stroke="hsl(263, 70%, 60%)" strokeWidth={2} />
          <Line type="monotone" dataKey="Silhouette" stroke="hsl(192, 91%, 56%)" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
