import { useState, useMemo } from 'react';
import type { Severity, Alert } from '@/types';

interface AlertFiltersProps {
  alerts: Alert[];
  onFilterChange: (filtered: Alert[]) => void;
}

export function AlertFilters({ alerts, onFilterChange }: AlertFiltersProps) {
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');

  const services = useMemo(() => {
    const list = new Set(alerts.map((a) => a.service).filter(Boolean));
    return Array.from(list).sort();
  }, [alerts]);

  const applyFilters = (sev: Severity | 'all', serv: string) => {
    let result = [...alerts];
    if (sev !== 'all') {
      result = result.filter((a) => a.severity === sev);
    }
    if (serv !== 'all') {
      result = result.filter((a) => a.service === serv);
    }
    onFilterChange(result);
  };

  return (
    <div className="surface p-4 flex flex-wrap gap-4 items-center">
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
          Severity Filter
        </label>
        <select
          value={severityFilter}
          onChange={(e) => {
            const val = e.target.value as Severity | 'all';
            setSeverityFilter(val);
            applyFilters(val, serviceFilter);
          }}
          className="h-8.5 px-2.5 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary focus:outline-none focus:border-accent-blue"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
          Service Filter
        </label>
        <select
          value={serviceFilter}
          onChange={(e) => {
            const val = e.target.value;
            setServiceFilter(val);
            applyFilters(severityFilter, val);
          }}
          className="h-8.5 px-2.5 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary focus:outline-none focus:border-accent-blue"
        >
          <option value="all">All Services</option>
          {services.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
