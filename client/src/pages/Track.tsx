import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { trackSchema } from '@shared/validation';
import { backend, isDemo } from '@/services';
import { useSeo } from '@/lib/useSeo';
import { useZodForm } from '@/lib/useZodForm';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Form';
import { PageTop } from '@/components/ui/PageTop';

export default function Track() {
  useSeo('Track your order', 'See where your toys are.');
  const go = useNavigate();
  const qc = useQueryClient();
  const { register, handleSubmit, err, fail, formState } = useZodForm(trackSchema, { number: '', email: '' });
  return (
    <>
      <PageTop tone="sky" edge="wave" title="Where are my toys?" text="Pop in your order number and we will find the auto." crumbs={[['Track order']]} />
      <div className="wrap"><div className="mx-auto max-w-2xl">
        <div className="relative h-20 overflow-hidden" aria-hidden><motion.img src="/media/scenes/auto-side.webp" alt="" className="absolute bottom-1 w-24 -translate-x-1/2" initial={{ left: '-15%' }} animate={{ left: formState.isSubmitting ? '115%' : '50%' }} transition={{ type: 'spring', stiffness: 40, damping: 12 }} /><div className="absolute inset-x-0 bottom-0 border-b-4 border-dashed border-ink/25" /></div>
        <form noValidate className="mt-8 grid gap-5 rounded-[2.5rem] bg-white p-6 sm:p-10" onSubmit={handleSubmit(async (v) => { try { const o = await backend.orders.track(v); qc.setQueryData(['order', o.id], o); go(`/order/${o.id}${o.key ? `?key=${o.key}` : ''}`); } catch (e) { fail(e); } })}>
          <Field label="Order number" placeholder="GJ01-123456" autoCapitalize="characters" autoComplete="off" {...register('number')} error={err('number')} />
          <Field label="Email used for the order" type="email" inputMode="email" autoComplete="email" {...register('email')} error={err('email')} />
          {err('root') && <p role="alert" className="rounded-2xl bg-coral-soft p-4 font-bold text-coral-deep">{err('root')}</p>}
          <Button type="submit" size="lg" loading={formState.isSubmitting}>Find my order</Button>
          {isDemo && <p className="text-sm text-ink-2">Demo shop: only orders placed in this browser can be found.</p>}
        </form>
      </div></div>
    </>
  );
}
