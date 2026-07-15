import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { IncidentList } from '@/components/incidents/incident-list';
import { IncidentDetail } from '@/components/incidents/incident-detail';
import { EmptyState } from '@/components/shared/empty-state';
import { pageVariants } from '@/animations/page-transitions';
import { ShieldAlert } from 'lucide-react';

// Mock data — will be replaced with API hooks
import { MOCK_CORRELATION_RESULT } from '@/mock/correlation-result';
import type { Incident } from '@/types';

export default function IncidentsPage() {
  const [incidents] = useState<Incident[]>(MOCK_CORRELATION_RESULT.incidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(incidents[0] || null);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="h-[calc(100vh-80px)] flex flex-col"
    >
      <PageHeader
        title="Correlated Incidents"
        subtitle="Review density-clustered and summarized incidents"
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-0">
        {/* Left column: List of incidents */}
        <div className="lg:col-span-1 flex flex-col h-full min-h-0">
          <IncidentList
            incidents={incidents}
            selectedId={selectedIncident?.id}
            onSelect={setSelectedIncident}
          />
        </div>

        {/* Right column: Incident Details */}
        <div className="lg:col-span-2 h-full min-h-0">
          {selectedIncident ? (
            <IncidentDetail incident={selectedIncident} />
          ) : (
            <div className="surface flex items-center justify-center h-full">
              <EmptyState
                icon={ShieldAlert}
                title="No Incident Selected"
                description="Select an incident from the list to view its executive summary, blast radius, timeline, and mitigation actions."
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
