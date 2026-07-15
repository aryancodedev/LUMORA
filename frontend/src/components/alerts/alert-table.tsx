import { SeverityBadge } from '@/components/shared/severity-badge';
import { formatDateTime, truncate } from '@/lib/utils';
import type { Alert } from '@/types';

interface AlertTableProps {
  alerts: Alert[];
}

export function AlertTable({ alerts }: AlertTableProps) {
  return (
    <div className="surface overflow-hidden">
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-primary bg-bg-secondary text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">
              <th className="py-2.5 px-4">Timestamp</th>
              <th className="py-2.5 px-4">Severity</th>
              <th className="py-2.5 px-4">Service</th>
              <th className="py-2.5 px-4">Host</th>
              <th className="py-2.5 px-4">Message</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-primary/50 text-[13px]">
            {alerts.map((alert) => (
              <tr
                key={alert.id}
                className="hover:bg-bg-hover transition-colors duration-150"
              >
                <td className="py-2 px-4 text-text-secondary whitespace-nowrap font-mono">
                  {formatDateTime(alert.timestamp)}
                </td>
                <td className="py-2 px-4 whitespace-nowrap">
                  <SeverityBadge severity={alert.severity} size="sm" />
                </td>
                <td className="py-2 px-4 font-medium text-text-primary whitespace-nowrap">
                  {alert.service}
                </td>
                <td className="py-2 px-4 font-mono text-text-secondary whitespace-nowrap">
                  {alert.host}
                </td>
                <td className="py-2 px-4 text-text-secondary max-w-xs truncate" title={alert.message}>
                  {truncate(alert.message, 80)}
                </td>
              </tr>
            ))}
            {alerts.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-text-tertiary">
                  No alerts parsed or matching filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
