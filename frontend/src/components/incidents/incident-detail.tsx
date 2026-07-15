import { useState } from 'react';
import { Compass, CheckSquare, Activity, Cpu, FileText } from 'lucide-react';
import { ConfidenceGauge } from './confidence-gauge';
import { CorrelationEvidence } from './correlation-evidence';
import { IncidentTimeline } from './incident-timeline';
import { BlastRadius } from './blast-radius';
import { SeverityBadge } from '@/components/shared/severity-badge';
import { formatPercent, formatTime, truncate } from '@/lib/utils';
import type { Incident } from '@/types';

interface IncidentDetailProps {
  incident: Incident;
}

export function IncidentDetail({ incident }: IncidentDetailProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'topology'>('overview');
  const dominantSeverity = Object.entries(incident.severity_distribution)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'info';

  return (
    <div className="surface p-5 space-y-5 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-primary pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-lg font-bold text-text-primary">{incident.id}</h2>
            <SeverityBadge severity={dominantSeverity} size="md" />
          </div>
          <p className="text-[12px] text-text-tertiary">
            Root Cause: <span className="font-semibold text-text-secondary">{incident.root_cause.service}</span> on <span className="font-mono">{incident.root_cause.host}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] text-text-tertiary uppercase tracking-wider block">Hours Saved</span>
            <span className="text-md font-bold text-success tabular-nums">+{incident.report.duration_seconds > 0 ? incident.engineer_hours_saved.toFixed(1) : '1.0'}h</span>
          </div>
          <div className="w-[1px] h-8 bg-border-primary" />
          <div className="text-right">
            <span className="text-[11px] text-text-tertiary uppercase tracking-wider block">Cohesion</span>
            <span className="text-md font-bold text-text-primary tabular-nums">{formatPercent(incident.confidence)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-primary gap-1">
        {(['overview', 'timeline', 'topology'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all capitalize -mb-[1px] ${
              activeTab === tab
                ? 'border-accent-blue text-accent-blue'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Executive Summary & LLM details */}
          <div className="surface p-4 space-y-3.5">
            <div className="flex items-center gap-2 text-text-primary text-[13px] font-semibold">
              <FileText className="w-4.5 h-4.5 text-accent-blue" />
              <span>Incident Executive Summary</span>
            </div>
            <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
              {incident.report.executive_summary || incident.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Impact Assessment */}
            <div className="surface p-4 space-y-3">
              <div className="flex items-center gap-2 text-text-primary text-[13px] font-semibold">
                <Activity className="w-4.5 h-4.5 text-accent-cyan" />
                <span>Impact Assessment</span>
              </div>
              <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
                {incident.report.impact_assessment || `Impacts ${incident.alert_count} alerts across services: ${incident.services_affected.join(', ')}.`}
              </p>
            </div>

            {/* Root Cause Analysis */}
            <div className="surface p-4 space-y-3">
              <div className="flex items-center gap-2 text-text-primary text-[13px] font-semibold">
                <Compass className="w-4.5 h-4.5 text-severity-critical" />
                <span>Root Cause Analysis</span>
              </div>
              <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
                {incident.report.root_cause_analysis || `The incident began with alert: "${incident.root_cause.message}".`}
              </p>
            </div>
          </div>

          {/* Recommended Actions */}
          {incident.report.recommended_actions.length > 0 && (
            <div className="surface p-4 space-y-3">
              <div className="flex items-center gap-2 text-text-primary text-[13px] font-semibold">
                <CheckSquare className="w-4.5 h-4.5 text-success" />
                <span>Recommended Mitigation Actions</span>
              </div>
              <ul className="space-y-2 text-[13px] text-text-secondary">
                {incident.report.recommended_actions.map((act, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="font-semibold text-accent-blue select-none">{index + 1}.</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Evidence */}
          <CorrelationEvidence evidence={incident.report.correlation_evidence} />
        </div>
      )}

      {activeTab === 'timeline' && (
        <IncidentTimeline timeline={incident.report.timeline} />
      )}

      {activeTab === 'topology' && (
        <div className="space-y-4">
          <BlastRadius blastRadius={incident.report.blast_radius} />
        </div>
      )}
    </div>
  );
}
