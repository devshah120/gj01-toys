import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { POLICY } from '@shared/pricing';
import { cn, money } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { CONTACT } from '@/components/layout/nav';
import { ButtonLink } from '@/components/ui/Button';
import { PageTop } from '@/components/ui/PageTop';

const FAQ: [string, string][] = [
  ['How much does delivery cost?', `${money(POLICY.shippingFee)} on orders below ${money(POLICY.freeShippingOver)}, and free above that. The exact amount is always shown before you order.`],
  ['Can I pay cash on delivery?', `Yes, on orders up to ${money(POLICY.codLimit)}. A handling fee of ${money(POLICY.codFee)} applies.`],
  ['Do I need an account to order?', 'No. You can check out as a guest. An account saves your addresses and keeps your orders in one place.'],
  ['How do I track my order?', 'Open Track order from the bottom of any page and enter your order number with the email you used. Signed-in customers can also see every order in their account.'],
  ['How do I pick a toy for the right age?', 'Every toy shows its recommended age on its page, and you can filter the whole shop by age. Please follow it closely for children under three, because small parts can be a choking hazard.'],
  ['What if something arrives broken?', 'Contact us with your order number and a photo. We will help you sort it out.'],
  ['Can I use more than one coupon?', 'One coupon per order. Sale prices and one coupon do work together.'],
  ['Where does my wishlist live?', 'It is saved on the device you used, so it will still be there the next time you visit from the same browser.'],
];

