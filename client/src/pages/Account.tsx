import { useState, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, LogOut, MapPin, Package, Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import type { Address, User } from '@shared/types';
import { addressSchema, loginSchema, profileSchema, registerSchema } from '@shared/validation';
import { backend, isDemo } from '@/services';
import { useAccount, useManyProducts, useMe, useOrders } from '@/services/queries';
import { useUi } from '@/store/ui';
import { cn, img, money, plural, shortDate } from '@/lib/utils';
import { useSeo } from '@/lib/useSeo';
import { useZodForm } from '@/lib/useZodForm';
import { AddressFields, EMPTY_ADDRESS } from '@/components/checkout/AddressFields';
import { StatusTag } from '@/components/checkout/OrderTrack';
import { CloseButton, EmptyState, LoadError } from '@/components/ui/Bits';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Form';
import { Cloud, DoodleField, Edge, Shape, ShapeLine } from '@/components/ui/Organic';
import { Overlay } from '@/components/ui/Overlay';
import { PageTop } from '@/components/ui/PageTop';

const Oops = ({ children }: { children?: string }) => (children ? <p role="alert" className="rounded-2xl bg-coral-soft p-4 font-bold text-coral-deep">{children}</p> : null);

function AuthFrame({ title, text, children, kid, alt }: { title: string; text: string; children: ReactNode; kid: string; alt: string }) {
  return (
    <div className="relative bg-sky pt-28 pb-16 text-sky sm:pt-36">
      <div className="absolute inset-0 overflow-hidden"><DoodleField className="text-white/50" /><Cloud className="drift top-[22%] -left-16 w-52" /><Cloud className="drift right-[-3%] bottom-[14%] w-48" /></div>
      <div className="wrap relative grid items-center gap-10 text-ink lg:grid-cols-2">
        <div className="relative mx-auto hidden aspect-square w-full max-w-[34rem] lg:block"><ShapeLine name="flower" width={3} className="inset-0 size-full scale-[1.05] text-white" /><Shape name="flower" className="absolute inset-0 overflow-hidden bg-sun"><motion.img initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 14 }} src={`/media/kids/${kid}.webp`} alt={alt} className="absolute inset-x-0 -bottom-[3%] h-[95%] w-full object-contain object-bottom" /></Shape></div>
        <div className="mx-auto w-full max-w-xl rounded-[2.75rem] bg-white p-7 sm:p-11"><h1 className="display-lg text-[clamp(2.4rem,4.6vw,3.8rem)]">{title}</h1><p className="mt-2 mb-7 text-ink-2">{text}</p>{children}{isDemo && <p className="mt-6 rounded-2xl bg-sun-soft p-3.5 text-sm font-bold">Demo shop. Accounts are stored in this browser only, so please do not use a real password.</p>}</div>
      </div>
      <Edge name="puffy" side="bottom" />
    </div>
  );
}
/** Only paths on this site are allowed as a return address. */
const useNext = () => { const [sp] = useSearchParams(); const n = sp.get('next') ?? ''; return /^\/(?!\/|\\)/.test(n) ? n : '/account'; };
const keep = (n: string) => (n === '/account' ? '' : `?next=${encodeURIComponent(n)}`);

function Login() {
  useSeo('Sign in', 'Sign in to your GJ01 TOYS account.');
  const next = useNext(); const go = useNavigate();
  const m = useAccount(backend.auth.login);
  const { register, handleSubmit, err, fail } = useZodForm(loginSchema, { email: '', password: '' });
  return (
    <AuthFrame title="Good to see you" text="Sign in to see your orders and saved addresses." kid="whale-hug" alt="A child hugging a soft toy whale">
      <form noValidate className="grid gap-5" onSubmit={handleSubmit((v) => m.mutate(v, { onSuccess: () => go(next, { replace: true }), onError: fail }))}>
        <Field label="Email" type="email" inputMode="email" autoComplete="email" {...register('email')} error={err('email')} />
        <Field label="Password" type="password" autoComplete="current-password" {...register('password')} error={err('password')} />
        <Oops>{err('root')}</Oops>
        <Button type="submit" size="lg" loading={m.isPending}>Sign in</Button>
      </form>
      <p className="mt-6 font-bold">New here? <Link to={`/account/register${keep(next)}`} className="font-extrabold text-teal underline underline-offset-4">Create an account</Link></p>
      <p className="mt-2 text-sm text-ink-2">Forgotten your password? <Link to="/contact" className="font-bold underline underline-offset-4">Contact us</Link> and we will help.</p>
    </AuthFrame>
  );
}
function Register() {
  useSeo('Create an account', 'Create your GJ01 TOYS account.');
  const next = useNext(); const go = useNavigate();
  const m = useAccount(backend.auth.register);
  const { register, handleSubmit, err, fail } = useZodForm(registerSchema, { name: '', email: '', password: '' });
  return (
    <AuthFrame title="Join the play club" text="Faster checkout, order tracking and an address book for the grandparents." kid="superhero" alt="A child in a superhero cape">
      <form noValidate className="grid gap-5" onSubmit={handleSubmit((v) => m.mutate(v, { onSuccess: () => go(next, { replace: true }), onError: fail }))}>
        <Field label="Your name" autoComplete="name" {...register('name')} error={err('name')} />
        <Field label="Email" type="email" inputMode="email" autoComplete="email" {...register('email')} error={err('email')} />
        <Field label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...register('password')} error={err('password')} />
        <Oops>{err('root')}</Oops>
        <Button type="submit" size="lg" loading={m.isPending}>Create account</Button>
      </form>
      <p className="mt-6 font-bold">Already have one? <Link to={`/account/login${keep(next)}`} className="font-extrabold text-teal underline underline-offset-4">Sign in</Link></p>
    </AuthFrame>
  );
}

