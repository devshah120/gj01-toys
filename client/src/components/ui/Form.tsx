import { useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Base { label: string; error?: string; hint?: string; className?: string; optional?: boolean }

function Wrap({ id, label, error, hint, className, optional, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[0.95rem] font-extrabold">{label}{optional && <span className="font-semibold text-ink-2"> (optional)</span>}</label>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p key="e" id={`${id}-e`} role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-coral-deep"><CircleAlert className="size-4 shrink-0" aria-hidden />{error}</motion.p>
        ) : hint ? <p id={`${id}-h`} className="mt-1.5 text-sm text-ink-2">{hint}</p> : null}
      </AnimatePresence>
    </div>
  );
}
const aria = (id: string, { error, hint }: Base) => ({ id, 'aria-invalid': !!error || undefined, 'aria-describedby': error ? `${id}-e` : hint ? `${id}-h` : undefined });

export function Field({ label, error, hint, className, optional, type, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [show, setShow] = useState(false);
  const pw = type === 'password';
  return (
    <Wrap {...{ id, label, error, hint, className, optional }}>
      <div className="relative">
        <input {...rest} {...aria(id, { label, error, hint })} type={pw && show ? 'text' : type} className={cn('field', pw && 'pr-14')} />
        {pw && <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-ink-2 hover:text-ink">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>}
      </div>
    </Wrap>
  );
}
export function Select({ label, error, hint, className, optional, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return <Wrap {...{ id, label, error, hint, className, optional }}><select {...rest} {...aria(id, { label, error, hint })} className="field">{children}</select></Wrap>;
}
export function Textarea({ label, error, hint, className, optional, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <Wrap {...{ id, label, error, hint, className, optional }}><textarea rows={5} {...rest} {...aria(id, { label, error, hint })} className="field resize-y" /></Wrap>;
}
