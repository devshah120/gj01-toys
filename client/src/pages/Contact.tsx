import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import { contactSchema } from '@shared/validation';
import { backend, isDemo } from '@/services';
import { bouncy } from '@/lib/motion';
import { useSeo } from '@/lib/useSeo';
import { useZodForm } from '@/lib/useZodForm';
import { CONTACT } from '@/components/layout/nav';
import { Button } from '@/components/ui/Button';
import { Field, Select, Textarea } from '@/components/ui/Form';
import { PageTop } from '@/components/ui/PageTop';

const TOPICS = ['An order I placed', 'Help choosing a toy', 'A return or a problem', 'Bulk or party orders', 'Something else'];

export default function Contact() {
  useSeo('Contact us', 'Questions about an order or a toy? Send us a message.');
  const m = useMutation({ mutationFn: backend.contact.send });
  const { register, handleSubmit, err, fail, reset } = useZodForm(contactSchema, { name: '', email: '', topic: '', message: '' });
  const ways = [[Mail, CONTACT.email, `mailto:${CONTACT.email}`], [Phone, CONTACT.phone, `tel:${CONTACT.phone.replace(/\s/g, '')}`], [MapPin, CONTACT.address, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`]] as const;
  return (
    <>
      <PageTop tone="coral" edge="scallop" title="Come and say hello" text="Lost a wheel? Choosing for a niece you have met twice? Tell us everything." crumbs={[['Contact']]}
        art={<motion.img initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }} src="/media/kids/firefighter.webp" alt="A girl dressed as a firefighter calling through a toy megaphone" className="relative z-[2] -mb-[4.5rem] h-72 justify-self-center object-contain sm:h-96" />} />
      <div className="wrap grid items-start gap-10 pt-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <ul className="grid gap-4">
          {ways.map(([I, t, href], i) => <li key={t}><a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="group flex items-center gap-5 rounded-full py-2 pr-6 text-lg font-extrabold break-words transition hover:bg-white"><span className={`grid size-18 shrink-0 place-items-center transition-transform duration-500 group-hover:rotate-12 ${['bg-lime', 'bg-sun', 'bg-sky'][i]}`} style={{ clipPath: 'url(#s-cookie)' }}><I className="size-7" strokeWidth={2.6} aria-hidden /></span>{t}</a></li>)}
        </ul>
        <div className="rounded-[2.75rem] bg-white p-6 sm:p-10">
          {m.isSuccess ? (
            <motion.div role="status" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={bouncy} className="py-14 text-center"><span className="mx-auto grid size-24 place-items-center bg-lime" style={{ clipPath: 'url(#s-flower)' }}><Check className="size-11" strokeWidth={4} aria-hidden /></span><h2 className="display-md mt-6 text-teal">Message received</h2><p className="mt-2 mb-7 text-ink-2">{isDemo ? 'Demo shop: your message was saved in this browser and not sent to anyone.' : 'Thank you. We will reply to your email as soon as we can.'}</p><Button variant="ghost" onClick={() => { m.reset(); reset(); }}>Send another</Button></motion.div>
          ) : (
            <form noValidate className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit((v) => m.mutate(v, { onError: fail }))}>
              <Field label="Your name" autoComplete="name" {...register('name')} error={err('name')} />
              <Field label="Email" type="email" inputMode="email" autoComplete="email" {...register('email')} error={err('email')} />
              <Select label="What is it about?" className="sm:col-span-2" {...register('topic')} error={err('topic')}><option value="">Choose a topic</option>{TOPICS.map((t) => <option key={t}>{t}</option>)}</Select>
              <Textarea label="Message" className="sm:col-span-2" hint="If it is about an order, include the order number" {...register('message')} error={err('message')} />
              {err('root') && <p role="alert" className="rounded-2xl bg-coral-soft p-4 font-bold text-coral-deep sm:col-span-2">{err('root')}</p>}
              <Button type="submit" size="lg" loading={m.isPending} className="sm:col-span-2 sm:justify-self-start">Send message</Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
