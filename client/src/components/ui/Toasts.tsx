import { AnimatePresence, motion } from 'framer-motion';
import { Check, CircleAlert, Heart } from 'lucide-react';
import { useUi } from '@/store/ui';
import { bouncy } from '@/lib/motion';
import { cn } from '@/lib/utils';

export function Toasts() {
  const { toasts, dismiss } = useUi();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-[70] flex flex-col items-center gap-3 lg:bottom-8">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 40, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }} transition={bouncy}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full bg-ink py-2 pr-5 pl-2 text-[0.97rem] font-bold text-white shadow-lift">
            {t.image ? <img src={t.image} alt="" className="size-10 rounded-full bg-cream object-contain p-1" />
              : <span className={cn('grid size-10 shrink-0 place-items-center rounded-full text-ink', { good: 'bg-lime', info: 'bg-sun', bad: 'bg-coral' }[t.tone])}>{t.tone === 'good' ? <Check className="size-5" strokeWidth={3.5} /> : t.tone === 'info' ? <Heart className="size-5" strokeWidth={3} /> : <CircleAlert className="size-5" strokeWidth={3} />}</span>}
            <span>{t.text}</span>
            {t.action && <button type="button" onClick={() => { t.action!.run(); dismiss(t.id); }} className="on-dark -my-1 -mr-2 min-h-10 rounded-full px-3 font-black text-sun underline decoration-2 underline-offset-4">{t.action.label}</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
