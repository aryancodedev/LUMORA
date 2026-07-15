// =============================================================================
// Pipeline Animations — AI Pipeline step visualizer
// =============================================================================

import type { Variants } from 'framer-motion';

export const pipelineContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.3,
    },
  },
};

export const pipelineStepVariants: Variants = {
  initial: {
    opacity: 0.3,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1],
    },
  },
  active: {
    opacity: 1,
    scale: 1.02,
    transition: {
      duration: 0.3,
      ease: [0.4, 0, 0.2, 1],
    },
  },
  complete: {
    opacity: 1,
    scale: 1,
  },
};

export const pipelineConnectorVariants: Variants = {
  initial: {
    scaleX: 0,
    originX: 0,
  },
  animate: {
    scaleX: 1,
    transition: {
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

export const PIPELINE_STEPS = [
  { id: 'dedup', label: 'Deduplication', icon: 'Filter' },
  { id: 'embed', label: 'Embedding', icon: 'Brain' },
  { id: 'score', label: 'Scoring', icon: 'Target' },
  { id: 'fuse', label: 'Fusion', icon: 'Merge' },
  { id: 'cluster', label: 'Clustering', icon: 'Network' },
  { id: 'root', label: 'Root Cause', icon: 'Search' },
  { id: 'summary', label: 'Summarize', icon: 'FileText' },
] as const;
