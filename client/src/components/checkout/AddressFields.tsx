import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';
import { STATES } from '@shared/validation';
import { Field, Select } from '@/components/ui/Form';

/** The address block shared by checkout and the address book. `reg` and `err` come from the form that owns it. */
export function AddressFields({ reg, err, section = 'shipping' }: { reg: (k: string) => object; err: (k: string) => string | undefined; section?: string }) {
  const f = (k: string) => ({ ...(reg(k) as InputHTMLAttributes<HTMLInputElement>), error: err(k) });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Full name" autoComplete={`${section} name`} {...f('fullName')} />
      <Field label="Mobile number" type="tel" inputMode="tel" autoComplete={`${section} tel`} hint="So the delivery person can reach you" {...f('phone')} />
      <Field label="House number and street" autoComplete={`${section} address-line1`} className="sm:col-span-2" {...f('line1')} />
      <Field label="Area or landmark" optional autoComplete={`${section} address-line2`} className="sm:col-span-2" {...f('line2')} />
      <Field label="PIN code" inputMode="numeric" maxLength={6} autoComplete={`${section} postal-code`} {...f('pincode')} />
      <Field label="City" autoComplete={`${section} address-level2`} {...f('city')} />
      <Select label="State" autoComplete={`${section} address-level1`} className="sm:col-span-2" {...(reg('state') as SelectHTMLAttributes<HTMLSelectElement>)} error={err('state')}><option value="">Choose a state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</Select>
    </div>
  );
}
export const EMPTY_ADDRESS = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '' as 'Gujarat', pincode: '' };
