import { demoBackend } from './demo';
import { httpBackend } from './http';

const base = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');
export const backend = base ? httpBackend(base) : demoBackend;
export const isDemo = backend.mode === 'demo';
export { ApiError } from './types';