function Orders() {
  const { data, isLoading, error, refetch } = useOrders(true);
  const { data: products } = useManyProducts([...new Set(data?.flatMap((o) => o.items.map((i) => i.slug)) ?? [])]);
  if (error) return <LoadError error={error} retry={refetch} />;
  if (isLoading || !data) return <div className="grid gap-5">{[1, 2].map((i) => <div key={i} className="skeleton h-44 rounded-card" />)}</div>;
  if (!data.length) return <EmptyState title="No orders yet" text="Your first parcel is going to be a good one." cta="Start shopping" to="/shop" image={img.cut('ahmedabad-auto')} />;
  return (
    <ul className="grid gap-5">
      {data.map((o) => (
        <li key={o.id} className="rounded-[2.25rem] bg-white p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="display-sm">{o.number}</h3><p className="text-sm text-ink-2">{shortDate(o.createdAt)}, {plural(o.items.reduce((n, i) => n + i.qty, 0), 'item')}</p></div><StatusTag s={o.status} /></div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {o.items.slice(0, 5).map((i) => <img key={i.slug} src={img.small(i.slug)} alt={products?.find((p) => p.slug === i.slug)?.name ?? i.name} className="size-18 rounded-3xl bg-cream object-contain p-1" />)}{o.items.length > 5 && <span className="font-extrabold">+{o.items.length - 5}</span>}
            <span className="ml-auto flex items-center gap-5"><b className="tnum text-xl font-black">{money(o.totals.total)}</b><Link to={`/order/${o.id}`} className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-extrabold text-white transition hover:bg-teal">Track order</Link></span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function AddressForm({ a, done }: { a?: Address; done: () => void }) {
  const m = useAccount(backend.auth.saveAddress);
  const { register, handleSubmit, err, fail } = useZodForm(addressSchema, { ...EMPTY_ADDRESS, ...a } as never);
  return (
    <form noValidate onSubmit={handleSubmit((v) => m.mutate(v, { onSuccess: () => { done(); useUi.getState().toast({ text: 'Address saved' }); }, onError: fail }))}>
      <AddressFields reg={(k) => register(k as 'city')} err={err} />
      <div className="mt-5"><Oops>{err('root')}</Oops></div>
      <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={done}>Cancel</Button><Button type="submit" loading={m.isPending}>Save address</Button></div>
    </form>
  );
}
function Addresses({ me }: { me: User }) {
  const [edit, setEdit] = useState<Address | 'new' | null>(null);
  const [gone, setGone] = useState<Address | null>(null);
  const rm = useAccount(backend.auth.removeAddress);
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {me.addresses.map((a) => (
          <div key={a.id} className="flex flex-col rounded-[2.25rem] bg-white p-7">
            <address className="flex-1 not-italic"><b className="text-lg">{a.fullName}</b><br />{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city}, {a.state} {a.pincode}<br />{a.phone}</address>
            <div className="mt-5 flex gap-2"><Button size="sm" variant="ghost" onClick={() => setEdit(a)} icon={<Pencil className="size-4" aria-hidden />}>Edit</Button><Button size="sm" variant="ghost" onClick={() => setGone(a)} icon={<Trash2 className="size-4" aria-hidden />}>Delete</Button></div>
          </div>
        ))}
        <button type="button" onClick={() => setEdit('new')} className="grid min-h-48 place-content-center justify-items-center gap-3 rounded-[2.25rem] border-[3px] border-dashed border-ink/25 p-7 font-extrabold transition hover:border-ink hover:bg-sun-soft"><span className="grid size-14 place-items-center rounded-full bg-sun"><Plus className="size-7" strokeWidth={3} aria-hidden /></span>Add an address</button>
      </div>
      <Overlay open={!!edit} onClose={() => setEdit(null)} label={edit === 'new' ? 'Add an address' : 'Edit address'} className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[2.5rem] bg-white p-6 sm:rounded-[2.5rem] sm:p-9">
        <div className="mb-6 flex items-center justify-between"><h2 className="display-md text-teal">{edit === 'new' ? 'New address' : 'Edit address'}</h2><CloseButton onClick={() => setEdit(null)} /></div>
        {edit && <AddressForm a={edit === 'new' ? undefined : edit} done={() => setEdit(null)} />}
      </Overlay>
      <Overlay open={!!gone} onClose={() => setGone(null)} label="Delete address" className="w-full max-w-md rounded-t-[2.5rem] bg-white p-8 sm:rounded-[2.5rem]">
        <h2 className="display-sm">Delete this address?</h2><p className="mt-2 text-ink-2">{gone?.line1}, {gone?.city}</p>
        {rm.error && <div className="mt-4"><Oops>{rm.error.message}</Oops></div>}
        <div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={() => setGone(null)}>Keep it</Button><Button variant="coral" loading={rm.isPending} onClick={() => rm.mutate(gone!.id!, { onSuccess: () => setGone(null) })}>Delete</Button></div>
      </Overlay>
    </>
  );
}
function Profile({ me }: { me: User }) {
  const m = useAccount(backend.auth.update);
  const { register, handleSubmit, err, fail } = useZodForm(profileSchema, { name: me.name, phone: me.phone ?? '' });
  return (
    <form noValidate className="grid max-w-xl gap-5 rounded-[2.5rem] bg-white p-7 sm:p-9" onSubmit={handleSubmit((v) => m.mutate(v, { onSuccess: () => useUi.getState().toast({ text: 'Profile updated' }), onError: fail }))}>
      <Field label="Your name" autoComplete="name" {...register('name')} error={err('name')} />
      <Field label="Email" value={me.email} readOnly hint="Your email is how you sign in, so it cannot be changed here" className="[&_input]:bg-cream" />
      <Field label="Mobile number" optional type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} error={err('phone')} />
      <Oops>{err('root')}</Oops>
      <Button type="submit" loading={m.isPending} className="justify-self-start">Save changes</Button>
    </form>
  );
}

const TABS = [['orders', 'Orders', Package], ['addresses', 'Addresses', MapPin], ['profile', 'Profile', UserRound]] as const;
function Dashboard({ me }: { me: User }) {
  useSeo('Your account', 'Orders, addresses and profile.');
  const out = useAccount<void>(backend.auth.logout);
  const go = useNavigate();
  const pill = 'flex min-h-12 shrink-0 items-center gap-3 rounded-full px-5 font-extrabold transition';
  return (
    <>
      <PageTop small tone="orange" edge="puffy" title={`Hello, ${me.name.split(' ')[0]}`} crumbs={[['Account']]} text={me.email} />
      <div className="wrap grid items-start gap-8 lg:grid-cols-[16rem_1fr] lg:gap-12">
        <nav aria-label="Account" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:rounded-card lg:bg-white lg:p-4">
          {TABS.map(([to, l, I]) => <NavLink key={to} to={`/account/${to}`} className={({ isActive }) => cn(pill, isActive ? 'bg-ink text-white' : 'bg-white hover:bg-sun lg:bg-transparent')}><I className="size-5" aria-hidden />{l}</NavLink>)}
          <Link to="/wishlist" className={cn(pill, 'bg-white hover:bg-sun lg:bg-transparent')}><Heart className="size-5" aria-hidden />Wishlist</Link>
          <button type="button" disabled={out.isPending} onClick={() => out.mutate(undefined, { onSuccess: () => { go('/'); useUi.getState().toast({ text: 'You are signed out. See you soon!' }); }, onError: (e) => useUi.getState().toast({ text: e.message, tone: 'bad' }) })} className={cn(pill, 'bg-white text-coral-deep hover:bg-coral-soft lg:bg-transparent')}><LogOut className="size-5" aria-hidden />Sign out</button>
        </nav>
        <div className="min-w-0"><Routes><Route path="orders" element={<Orders />} /><Route path="addresses" element={<Addresses me={me} />} /><Route path="profile" element={<Profile me={me} />} /><Route path="*" element={<Navigate to="/account/orders" replace />} /></Routes></div>
      </div>
    </>
  );
}

export default function Account() {
  const { data: me, isLoading, error, refetch } = useMe();
  const next = useNext();
  if (error) return <div className="pt-40"><LoadError error={error} retry={refetch} /></div>;
  if (isLoading) return <div role="status" aria-label="Loading" className="wrap pt-40"><div className="skeleton h-72 rounded-card" /></div>;
  if (me) return <Routes><Route path="login" element={<Navigate to={next} replace />} /><Route path="register" element={<Navigate to={next} replace />} /><Route path="*" element={<Dashboard me={me} />} /></Routes>;
  return <Routes><Route path="login" element={<Login />} /><Route path="register" element={<Register />} /><Route path="*" element={<Navigate to="/account/login" replace />} /></Routes>;
}
