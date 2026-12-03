import { create } from 'zustand';

export type Panel = 'cart' | 'search' | 'menu' | null;
export interface Toast { id: number; text: string; tone: 'good' | 'info' | 'bad'; action?: { label: string; run: () => void }; image?: string }
interface UiState {
  panel: Panel;
  quickView: string | null;
  toasts: Toast[];
  open(p: Panel): void;
  quick(slug: string | null): void;
  toast(t: Omit<Toast, 'id' | 'tone'> & { tone?: Toast['tone'] }): void;
  dismiss(id: number): void;
}
let n = 0;
export const useUi = create<UiState>((set) => ({
  panel: null, quickView: null, toasts: [],
  open: (panel) => set({ panel }),
  quick: (quickView) => set({ quickView }),
  toast(t) {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { tone: 'good', ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), t.action ? 5500 : 3800);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));
