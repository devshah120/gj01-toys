"""python render.py OUT_DIR [--draft] [slug ...]   Renders the product range with a transparent background."""
import sys, os, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from toys import TOYS

a = [x for x in sys.argv[1:] if not x.startswith('--')]
out, only, draft = os.path.abspath(a[0]), a[1:], '--draft' in sys.argv
os.makedirs(out, exist_ok=True)
for slug, (fn, az, el) in TOYS.items():
    if only and slug not in only:
        continue
    try:
        reset()
        stage()
        fn()
        P = bounds()

        def f(n):
            return os.path.join(out, f'{slug}-{n}.png')
        if draft:
            shoot(f(1), az, el, (500, 500), pts=P, samples=32)
        else:
            shoot(f(1), az, el, (1100, 1100), pts=P)
            shoot(f(2), az - 62, el + 6, (1100, 1100), pts=P)
            shoot(f(3), az + 8, el + 8, (1100, 1100), pts=P, zoom=2.1, shift=(.05, .22))
            shoot(f('cut'), az, el, (1100, 1100), 1.03, pts=P, shadow=False)
        print('OK', slug, flush=True)
    except Exception:
        print('FAILED', slug, traceback.format_exc()[-900:], flush=True)
