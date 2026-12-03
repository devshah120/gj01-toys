import { useId, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CircleAlert, LoaderCircle } from 'lucide-react';
import { backend } from '@/services';
import { cn } from '@/lib/utils';
import { bouncy } from '@/lib/motion';

export function NewsletterForm({ className, onDone, compact }: { className?: string; onDone?: () => void; compact?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [bad, setBad] = useState('');
  const m = useMutation({ mutationFn: backend.newsletter.subscribe, onSuccess: onDone, onError: (e) => setBad(e.message) });
  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false}>
        {m.isSuccess ? (
          <motion.p key="ok" role="status" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bouncy} className="flex min-h-16 items-center gap-3 rounded-full bg-white px-3 font-extrabold text-ink">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime"><Check className="size-6" strokeWidth={4} aria-hidden /></span>You are in. Watch your inbox for something fun.
          </motion.p>
        ) : (
          <motion.form key="f" noValidate exit={{ opacity: 0, scale: 0.9 }} onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setBad('Enter an email like name@example.com'); document.getElementById(id)?.focus(); return; }
            setBad(''); m.mutate(email.trim());
          }}>
            <label htmlFor={id} className={cn('mb-2 block font-extrabold', !compact && 'sr-only')}>Email address</label>
            <div className={cn('flex items-center gap-2 rounded-full bg-white p-1.5 pl-4 sm:pl-5 transition-shadow focus-within:shadow-[0_0_0_4px_var(--color-teal)]', bad && 'shadow-[0_0_0_3px_var(--color-coral-deep)]')}>
              <input id={id} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setBad(''); }} aria-invalid={!!bad} aria-describedby={bad ? `${id}-e` : undefined} placeholder="you@example.com" className={cn('min-w-0 flex-1 bg-transparent text-base font-bold text-ink outline-none', compact ? 'h-11' : 'h-13 sm:text-lg')} />
              <button type="submit" disabled={m.isPending} className={cn('flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 font-extrabold text-white transition hover:bg-teal active:scale-95 disabled:opacity-70 sm:px-7', compact ? 'h-11' : 'h-13')}>{m.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}Subscribe</button>
            </div>
            {bad && <p id={`${id}-e`} role="alert" className="mt-2 ml-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-extrabold text-coral-deep"><CircleAlert className="size-4" aria-hidden />{bad}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
