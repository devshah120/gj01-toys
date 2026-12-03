import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';
import { spring } from '@/lib/motion';

const MOTION: Record<'right' | 'left' | 'center' | 'top', Variants> = {
  right: { hidden: { x: '105%' }, show: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 32 } }, exit: { x: '105%', transition: { duration: 0.22, ease: 'easeIn' } } },
  left: { hidden: { x: '-105%' }, show: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 32 } }, exit: { x: '-105%', transition: { duration: 0.22, ease: 'easeIn' } } },
  top: { hidden: { y: '-60%', opacity: 0 }, show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 30 } }, exit: { y: '-40%', opacity: 0, transition: { duration: 0.2 } } },
  center: { hidden: { opacity: 0, scale: 0.86, y: 40 }, show: { opacity: 1, scale: 1, y: 0, transition: spring }, exit: { opacity: 0, scale: 0.94, transition: { duration: 0.16 } } },
};
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** Accessible dialog shell: scrim, focus trap, Escape, scroll lock, focus restore. */
export function Overlay({ open, onClose, label, from = 'center', className, children }: { open: boolean; onClose: () => void; label: string; from?: keyof typeof MOTION; className?: string; children: ReactNode }) {
  return createPortal(
    <AnimatePresence>{open && <Panel key="p" {...{ onClose, label, from, className }}>{children}</Panel>}</AnimatePresence>,
    document.body,
  );
}

function Panel({ onClose, label, from, className, children }: { onClose: () => void; label: string; from: keyof typeof MOTION; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const last = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    html.style.overflow = 'hidden';
    html.style.paddingRight = `${gap}px`;
    const first = ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current;
    first?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); }
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const [a, z] = [f[0], f[f.length - 1]];
      const at = document.activeElement;
      if (e.shiftKey && (at === a || at === ref.current)) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      html.style.overflow = '';
      html.style.paddingRight = '';
      last?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div className="fixed inset-0 z-50">
      <motion.div className="absolute inset-0 bg-teal-deep/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <div className={cn('pointer-events-none absolute inset-0 flex', from === 'center' && 'items-end justify-center sm:items-center sm:p-6', from === 'right' && 'justify-end', from === 'top' && 'items-start')}>
        <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} variants={MOTION[from!]} initial="hidden" animate="show" exit="exit" className={cn('pointer-events-auto outline-none', className)}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
