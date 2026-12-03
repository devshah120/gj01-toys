import type { Transition, Variants } from 'framer-motion';

/** One rhythm for the whole site. */
export const spring: Transition = { type: 'spring', stiffness: 260, damping: 22 };
export const bouncy: Transition = { type: 'spring', stiffness: 380, damping: 17 };
export const glide: Transition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] };
export const quick: Transition = { duration: 0.2, ease: [0.22, 1, 0.36, 1] };

export const stagger = (gap = 0.06, delay = 0): Variants => ({ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } });
export const riseIn: Variants = { hidden: { opacity: 0, y: 34 }, show: { opacity: 1, y: 0, transition: spring } };
export const popIn: Variants = { hidden: { opacity: 0, scale: 0.7, rotate: -5 }, show: { opacity: 1, scale: 1, rotate: 0, transition: bouncy } };
export const inView = { once: true, margin: '0px 0px -12% 0px' } as const;
