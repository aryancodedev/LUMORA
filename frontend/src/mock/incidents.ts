// =============================================================================
// Mock Incidents — Sample correlated incident data with full reports
// =============================================================================

import type { Incident } from '@/types';
import { MOCK_ALERTS } from './alerts';

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'INC-001',
    alerts: MOCK_ALERTS.slice(0, 5),
    alert_count: 47,
    root_cause: MOCK_ALERTS[1],
    summary: 'Critical APP failure cascade on Rack R04 Midplane M1 triggered by a machine check interrupt parity error on node card N4. The initial KERNEL-level hardware fault propagated to 47 downstream alerts across APP, KERNEL, and MONITOR components within a 2-minute window.',
    confidence: 0.912,
    services_affected: ['APP', 'KERNEL', 'MONITOR'],
    severity_distribution: { critical: 12, warning: 25, info: 10 },
    engineer_hours_saved: 1.6,
    ground_truth_group: 'INC-001',
    report: {
      executive_summary: 'A critical hardware failure originating from a machine check interrupt on node R04-M1-N4 triggered a cascade of 47 correlated alerts across APP, KERNEL, and MONITOR services. The root cause is a parity error in the node card memory subsystem, leading to downstream application I/O failures and link card communication errors.',
      impact_assessment: '3 services affected (APP, KERNEL, MONITOR). 12 critical alerts, 25 warnings, 10 informational. Blast radius spans 2 node cards on Midplane M1 of Rack R04. Estimated 1.6 engineer hours saved through automated correlation.',
      root_cause_analysis: 'The cascade originated from node R04-M1-N4 at 18:34:03 with a machine check interrupt reporting an address parity error. This hardware-level fault caused the ciod service to lose its control stream connection, triggering APP recovery procedures on N4 and propagating torus communication failures to adjacent node card N3.',
      recommended_actions: [
        'Immediately isolate node card R04-M1-N4 from the compute partition',
        'Run comprehensive memory diagnostics on the affected node card',
        'Check parity error rates on adjacent node cards in Midplane M1',
        'Review link card firmware version for known parity-related bugs',
        'Schedule preventive maintenance for Rack R04 Midplane M1',
      ],
      timeline: [
        { timestamp: '2005-06-03T18:34:02.779776', severity: 'critical', service: 'APP', host: 'R04-M1-N4', message: 'ciod: failed to read message header on control stream', is_root_cause: false },
        { timestamp: '2005-06-03T18:34:03.125000', severity: 'critical', service: 'KERNEL', host: 'R04-M1-N4', message: 'kernel: machine check interrupt. address parity error', is_root_cause: true },
        { timestamp: '2005-06-03T18:34:04.550000', severity: 'critical', service: 'APP', host: 'R04-M1-N3', message: 'ciod: Error reading message prefix on CioStream socket', is_root_cause: false },
        { timestamp: '2005-06-03T18:34:05.000000', severity: 'warning', service: 'MONITOR', host: 'R04-M1-N4', message: 'Link card error detected. Retrying operation.', is_root_cause: false },
        { timestamp: '2005-06-03T18:35:01.200000', severity: 'critical', service: 'KERNEL', host: 'R04-M1-N3', message: 'kernel: double-hummer alignment exception', is_root_cause: false },
      ],
      correlation_evidence: {
        avg_temporal_score: 0.847,
        avg_semantic_score: 0.723,
        avg_topological_score: 0.912,
        fusion_score: 0.803,
        explanation: 'Temporal=85% (alerts close in time), Semantic=72% (similar message text), Topological=91% (same physical location)',
      },
      blast_radius: {
        'R04': ['M1-N4', 'M1-N3'],
      },
      duration_seconds: 59.22,
      generated_by: 'gemini',
    },
    time_range_start: '2005-06-03T18:34:02.779776',
    time_range_end: '2005-06-03T18:35:01.200000',
    noise_reduction_pct: 92.3,
    cost_saved_usd: 240,
  },
  {
    id: 'INC-002',
    alerts: MOCK_ALERTS.slice(5, 10),
    alert_count: 23,
    root_cause: MOCK_ALERTS[7],
    summary: 'Floating point exception in Rack R02 tree network handler caused cascading application failures across Midplane M0. The KERNEL-level floating point error propagated to APP service signal handlers and directory access failures.',
    confidence: 0.845,
    services_affected: ['APP', 'KERNEL', 'MONITOR'],
    severity_distribution: { critical: 5, warning: 12, info: 6 },
    engineer_hours_saved: 0.8,
    ground_truth_group: 'INC-002',
    report: {
      executive_summary: 'A floating point exception in the tree network handler on node R02-M0-N1 initiated a cascade of 23 alerts. The root cause is a KERNEL-level floating point processing error that disrupted inter-node communication and triggered application-level failures.',
      impact_assessment: '3 services affected. 5 critical alerts, 12 warnings, 6 informational. Blast radius spans 2 node cards on Midplane M0 of Rack R02.',
      root_cause_analysis: 'The floating point exception at R02-M0-N1 caused the tree network handler to fail, disrupting collective communication operations. Applications running on the affected nodes received signal 11 (SIGSEGV) and dumped core.',
      recommended_actions: [
        'Check floating point unit diagnostics on R02-M0-N1',
        'Review tree network routing tables for Midplane M0',
        'Restart affected application partitions after hardware verification',
      ],
      timeline: [
        { timestamp: '2005-06-03T18:35:12.000000', severity: 'warning', service: 'APP', host: 'R02-M0-N1', message: 'ciod: Received signal 11, dumping core', is_root_cause: false },
        { timestamp: '2005-06-03T18:36:00.000000', severity: 'critical', service: 'KERNEL', host: 'R02-M0-N1', message: 'kernel: floating point exception in tree network handler', is_root_cause: true },
        { timestamp: '2005-06-03T18:36:15.000000', severity: 'warning', service: 'APP', host: 'R02-M0-N2', message: 'ciod: LOGIN chdir failed: No such file or directory', is_root_cause: false },
      ],
      correlation_evidence: {
        avg_temporal_score: 0.791,
        avg_semantic_score: 0.654,
        avg_topological_score: 0.856,
        fusion_score: 0.745,
        explanation: 'Temporal=79% (alerts close in time), Semantic=65% (similar message text), Topological=86% (same physical location)',
      },
      blast_radius: {
        'R02': ['M0-N1', 'M0-N2'],
      },
      duration_seconds: 93.0,
      generated_by: 'gemini',
    },
    time_range_start: '2005-06-03T18:35:12.000000',
    time_range_end: '2005-06-03T18:36:45.000000',
    noise_reduction_pct: 88.5,
    cost_saved_usd: 120,
  },
];
