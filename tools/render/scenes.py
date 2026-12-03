"""python scenes.py OUT_DIR [groups|spins]   Hero/footer group shots, the scroll-bar auto and 360-degree turntables."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import toys as T

out, what = os.path.abspath(sys.argv[1]), sys.argv[2:] or ['groups', 'spins']
os.makedirs(out, exist_ok=True)


def hero_left():
    put(T.giraffe, (-.9, 1.6, 0), 0, 1.75)
    put(T.castle_blocks, (-3.2, 1.3, 0), 12, 1.25)
    put(T.rainbow_stacker, (-4.0, -.6, 0), 0, 1.0)
    put(T.dino, (1.75, 1.0, 0), -28, 1.3)
    put(T.teddy, (-1.75, -.55, 0), 8, 1.0)
    put(T.rickshaw, (1.0, -1.2, 0), -14, 1.15)
    put(T.duck, (3.1, -.9, 0), -25, .62)
    put(T.magic_cube, (-2.95, -1.75, 0), 12, .42)
    ball(.3, (-.55, -2.2, .3), mat(CORAL, 'gloss'))
    ball(.24, (2.85, -2.0, .24), mat(LIME, 'gloss'))


def blocks_front():
    cs = [CORAL, YELLOW, SKY, ORANGE, LIME, VIOLET, BLUE]
    for i, (x, y, z, r) in enumerate([(-1.5, 0, 0, 8), (-.9, .1, 0, -10), (-1.2, .05, .5, 14), (.2, -.3, 0, 20), (.95, .1, 0, -6), (1.55, -.2, 0, 12), (1.2, 0, .5, -18)]):
        box((.5, .5, .5), (x, y, z + .25), mat(cs[i], 'paint'), .05, (0, 0, D(r)))
    cyl(.22, .5, (-.35, .1, .25), mat(TEAL, 'paint'))
    T.slab([(-.3, 0), (.3, 0), (0, .45)], .45, (-1.2, .05, 1.0), mat(CORAL, 'paint'), T.UP, b=.04)


def footer_left():
    put(T.teddy, (0, .2, 0), 6, 1.35)
    put(T.rainbow_stacker, (-2.1, 0, 0), 0, .95)
    put(T.xylophone, (2.1, -1.1, 0), -10, .75)
    put(T.rocket, (1.9, .7, 0), 0, 1.0)
    put(T.duck, (-1.1, -1.4, 0), -30, .6)
    ball(.28, (.5, -1.9, .28), mat(YELLOW, 'gloss'))


def footer_right():
    put(T.train, (0, -.8, 0), 10, 1.15)
    put(T.giraffe, (1.6, 1.1, 0), 180, 1.35)
    put(T.bunny, (-1.3, .7, 0), 14, 1.15)
    put(T.brick_house, (-3.4, .9, 0), 10, .85)
    put(T.magic_cube, (2.9, -.6, 0), -14, .55)


def shelf():
    """Wide line-up for the shop banner."""
    put(T.rainbow_arch, (-4.6, .6, 0), 8, .95)
    put(T.monster_truck, (-1.7, -.2, 0), -24, .9)
    put(T.barney if hasattr(T, 'barney') else T.teddy, (.6, .3, 0), 0, 1.0)
    put(T.rocket, (2.1, .6, 0), 0, .85)
    put(T.drone, (3.9, -.2, 0), 10, .75)
    put(T.dough, (5.9, .4, 0), -8, .75)


if 'groups' in what:
    for n, fn, az, el, res, sh in [('hero-toys', hero_left, 10, 9, (2000, 1500), True), ('blocks', blocks_front, 8, 10, (1200, 640), True), ('footer-left', footer_left, 8, 9, (1500, 1100), True),
                                   ('footer-right', footer_right, 0, 9, (1700, 1100), True), ('shelf', shelf, 6, 10, (2200, 800), True), ('auto-side', T.rickshaw, 2, 3, (500, 440), False)]:
        reset()
        stage()
        fn()
        shoot(f'{out}/{n}.png', az, el, res, 1.03, lens=70, samples=128, shadow=sh)
        print('OK', n, flush=True)

if 'spins' in what:
    N = 24
    for slug in ['ahmedabad-auto', 'turbo-01-race-car', 'mud-monster-truck', 'little-builder-castle', 'build-a-rocket', 'twist-and-turn-cube', 'chhuk-chhuk-train', 'sky-loop-biplane', 'splashy-the-duck', 'peekaboo-shape-sorter']:
        fn, az, el = T.TOYS[slug]
        reset()
        stage()
        e = put(fn)
        bpy.context.view_layer.update()
        P = bounds()
        allp = [Matrix.Rotation(k / 8 * math.tau, 3, 'Z') @ p for p in P for k in range(8)]
        fx = None
        for i in range(N):
            e.rotation_euler = (0, 0, i / N * math.tau)
            fx = shoot(f'{out}/spin/{slug}-{i:02d}.png', az, el, (720, 720), 1.04, pts=allp, samples=56, fixed=fx)
        print('OK spin', slug, flush=True)
