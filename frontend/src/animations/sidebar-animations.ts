// =============================================================================
// Sidebar Animations — Framer Motion variants
// =============================================================================

import type { Variants } from 'framer-motion';

export const sidebarVariants: Variants = {
  expanded: {
    width: 260,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  collapsed: {
    width: 64,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

export const sidebarLabelVariants: Variants = {
  expanded: {
    opacity: 1,
    x: 0,
    display: 'block',
    transition: { duration: 0.2, delay: 0.05 },
  },
  collapsed: {
    opacity: 0,
    x: -10,
    transitionEnd: { display: 'none' },
    transition: { duration: 0.1 },
  },
};

export const sidebarSectionVariants: Variants = {
  expanded: {
    opacity: 1,
    height: 'auto',
    transition: { duration: 0.2 },
  },
  collapsed: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.1 },
  },
};

export const mobileSidebarVariants: Variants = {
  open: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  closed: {
    x: '-100%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

export const overlayVariants: Variants = {
  open: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  closed: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
};
