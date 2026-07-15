import { AlertTable } from '@/components/alerts/alert-table';
import { IncidentCard } from '@/components/incidents/incident-card';
import type { Alert, Incident } from '@/types';

interface SplitViewProps {
  alerts: Alert[];
  incidents: Incident[];
  onSelectIncident: (incident: Incident) => void;
}

export function SplitView({ alerts, incidents, onSelectIncident }: SplitViewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left panel: Raw alerts stream */}
      <div className="space-y-3">
        <h4 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">
          Raw Alert Log Stream
        </h4>
        <AlertTable alerts={alerts} />
      </div>

      {/* Right panel: Correlated Incidents */}
      <div className="space-y-3">
        <h4 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">
          Correlated Actionable Incidents
        </h4>
        <div className="space-y-2 overflow-y-auto max-h-[500px] pr-1">
          {incidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onClick={() => onSelectIncident(incident)}
            />
          ))}
          {incidents.length === 0 && (
            <div className="surface p-8 text-center text-text-tertiary">
              No correlated incidents generated yet. Select a log file and run correlation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
