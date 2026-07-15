// =============================================================================
// Counter Animations — Animated number counting
// =============================================================================

import type { Variants } from 'framer-motion';

export const counterVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

/**
 * Spring config for animating number values.
 * Used with framer-motion's useSpring or animate.
 */
export const counterSpringConfig = {
  stiffness: 80,
  damping: 20,
  duration: 1.2,
};

/**
 * Ease curve for the counter animation — smooth deceleration.
 */
export const counterEase = [0.25, 0.1, 0.25, 1.0] as const;
