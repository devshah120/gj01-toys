import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { Rotate3d } from 'lucide-react';
import { cn, img } from '@/lib/utils';

const N = 24;

/** Drag, swipe or use the arrow keys to turn the toy around. Frames load only when it first scrolls into view. */
export function Spin360({ slug, name, className, hint = true, intro = true }: { slug: string; name: string; className?: string; hint?: boolean; intro?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pos = useRef(0);
  const frames = useRef<HTMLImageElement[]>([]);
  const drag = useRef<{ x: number; from: number; v: number; t: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const still = useReducedMotion();

  const draw = (p: number) => {
    pos.current = p;
    const i = ((Math.round(p) % N) + N) % N;
    const f = frames.current[i];
    const c = canvas.current;
    if (!c || !f?.complete || !f.naturalWidth) return;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(f, 0, 0, c.width, c.height);
    box.current?.setAttribute('aria-valuenow', String(Math.round((i / N) * 360)));
  };

  useEffect(() => {
    let dead = false;
    let stop: { stop(): void } | undefined;
    setReady(false); setTouched(false); frames.current = []; pos.current = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      frames.current = Array.from({ length: N }, (_, i) => Object.assign(new Image(), { src: img.spin(slug, i) }));
      Promise.all(frames.current.map((f) => f.decode().catch(() => {}))).then(() => {
        if (dead) return;
        setReady(true); draw(0);
        if (intro && !still) stop = animate(0, N, { duration: 2.4, ease: [0.3, 0, 0.1, 1], onUpdate: (v) => { if (!drag.current) draw(v); } });
      });
    }, { rootMargin: '200px' });
    if (box.current) io.observe(box.current);
    return () => { dead = true; io.disconnect(); stop?.stop(); };
  }, [slug, intro, still]);

  return (
    <div ref={box} role="slider" tabIndex={0} aria-label={`Turn ${name} around`} aria-valuemin={0} aria-valuemax={360} aria-valuenow={0} aria-valuetext="Rotation"
      className={cn('relative cursor-grab touch-pan-y select-none active:cursor-grabbing', className)}
      onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); setTouched(true); draw(pos.current + d); } }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, from: pos.current, v: 0, t: e.timeStamp }; setTouched(true); }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d) return;
        const next = d.from + ((e.clientX - d.x) / (box.current?.clientWidth ?? 400)) * N;
        d.v = (next - pos.current) / Math.max(1, e.timeStamp - d.t); d.t = e.timeStamp;
        draw(next);
      }}
      onPointerUp={() => { const d = drag.current; drag.current = null; if (d && !still && Math.abs(d.v) > 0.004) animate(pos.current, pos.current + d.v * 220, { duration: 0.8, ease: 'easeOut', onUpdate: (v) => { if (!drag.current) draw(v); } }); }}
      onPointerCancel={() => { drag.current = null; }}>
      {!ready && <img src={img.main(slug)} alt={name} className="size-full object-contain" />}
      <canvas ref={canvas} width={600} height={600} className={cn('size-full object-contain', !ready && 'hidden')} />
      {hint && (
        <span className={cn('pointer-events-none absolute bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-extrabold whitespace-nowrap text-white transition-opacity duration-500', touched && 'opacity-0')}>
          <Rotate3d className="size-4" aria-hidden /> Drag to spin
        </span>
      )}
    </div>
  );
}