type Doc = { title: string; text: string; body: [string, string[]][] };
const DOCS: Record<string, Doc> = {
  'shipping-returns': { title: 'Shipping & returns', text: 'What happens after you press the button.', body: [
    ['Delivery charges', [`Orders of ${money(POLICY.freeShippingOver)} or more are delivered free. Below that, delivery costs ${money(POLICY.shippingFee)}.`, `Cash on delivery is available up to ${money(POLICY.codLimit)} and adds a ${money(POLICY.codFee)} handling fee.`]],
    ['Delivery times', ['Your order page shows each step, from packed to delivered. Delivery times depend on your PIN code and the courier.']],
    ['Damaged or wrong items', ['Please check the parcel when it arrives. If something is damaged, missing or not what you ordered, contact us with your order number and a photo.']],
    ['Returns', ['Contact us before sending anything back so we can tell you how to return it. Toys should be unused and in their original box. For hygiene reasons, baby toys and soft toys can only come back if they are faulty.']],
    ['Refunds', ['Once a return is agreed and received, the refund goes back the way you paid. Cash on delivery orders are refunded to a bank account or UPI ID that you give us.']],
  ] },
  privacy: { title: 'Privacy policy', text: 'What we keep, why we keep it, and how to make us stop.', body: [
    ['What we collect', ['When you order: your name, email, phone number, delivery address and what you bought.', 'When you create an account: your name, email and a scrambled (hashed) version of your password that we cannot read.', 'When you write to us or join the newsletter: what you typed into the form.']],
    ['What stays on your device', ['Your cart, wishlist and recently viewed toys are stored in your browser. Clearing your browser data removes them.', 'If you sign in, one cookie keeps you signed in. We do not use advertising or tracking cookies.']],
    ['Payments', ['Online payments are handled by Razorpay. Card numbers and UPI PINs go to them, never to us.']],
    ['Who sees it', ['Only the people who need it to get a parcel to you, such as the courier and the payment provider. We do not sell personal data.']],
    ['Children', ['Our toys are for children. Our shop is for grown-ups, and accounts and orders should be made by an adult.']],
    ['Your choices', [`Write to ${CONTACT.email} to see, correct or delete what we hold about you. Some order records must be kept for tax purposes.`]],
  ] },
  terms: { title: 'Terms of use', text: 'The grown-up page. We kept it short.', body: [
    ['Orders', ['An order is confirmed when you see an order number. If a toy turns out to be unavailable, we will contact you and refund anything you paid for it.']],
    ['Prices', ['Prices are in Indian rupees and include all taxes. Delivery and handling fees are shown before you order.']],
    ['Coupons', ['One coupon can be used per order. Coupons cannot be exchanged for cash.']],
    ['Using toys safely', ['Follow the recommended age and the instructions in the box. Remove all packaging before giving a toy to a child, and keep an eye on little ones while they play.']],
    ['Pictures', ['Colours can look slightly different on your screen than in your hands.']],
    ['Your account', ['Keep your password private and tell us if you think someone else is using your account.']],
    ['Law', ['These terms follow the laws of India.']],
  ] },
};

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  useSeo('Questions and answers', 'Delivery, payment, ages and returns at GJ01 TOYS.', { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return (
    <>
      <PageTop tone="orange" edge="puffy" title="Why? Why? But why?" text="Good questions, answered without sighing." crumbs={[['Questions']]} />
      <div className="wrap grid items-start gap-12 lg:grid-cols-[1.6fr_1fr]">
        <ul className="grid gap-3">
          {FAQ.map(([q, a], i) => { const on = open === i; return (
            <li key={q} className={cn('rounded-[2rem] transition-colors duration-300', on ? 'bg-sun' : 'bg-white')}>
              <h2><button type="button" aria-expanded={on} aria-controls={`a${i}`} onClick={() => setOpen(on ? null : i)} className="flex min-h-18 w-full items-center justify-between gap-4 rounded-[2rem] px-6 py-4 text-left font-sans text-lg font-extrabold tracking-normal sm:px-8">{q}<span className={cn('grid size-11 shrink-0 place-items-center rounded-full transition duration-300 ease-(--ease-pop)', on ? 'rotate-[135deg] bg-ink text-white' : 'bg-cream')}><Plus className="size-5" strokeWidth={3} aria-hidden /></span></button></h2>
              <AnimatePresence initial={false}>{on && <motion.div id={`a${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden"><p className="max-w-2xl px-6 pb-6 font-semibold sm:px-8">{a}</p></motion.div>}</AnimatePresence>
            </li>); })}
        </ul>
        <div className="relative text-center lg:sticky lg:top-36"><img src="/media/kids/reaching.webp" alt="A girl reaching up" loading="lazy" className="mx-auto h-80 object-contain" /><div className="relative rounded-[2.25rem] bg-teal p-8 text-white"><h2 className="display-sm">Still wondering?</h2><p className="mt-2 mb-5 font-semibold">Ask us. We like questions.</p><ButtonLink to="/contact">Send a message</ButtonLink></div></div>
      </div>
    </>
  );
}

function DocPage({ d }: { d: Doc }) {
  useSeo(d.title, d.text);
  const id = (t: string) => t.toLowerCase().replace(/\W+/g, '-');
  return (
    <>
      <PageTop small tone="sky" edge="wave" title={d.title} text={d.text} crumbs={[[d.title]]} />
      <div className="wrap grid items-start gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:sticky lg:top-32 lg:block"><ul className="rounded-card bg-white p-4">{d.body.map(([t]) => <li key={t}><a href={`#${id(t)}`} className="flex min-h-11 items-center rounded-full px-4 font-bold hover:bg-sun">{t}</a></li>)}</ul></nav>
        <div className="max-w-2xl">
          <p className="rounded-3xl bg-sun-soft p-5 font-bold">Draft text. The shop should review this page before launch.</p>
          {d.body.map(([t, ps]) => <section key={t} id={id(t)} className="scroll-mt-32 pt-10"><h2 className="display-sm text-teal">{t}</h2>{ps.map((x) => <p key={x} className="mt-3 text-lg">{x}</p>)}</section>)}
          <p className="mt-12 font-bold">Anything unclear? <Link to="/contact" className="font-extrabold text-teal underline underline-offset-4">Ask us</Link>.</p>
        </div>
      </div>
    </>
  );
}

export default function Info({ page }: { page: string }) { return page === 'faq' ? <Faq /> : <DocPage key={page} d={DOCS[page]} />; }
