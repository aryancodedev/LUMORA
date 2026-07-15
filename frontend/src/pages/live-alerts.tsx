import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { AlertUpload } from '@/components/alerts/alert-upload';
import { AlertFilters } from '@/components/alerts/alert-filters';
import { WeightControls } from '@/components/correlation/weight-controls';
import { PipelineVisualizer } from '@/components/correlation/pipeline-visualizer';
import { SplitView } from '@/components/correlation/split-view';
import { pageVariants } from '@/animations/page-transitions';
import { Sparkles, Play, ShieldAlert } from 'lucide-react';
import type { Alert, Incident, FusionWeights } from '@/types';

// Mock data
import { MOCK_ALERTS } from '@/mock/alerts';
import { MOCK_CORRELATION_RESULT } from '@/mock/correlation-result';

export default function LiveAlertsPage() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [weights, setWeights] = useState<FusionWeights>({
    temporal: 0.3,
    semantic: 0.5,
    topological: 0.2,
  });

  const [activeStep, setActiveStep] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogUpload = (text: string) => {
    // Basic parser for mock presentation
    setAlerts(MOCK_ALERTS);
    setFilteredAlerts(MOCK_ALERTS);
  };

  const handleCorrelate = async () => {
    setIsLoading(true);
    setIncidents([]);

    // Stagger pipeline animation steps
    const steps = ['dedup', 'embed', 'score', 'fuse', 'cluster', 'root', 'summary'];
    for (const step of steps) {
      setActiveStep(step);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    setIncidents(MOCK_CORRELATION_RESULT.incidents);
    setActiveStep(undefined);
    setIsLoading(false);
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
        title="Live Alert Log stream & Correlation Lab"
        subtitle="Upload logs, adjust signal weights, and trigger correlation pipelines"
        actions={
          <button
            onClick={handleCorrelate}
            disabled={isLoading || alerts.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold text-white bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 disabled:pointer-events-none transition-colors shadow-glow-blue glow-blue"
          >
            <Play className="w-4 h-4 fill-white" />
            Correlate Alerts
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column: Upload & filter */}
        <div className="space-y-4">
          <AlertUpload onUpload={handleLogUpload} isLoading={isLoading} />
          <WeightControls weights={weights} onChange={setWeights} />
        </div>

        {/* Right 2 columns: Pipeline status & filters */}
        <div className="lg:col-span-2 space-y-4">
          <PipelineVisualizer activeStep={activeStep} />
          <AlertFilters alerts={alerts} onFilterChange={setFilteredAlerts} />
        </div>
      </div>

      {/* Split view: Alerts and incidents */}
      <SplitView
        alerts={filteredAlerts}
        incidents={incidents}
        onSelectIncident={(inc) => navigate(`/incidents`)}
      />
    </motion.div>
  );
}
