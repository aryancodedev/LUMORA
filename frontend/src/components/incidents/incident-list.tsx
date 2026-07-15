import { useState } from 'react';
import { Search } from 'lucide-react';
import { IncidentCard } from './incident-card';
import type { Incident } from '@/types';

interface IncidentListProps {
  incidents: Incident[];
  selectedId?: string;
  onSelect: (incident: Incident) => void;
}

export function IncidentList({ incidents, selectedId, onSelect }: IncidentListProps) {
  const [query, setQuery] = useState('');

  const filtered = incidents.filter(
    (inc) =>
      inc.id.toLowerCase().includes(query.toLowerCase()) ||
      inc.summary.toLowerCase().includes(query.toLowerCase()) ||
      inc.services_affected.some((s) => s.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
        <input
          type="text"
          placeholder="Filter incidents by ID, service, summary..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-9 pl-9 pr-3 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 transition-colors"
        />
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {filtered.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            isActive={incident.id === selectedId}
            onClick={() => onSelect(incident)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-[12px] text-text-tertiary py-8">No matching incidents found</p>
        )}
      </div>
    </div>
  );
}
