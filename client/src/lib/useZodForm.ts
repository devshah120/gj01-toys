import { get, useForm, type DefaultValues, type FieldValues, type Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { ApiError } from '@/services';

/** React Hook Form with a shared schema. Errors show on blur, and the first bad field gets focus on submit. */
export function useZodForm<In extends FieldValues, Out>(schema: z.ZodType<Out, In>, defaultValues?: DefaultValues<In>) {
  const form = useForm<In, unknown, Out>({ resolver: zodResolver(schema), defaultValues, mode: 'onTouched' });
  /** Puts a server message on the field it belongs to, or at the top of the form. */
  const fail = (e: unknown) => {
    const field = e instanceof ApiError ? e.field : undefined;
    form.setError((field ?? 'root') as Path<In> | 'root', { message: e instanceof Error ? e.message : 'Something went wrong.' }, { shouldFocus: !!field });
  };
  const err = (k: string) => (get(form.formState.errors, k) as { message?: string } | undefined)?.message;
  return { ...form, fail, err };
}
