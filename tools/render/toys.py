"""GJ01 TOYS demo range. Each function builds one toy, front towards -Y (vehicles towards +X), standing on z=0."""
from kit import *


def arc(R, r, n=40):
    o = [(math.cos(i / n * math.pi) * R, math.sin(i / n * math.pi) * R) for i in range(n + 1)]
    return o + [(math.cos(i / n * math.pi) * r, math.sin(i / n * math.pi) * r) for i in range(n, -1, -1)]


def star(R, r, n=5):
    return [((R if i % 2 == 0 else r) * math.sin(i * math.pi / n), (R if i % 2 == 0 else r) * math.cos(i * math.pi / n)) for i in range(n * 2)]


def heart(s):
    return [(s * .062 * 16 * math.sin(t) ** 3, s * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [i / 48 * math.tau for i in range(48)]]


UP = (D(90), 0, 0)


# ------------------------------------------------------------ educational
def rainbow_stacker():
    cyl(.92, .2, (0, 0, .1), mat(WOOD, 'wood'), b=.07)
    z = .2
    for i, c in enumerate([RED, ORANGE, YELLOW, LIME, SKY, VIOLET]):
        R, rr = .6 - i * .065, .2 - i * .012
        ring(R, rr, (0, 0, z + rr * .92), mat(c, 'gloss'))
        z += rr * 1.78
    cyl(.1, z - .1, (0, 0, z / 2 + .1), mat(WOOD, 'wood'))
    ball(.27, (0, 0, z + .2), mat(CORAL, 'gloss'))


def abacus():
    W, H = 2.2, 2.0
    for x in (-W / 2, W / 2):
        box((.16, .3, H), (x, 0, H / 2 + .08), mat(WOOD, 'wood'), .05)
        box((.2, .95, .14), (x, 0, .07), mat(TEAL, 'paint'), .05)
    box((W + .16, .24, .16), (0, 0, H + .06), mat(WOOD, 'wood'), .05)
    for i in range(6):
        z = .4 + i * .285
        cyl(.022, W, (0, 0, z), mat('#C9CED1', 'metal'), (0, D(90), 0), b=0)
        k = [3, 7, 5, 2, 6, 4][i]
        for j in range(10):
            x = -W / 2 + .19 + j * .168 if j < k else W / 2 - .19 - (9 - j) * .168
            ball(.125, (x, 0, z), mat(RAINBOW[i], 'gloss'), (.64, 1, 1))


def xylophone():
    for s in (-1, 1):
        box((2.75, .14, .16), (0, s * .36, .16), mat(WOOD, 'wood'), .05, (0, 0, D(-s * 6)))
    for i, c in enumerate([RED, ORANGE, YELLOW, LIME, GREEN, SKY, BLUE, VIOLET]):
        x, L = -1.16 + i * .333, 1.5 - i * .11
        box((.28, L, .09), (x, 0, .3), mat(c, 'paint'), .035)
        for s in (-1, 1):
            ball(.045, (x, s * L * .36, .35), mat('#E8ECEE', 'metal'), (1, 1, .6))
    for (x, y, a, c) in [(.15, -.08, 24, CORAL), (.5, .2, 14, TEAL)]:
        L = 1.75
        dx, dy = math.cos(D(a)), math.sin(D(a))
        cyl(.04, L, (x, y, .56), mat(WOOD, 'wood'), (D(90), 0, D(a + 90)))
        ball(.14, (x - dx * L / 2, y - dy * L / 2, .56), mat(c, 'gloss'))


def rocket():
    z = .62
    for i, (r, h, c) in enumerate([(.5, .4, WHITE), (.52, .34, CORAL), (.52, .42, WHITE), (.5, .3, YELLOW)]):
        cyl(r, h, (0, 0, z + h / 2), mat(c, 'paint'), b=.06)
        z += h
    blob([((0, 0, z), .49, (1, 1, .4)), ((0, 0, z + .24), .42, (1, 1, .9)), ((0, 0, z + .5), .28), ((0, 0, z + .72), .14)], mat(CORAL, 'paint'), .025, 14)
    ball(.1, (0, 0, z + .9), mat(YELLOW, 'gloss'))
    ring(.2, .05, (0, -.5, 1.58), mat(TEAL, 'gloss'), UP)
    ball(.19, (0, -.46, 1.58), mat(SKY, 'glass'), (1, .5, 1))
    cyl(.36, .2, (0, 0, .52), mat(INK, 'paint'), r2=.46, b=.03)
    for i in range(3):
        a = D(90 + 120 * i + 30)
        slab([(0, 0), (.16, 0), (.5, -.55), (.5, -.86), (.36, -.86), (0, -.46)], .13, (math.cos(a) * .42, math.sin(a) * .42, .88), mat(TEAL, 'paint'), (D(90), 0, a), b=.035)


# ------------------------------------------------------------ building
def castle_blocks():
    def b(s, l, c, r=0):
        return box(s, l, mat(c, 'paint') if c != WOOD else mat(c, 'wood'), .035, (0, 0, D(r)))

    def tri(w, h, l, c):
        return slab([(-w / 2, 0), (w / 2, 0), (0, h)], .5, l, mat(c, 'paint'), UP, b=.035)
    b((.5, .5, .5), (-1.0, 0, .25), RED); b((.5, .5, .5), (-1.0, 0, .75), YELLOW); b((.5, .5, .5), (-1.0, 0, 1.25), WOOD)
    b((.5, .5, .5), (1.0, 0, .25), BLUE); b((.5, .5, .5), (1.0, 0, .75), WOOD); b((.5, .5, .5), (1.0, 0, 1.25), LIME)
    tri(.62, .46, (-1.0, 0, 1.5), TEAL); tri(.62, .46, (1.0, 0, 1.5), CORAL)
    slab([(-.75, 0), (-.75, .75), (.75, .75), (.75, 0)] + [(math.cos(i / 30 * math.pi) * .42, math.sin(i / 30 * math.pi) * .42) for i in range(31)], .5, (0, 0, 0), mat(ORANGE, 'paint'), UP, b=.035)
    b((1.5, .5, .22), (0, 0, .86), WOOD)
    for x, c in ((-.5, SKY), (0, VIOLET), (.5, SKY)):
        cyl(.17, .5, (x, 0, 1.22), mat(c, 'paint'), b=.035)
    b((1.5, .5, .2), (0, 0, 1.57), LIME)
    cyl(.25, .5, (0, 0, 1.92), mat(WHITE, 'paint'), b=.035)
    cyl(.34, .5, (0, 0, 2.42), mat(RED, 'paint'), r2=.02, b=.02)
    b((.42, .42, .42), (-.62, -.85, .21), SKY, 24)
    cyl(.2, .42, (.35, -.95, .2), mat(YELLOW, 'paint'), (0, D(90), D(30)), b=.035)
    tri(.5, .42, (1.1, -.7, 0), PINK)


def brick(nx, ny, l, c, h=.3, r=0):
    u = .25
    e = bpy.data.objects.new('e', None)
    bpy.context.collection.objects.link(e)
    m = mat(c, 'plastic')
    obs = [box((nx * u - .012, ny * u - .012, h - .006), (0, 0, h / 2), m, .018)]
    for i in range(nx):
        for j in range(ny):
            obs.append(cyl(.075, .07, ((i - (nx - 1) / 2) * u, (j - (ny - 1) / 2) * u, h + .03), m, b=.012, v=32))
    for o in obs:
        o.parent = e
    e.location, e.rotation_euler = l, (0, 0, D(r))


def brick_house():
    h = .3
    for i, cs in enumerate([(BLUE, SKY, BLUE), (WHITE, YELLOW, WHITE), (YELLOW, WHITE, YELLOW), (WHITE, YELLOW, WHITE)]):
        z = i * h
        brick(2, 4, (-.75, 0, z), cs[0])
        brick(2, 4, (.75, 0, z), cs[2])
        brick(4, 2, (0, .25, z), cs[1])
    box((.8, .12, .84), (0, -.06, .42), mat(CORAL), .03)
    box((.96, .3, .34), (0, -.3, 1.04), mat(WHITE), .02)
    ball(.04, (.26, -.15, .44), mat(YELLOW, 'gloss'))
    brick(8, 4, (0, 0, 4 * h), RED)
    brick(6, 4, (0, 0, 5 * h), RED)
    brick(4, 4, (0, 0, 6 * h), CORAL)
    brick(2, 2, (0, 0, 7 * h), RED)
    for x in (-.75, .75):
        box((.28, .06, .3), (x, -.5, .78), mat(SKY, 'glass'), .02)
    brick(2, 2, (1.5, -.45, 0), LIME, r=18)
    brick(2, 2, (1.5, -.45, h), YELLOW, r=18)
    brick(2, 4, (-1.5, -.55, 0), ORANGE, r=-32)
    brick(2, 2, (.35, -1.05, 0), VIOLET, r=10)


def rainbow_arch():
    R = 1.5
    for c in [RED, ORANGE, YELLOW, LIME, SKY, BLUE, VIOLET]:
        slab(arc(R, R - .185), .62, (0, 0, 0), mat(c, 'paint'), UP, b=.03)
        R -= .2
    ball(.17, (-1.15, -.75, .17), mat(WOOD, 'wood'))
    ball(.17, (-.72, -.9, .17), mat(CORAL, 'paint'))
    ball(.17, (1.2, -.7, .17), mat(TEAL, 'paint'))


# ------------------------------------------------------------ soft toys
def teddy(body='#E8A862', light='#FFE9C9', scarf=CORAL, ears='bear'):
    parts = [((0, 0, .66), .58, (1, .88, 1.06)), ((0, -.02, 1.52), .53, (1.06, .95, .95)),
             ((-.6, -.2, .84), .2, (1.0, 1, 1.7), (D(22), D(32), 0)), ((.6, -.2, .84), .2, (1.0, 1, 1.7), (D(22), D(-32), 0)),
             ((-.42, -.52, .26), .25, (1, 1.55, 1), (0, 0, D(-18))), ((.42, -.52, .26), .25, (1, 1.55, 1), (0, 0, D(18)))]
    if ears == 'bear':
        parts += [((-.42, .02, 1.95), .2, (1, .6, 1)), ((.42, .02, 1.95), .2, (1, .6, 1))]
    else:
        parts += [((-.22, .04, 2.2), .17, (.95, .6, 2.6), (0, D(-9), 0)), ((.26, .04, 2.18), .17, (.95, .6, 2.6), (0, D(14), 0))]
    fur(blob(parts, mat(body, 'fabric'), .03, 12), body, .075, 15000, 14)
    fur(ball(.25, (0, -.48, 1.38), mat(light, 'fabric'), (1.12, .72, .84)), light, .04, 2500, 12)
    for s in (-1, 1):
        ball(.17, (s * .525, -.9, .28), mat(light, 'fabric'), (1, .28, 1.05), (0, 0, D(s * 18)))
        eye((s * .2, -.505, 1.62), .06)
        if ears == 'bear':
            ball(.125, (s * .42, -.11, 1.95), mat(light, 'fabric'), (1, .4, 1))
        else:
            ball(.11, ((-.23, .27)[s > 0], -.085, 2.2), mat(PINK, 'fabric'), (.8, .3, 3), (0, D((-9, 14)[s > 0]), 0))
    dark = '#3A2018'
    ball(.075, (0, -.665, 1.47), mat(dark if ears == 'bear' else PINK, 'gloss'), (1.3, .7, .85))
    tube([(-.1, -.655, 1.3), (-.04, -.675, 1.27), (0, -.68, 1.32), (.04, -.675, 1.27), (.1, -.655, 1.3)], .012, mat(dark, 'fabric'))
    ring(.4, .1, (0, -.02, 1.13), mat(scarf, 'fabric'), (D(8), 0, 0), (1, .95, .85))
    for s in (-1, 1):
        ball(.17, (s * .19, -.52, 1.08), mat(scarf, 'fabric'), (1.2, .5, .8), (0, D(s * 14), 0))
    ball(.085, (0, -.6, 1.08), mat(scarf, 'fabric'))


def bunny():
    teddy('#FFFAF2', '#FFFFFF', TEAL, 'bunny')


def dino():
    g = mat('#7DBB3C', 'fabric')
    blob([((0, 0, .95), .56, (.95, .95, 1.15)), ((0, -.05, 1.5), .38), ((0, -.12, 1.95), .43, (.98, 1, .9)), ((0, -.45, 1.83), .29, (1.02, 1.05, .78)),
          ((0, .45, .62), .38), ((0, .8, .42), .27), ((0, 1.1, .33), .18), ((0, 1.36, .32), .11),
          ((-.38, -.12, .42), .31, (.9, 1.15, 1.25)), ((.38, -.12, .42), .31, (.9, 1.15, 1.25)),
          ((-.4, -.36, .15), .2, (.95, 1.5, .75)), ((.4, -.36, .15), .2, (.95, 1.5, .75)),
          ((-.5, -.42, 1.22), .13, (1, 1.8, 1), (D(-25), 0, D(-10))), ((.5, -.42, 1.22), .13, (1, 1.8, 1), (D(-25), 0, D(10)))], g, .028, 14)
    ball(.44, (0, -.2, .93), mat('#F6E7A6', 'fabric'), (.82, .88, 1.16))
    for (y, z, s, a) in [(.1, 2.36, .12, -12), (.33, 2.16, .17, -38), (.38, 1.74, .18, -62), (.5, 1.34, .2, -55), (.74, .98, .18, -45), (.98, .7, .14, -35), (1.2, .52, .11, -25)]:
        slab([(-s, -s * .5), (s, -s * .5), (0, s * 1.25)], .1, (0, y, z), mat(ORANGE, 'fabric'), (D(90 + a), 0, D(90)), b=.03)
    for s in (-1, 1):
        ball(.115, (s * .27, -.36, 2.08), mat(WHITE, 'gloss'))
        eye((s * .29, -.44, 2.09), .062, (s * .2, -1, 0))
        ball(.028, (s * .1, -.735, 1.92), mat('#3F6B17', 'gloss'))
        for k in (-1, 0, 1):
            ball(.055, (s * .4 + k * .09, -.63, .11), mat(CREAM, 'fabric'))
    tube([(-.2, -.66, 1.75), (0, -.76, 1.7), (.2, -.66, 1.75)], .014, mat('#3F6B17', 'fabric'))


def giraffe_mat():
    m = mat('#FFC23A', 'fabric').copy()
    n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new('ShaderNodeTexCoord')
    v = n.new('ShaderNodeTexVoronoi')
    r = n.new('ShaderNodeValToRGB')
    v.feature = 'DISTANCE_TO_EDGE'
    v.inputs['Scale'].default_value = 4.2
    r.color_ramp.elements[0].color, r.color_ramp.elements[0].position = lin('#FFD873'), .05
    r.color_ramp.elements[1].color, r.color_ramp.elements[1].position = lin('#C86A1C'), .075
    l.new(t.outputs['Object'], v.inputs['Vector'])
    l.new(v.outputs['Distance'], r.inputs['Fac'])
    l.new(r.outputs['Color'], n['Principled BSDF'].inputs['Base Color'])
    return m


def giraffe():
    """Side-on, head towards +X."""
    P = [((-.35, 0, 1.2), .42, (1.15, .85, .95)), ((.15, 0, 1.28), .42, (1, .85, 1))]
    for i in range(9):
        t = i / 8
        P.append(((.35 + t * .38, 0, 1.45 + t * 1.25), .27 - t * .085))
    gm = giraffe_mat()
    blob(P, gm, .028, 10)
    for x in (-.6, .3):
        for y in (-.2, .2):
            cyl(.12, 1.0, (x, y, .58), gm, r2=.15, b=.03)
            cyl(.15, .16, (x, y, .08), mat('#8A4A1B', 'fabric'), b=.05)
    y = mat('#FFC649', 'fabric')
    blob([((.78, 0, 2.78), .25, (1.1, .9, .95)), ((1.05, 0, 2.68), .18, (1.25, .95, .85)), ((1.2, 0, 2.65), .15)], y, .022, 8)
    ball(.16, (1.22, 0, 2.63), mat('#FFE9B8', 'fabric'), (.9, 1.05, .9))
    for s in (-1, 1):
        cyl(.032, .26, (.7, s * .1, 3.06), y, b=0)
        ball(.065, (.7, s * .1, 3.21), mat('#8A4A1B', 'fabric'))
        ball(.13, (.6, s * .28, 2.88), y, (.5, 1.2, .7), (D(s * 25), 0, 0))
        eye((.93, s * .2, 2.84), .05, (.2, s, 0))
        ball(.02, (1.35, s * .06, 2.68), mat('#8A4A1B', 'gloss'))
    for i in range(8):
        t = i / 7
        ball(.075, (.12 + t * .42, 0, 1.75 + t * 1.15), mat('#8A4A1B', 'fabric'), (1, .6, 1.3))
    tube([(-.8, 0, 1.3), (-.98, 0, 1.1), (-1.0, 0, .85)], .03, y)
    ball(.08, (-1.0, 0, .8), mat('#8A4A1B', 'fabric'), (1, 1, 1.5))


# ------------------------------------------------------------ remote control
def race_car():
    w, k, y = mat(RED, 'gloss'), mat(INK, 'plastic'), mat(YELLOW, 'gloss')
    slab([(-1.15, .3), (-1.2, .5), (-.95, .84), (-.5, .82), (-.2, .62), (.15, .56), (.6, .5), (1.55, .3), (1.6, .2), (1.4, .16), (-1.1, .16)], .46, (0, 0, 0), w, UP, b=.08)
    for s in (-1, 1):
        slab([(-.95, .18), (-.98, .48), (-.4, .56), (.3, .5), (.42, .3), (.35, .16)], .34, (0, s * .36, 0), w, UP, b=.07)
        box((.75, .02, .08), (-.35, s * .535, .22), y, .005)
        for x, r, wd in ((-.95, .36, .34), (1.02, .33, .28)):
            wheel(r, wd, (x, s * .72, r), YELLOW)
            cyl(.04, .4, (x, s * .42, r), k, UP)
        box((.5, .04, .32), (1.55, s * .62, .24), y, .015)
        box((.42, .05, .46), (-1.3, s * .5, .92), y, .015)
        text('01', .28, (-.32, s * .537, .37), mat(WHITE), (D(90), 0, 0 if s < 0 else D(180)), .012)
    box((.36, 1.24, .05), (1.6, 0, .14), k, .015)
    box((.2, 1.2, .04), (1.5, 0, .28), w, .015)
    box((.34, 1.0, .05), (-1.3, 0, 1.08), w, .015)
    box((.2, 1.0, .04), (-1.32, 0, .9), k, .012)
    box((.1, .1, .5), (-1.22, 0, .7), k, .02)
    ball(.21, (-.03, 0, .74), mat(WHITE, 'gloss'))
    box((.12, .34, .1), (.13, 0, .76), mat(INK, 'glass'), .04)
    ring(.3, .035, (.06, 0, .68), k, (0, D(8), 0), (1.2, .95, 1))


def monster_truck():
    g, k, o, gl = mat(LIME, 'gloss'), mat(INK), mat(ORANGE, 'gloss'), mat('#23414C', 'glass')
    slab([(-1.2, .0), (-1.25, .42), (-.35, .46), (-.2, .92), (.42, .92), (.66, .5), (1.2, .42), (1.28, .1), (1.2, 0)], .92, (0, 0, .95), g, UP, b=.07)
    for s in (-1, 1):
        slab([(-.16, .52), (-.06, .83), (.14, .83), (.14, .52)], .03, (0, s * .47, .95), gl, UP, b=.012)
        slab([(.2, .52), (.2, .83), (.37, .83), (.53, .52)], .03, (0, s * .47, .95), gl, UP, b=.012)
        slab([(-1.15, .16), (-.5, .3), (.2, .16), (.75, .3), (1.15, .14), (.75, .17), (.2, .05), (-.5, .17)], .02, (0, s * .475, .95), o, UP, b=.006)
        ball(.1, (1.26, s * .3, 1.24), mat(CREAM, 'gloss'), (.5, 1, 1))
        for x in (-.82, .82):
            wheel(.55, .5, (x, s * .84, .55), ORANGE, tread=True)
            cyl(.06, .6, (x, s * .45, .62), mat('#C9CED1', 'metal'), UP)
            tube([(x, s * .4, .62), (x * .75, s * .36, 1.0)], .06, o)
    box((1.9, .5, .2), (0, 0, .86), k, .06)
    box((.1, .95, .14), (1.3, 0, 1.02), mat('#C9CED1', 'metal'), .04)
    box((.04, .72, .34), (.56, 0, 1.64), gl, .01, (0, D(-30), 0))
    for y in (-.3, -.1, .1, .3):
        cyl(.075, .1, (.12, y, 1.98), mat(YELLOW, 'gloss'), (0, D(90), 0))
    box((.06, .8, .06), (.07, 0, 1.91), k, .02)
    tube([(-1.1, -.4, 1.38), (-.5, -.4, 1.95), (-.5, .4, 1.95), (-1.1, .4, 1.38)], .035, k, smooth=False)


def rickshaw():
    """The GJ01 mascot: an Ahmedabad auto with a GJ 01 plate."""
    g, y, k = mat('#2E9E4F', 'gloss'), mat('#FFC61A', 'gloss'), mat(INK)
    slab([(-1.12, .32), (-1.16, .9), (-1.05, 1.02), (-.25, 1.02), (-.2, .56), (.32, .56), (.38, 1.0), (.82, 1.0), (1.06, .74), (1.12, .42), (1.0, .32)], 1.14, (0, 0, 0), g, UP, b=.07)
    slab([(-1.14, 1.0), (-1.1, 1.62), (-.96, 1.86), (-.6, 1.96), (.34, 1.95), (.62, 1.84), (.72, 1.66), (.42, 1.72), (-.72, 1.7), (-.84, 1.58), (-.84, 1.0)], 1.18, (0, 0, 0), y, UP, b=.05)
    for s in (-1, 1):
        tube([(.5, s * .5, .98), (.62, s * .5, 1.74)], .045, k)
        tube([(-.2, s * .52, 1.0), (-.2, s * .52, 1.75)], .03, k)
        box((.74, .03, .13), (-.68, s * .575, .84), y, .012)
        wheel(.29, .2, (-.68, s * .56, .29), YELLOW)
        slab(arc(.36, .29), .16, (-.68, s * .57, .3), k, UP, b=.02)
        text('GJ01', .2, (.02, s * .585, .44), mat(WHITE), (D(90), 0, 0 if s < 0 else D(180)), .012)
        ball(.055, (1.03, s * .42, .86), mat(ORANGE, 'gloss'))
        tube([(.7, s * .52, 1.2), (.8, s * .66, 1.26)], .02, k)
        ball(.08, (.8, s * .69, 1.28), k, (.4, 1, 1.1))
    box((.03, .92, .64), (.585, 0, 1.36), mat('#BFE6EE', 'glass'), .01, (0, D(9), 0))
    box((.5, .98, .16), (-.56, 0, 1.06), mat(CORAL, 'fabric'), .06)
    box((.14, .98, .5), (-.8, 0, 1.32), mat(CORAL, 'fabric'), .05)
    tube([(.35, -.22, 1.2), (.42, 0, 1.18), (.35, .22, 1.2)], .03, k)
    tube([(.42, 0, 1.18), (.55, 0, .8)], .03, k)
    wheel(.27, .18, (.86, .0, .27), YELLOW)
    blob([((.9, 0, .56), .27, (1.1, .72, .7)), ((1.0, 0, .5), .2, (1, .85, .8))], g, .02)
    cyl(.15, .12, (1.1, 0, .88), mat('#D9DEE0', 'metal'), (0, D(78), 0))
    ball(.125, (1.15, 0, .89), mat('#FFF6D8', 'glass'), (.5, 1, 1))
    box((.03, .62, .17), (1.215, 0, .6), mat(WHITE), .01)
    text('GJ 01', .17, (1.235, 0, .6), mat(INK), (D(90), 0, D(90)), .006)
    box((.03, .7, .18), (-1.19, 0, .55), mat(YELLOW), .01)
    text('GJ 01', .17, (-1.21, 0, .55), mat(INK), (D(90), 0, D(-90)), .006)


def drone():
    t, o, k = mat(TEAL, 'gloss'), mat(ORANGE, 'gloss'), mat(INK)
    blob([((0, 0, .5), .4, (1.1, 1.1, .62)), ((0, -.2, .48), .3, (1, 1, .65))], t, .02)
    ball(.26, (0, .05, .63), mat(WHITE, 'gloss'), (1.2, 1.2, .55))
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * .82, sy * .82
            tube([(sx * .2, sy * .2, .5), (x, y, .5)], .07, t)
            cyl(.1, .22, (x, y, .53), k)
            ring(.5, .045, (x, y, .55), o)
            cyl(.06, .1, (x, y, .68), mat(WHITE, 'gloss'))
            for a in (20, 110):
                box((.86, .085, .02), (x, y, .67), mat(CREAM), .008, (D(8), 0, D(a + sx * 20)))
        tube([(sx * .28, -.35, .32), (sx * .4, -.42, .05), (sx * .4, .42, .05), (sx * .28, .35, .32)], .03, k)
        eye((sx * .15, -.47, .54), .07)
    cyl(.1, .12, (0, -.46, .36), k, UP)
    ball(.065, (0, -.52, .36), mat(SKY, 'glass'))


# ------------------------------------------------------------ baby
def duck():
    y = mat('#FFCB1F', 'gloss')
    blob([((0, 0, .5), .56, (1.2, .92, .8)), ((.42, 0, .62), .4, (1, .9, .9)), ((-.6, 0, .74), .24, (1.1, .85, .8)), ((-.8, 0, .92), .12), ((.42, 0, 1.2), .43, (1, .97, .95))], y, .024, 12)
    blob([((.8, 0, 1.14), .16, (1.25, 1.15, .5)), ((.94, 0, 1.17), .1, (1.1, 1.3, .5))], mat(ORANGE, 'gloss'), .015)
    for s in (-1, 1):
        ball(.32, (-.12, s * .46, .6), y, (1.15, .32, .72), (0, D(12), 0))
        eye((.67, s * .28, 1.33), .065, (.6, s, 0))
        ball(.06, (.6, s * .365, 1.08), mat('#FFA63A', 'gloss'), (1, .3, .7))


def rattle():
    ring(.42, .12, (0, 0, .54), mat(SKY, 'gloss'), UP)
    for i, c in enumerate([CORAL, YELLOW, LIME, WHITE, ORANGE]):
        a = D(205 + i * 32.5)
        ball(.165, (math.cos(a) * .42, 0, .54 + math.sin(a) * .42), mat(c, 'gloss'))
    cyl(.085, .42, (0, 0, 1.22), mat(WHITE, 'gloss'))
    ball(.46, (0, 0, 1.78), mat(CORAL, 'gloss'))
    ring(.46, .05, (0, 0, 1.78), mat(WHITE, 'gloss'))
    for j, el in enumerate((28, -28)):
        for i in range(8):
            a, e = D(i * 45 + j * 22), D(el)
            ball(.075, (math.cos(a) * math.cos(e) * .435, math.sin(a) * math.cos(e) * .435, 1.78 + math.sin(e) * .435), mat(YELLOW if j else WHITE, 'gloss'))
    ball(.12, (0, 0, 2.26), mat(YELLOW, 'gloss'))


def train():
    box((1.5, .66, .16), (.55, 0, .34), mat(TEAL, 'paint'), .05)
    cyl(.3, .84, (.82, 0, .72), mat(CORAL, 'paint'), (0, D(90), 0), b=.06)
    box((.52, .64, .78), (.1, 0, .8), mat(LIME, 'paint'), .05)
    box((.68, .78, .11), (.1, 0, 1.24), mat(ORANGE, 'paint'), .05)
    for s in (-1, 1):
        box((.26, .02, .26), (.1, s * .325, .93), mat(CREAM, 'paint'), .008)
        for x in (.0, .5, 1.02):
            wheel(.22, .12, (x, s * .38, .22), YELLOW, RED)
        for x in (-1.5, -.82):
            wheel(.2, .12, (x, s * .38, .2), YELLOW, BLUE)
    cyl(.1, .36, (1.02, 0, 1.12), mat(YELLOW, 'paint'), r2=.16)
    ball(.09, (.66, 0, 1.05), mat(YELLOW, 'gloss'))
    cyl(.2, .06, (1.26, 0, .72), mat(YELLOW, 'paint'), (0, D(90), 0))
    eye((1.29, -.08, .78), .035, (1, 0, 0))
    eye((1.29, .08, .78), .035, (1, 0, 0))
    box((1.15, .66, .16), (-1.16, 0, .34), mat(ORANGE, 'paint'), .05)
    for x in (-1.7, -.62):
        box((.07, .66, .26), (x, 0, .5), mat(WOOD, 'wood'), .02)
    for y in (-.3, .3):
        box((1.1, .06, .2), (-1.16, y, .48), mat(WOOD, 'wood'), .02)
    box((.4, .4, .4), (-1.42, 0, .66), mat(BLUE, 'paint'), .04, (0, 0, D(10)))
    cyl(.2, .4, (-.9, 0, .66), mat(YELLOW, 'paint'))
    slab([(-.2, 0), (.2, 0), (0, .34)], .38, (-1.4, 0, .88), mat(CORAL, 'paint'), UP, b=.03)
    tube([(-.6, 0, .34), (-.2, 0, .34)], .03, mat(INK))
    tube([(1.3, 0, .34), (1.55, -.12, .12), (1.8, -.4, .04), (1.7, -.75, .04)], .025, mat(CREAM, 'fabric'))
    ball(.1, (1.68, -.82, .1), mat(CORAL, 'gloss'))


# ------------------------------------------------------------ outdoor
def kite():
    def q(pts, c):
        slab(pts, .02, (0, 0, 1.35), mat(c, 'fabric'), UP, b=.004)
    t, r, b, l = (0, 1.05), (1.05, 0), (0, -1.05), (-1.05, 0)
    q([(0, 0), l, t], CORAL)
    q([(0, 0), t, r], YELLOW)
    q([(0, 0), r, b], CORAL)
    q([(0, 0), b, l], YELLOW)
    slab([(math.cos(a) * .34, math.sin(a) * .34) for a in [i / 48 * math.tau for i in range(48)]], .026, (0, 0, 1.35), mat(TEAL, 'fabric'), UP, b=.004)
    slab(star(.22, .1), .034, (0, 0, 1.35), mat(WHITE, 'fabric'), UP, b=.004)
    slab([(0, .22), (.3, -.16), (-.3, -.16)], .02, (0, 0, .26), mat(TEAL, 'fabric'), UP, b=.004)
    tube([(0, -.02, .28), (0, -.02, 2.4)], .02, mat(WOOD, 'wood'))
    tube([(-1.03, -.02, 1.35), (-.55, -.03, 1.72), (0, -.04, 1.88), (.55, -.03, 1.72), (1.03, -.02, 1.35)], .016, mat(WOOD, 'wood'))

    def firki():
        cyl(.17, .55, (0, 0, 0), mat('#FF5FA2', 'fabric'), (0, D(90), 0), b=.06)
        for x in (-.32, .32):
            cyl(.3, .06, (x, 0, 0), mat(LIME, 'paint'), (0, D(90), 0))
            cyl(.045, .46, (x * 1.8, 0, 0), mat(WOOD, 'wood'), (0, D(90), 0))
            ball(.075, (x * 2.55, 0, 0), mat(ORANGE, 'gloss'))
    put(firki, (.8, -.7, .3), -18)
    tube([(.8, -.85, .3), (.5, -.9, .04), (.1, -.7, .03), (-.15, -.4, .3), (0, -.03, 1.1)], .008, mat('#FF5FA2', 'fabric'))


def scooter():
    box((1.55, .36, .1), (-.15, 0, .3), mat(TEAL, 'gloss'), .05)
    box((1.1, .3, .02), (-.3, 0, .36), mat(INK, 'rubber'), .008)
    wheel(.2, .14, (-.98, 0, .2), YELLOW, CORAL)
    slab(arc(.28, .23), .18, (-.98, 0, .2), mat(TEAL, 'gloss'), UP, b=.02)
    for s in (-1, 1):
        wheel(.2, .12, (.86, s * .3, .2), YELLOW, CORAL)
    cyl(.05, .56, (.86, 0, .2), mat('#C9CED1', 'metal'), UP)
    tube([(.58, 0, .3), (.84, 0, .4)], .08, mat(TEAL, 'gloss'))
    tube([(.84, 0, .35), (.62, 0, 1.15)], .075, mat(CORAL, 'gloss'))
    tube([(.62, 0, 1.15), (.44, 0, 1.82)], .05, mat('#E8ECEE', 'metal'))
    tube([(.44, -.5, 1.84), (.44, .5, 1.84)], .045, mat('#E8ECEE', 'metal'))
    for s in (-1, 1):
        cyl(.075, .26, (.44, s * .44, 1.84), mat(LIME, 'rubber'), UP)
        ball(.085, (.44, s * .58, 1.84), mat(LIME, 'rubber'), (1, .5, 1))
        for i, c in enumerate([CORAL, YELLOW, SKY, ORANGE]):
            tube([(.44, s * .61, 1.82), (.4 - i * .06, s * (.68 + i * .015), 1.62), (.36 - i * .09, s * .68, 1.42 - i * .03)], .014, mat(c))
    box((.1, .26, .2), (.56, 0, 1.58), mat(WHITE), .03, (0, D(-14), 0))
    text('01', .16, (.625, 0, 1.59), mat(CORAL), (D(90), 0, D(90)), .008)


def cricket():
    box((.9, .22, .14), (.35, .3, .07), mat(TEAL, 'paint'), .05)
    for x, c in ((.07, CORAL), (.35, YELLOW), (.63, CORAL)):
        cyl(.06, 1.75, (x, .3, 1.0), mat(c, 'gloss'))
        ball(.06, (x, .3, 1.87), mat(c, 'gloss'))
    for x in (.21, .49):
        cyl(.028, .24, (x, .3, 1.94), mat(WHITE, 'gloss'), (0, D(90), 0))

    def bat():
        slab([(-.24, .06), (-.25, 1.25), (-.2, 1.42), (-.07, 1.52), (.07, 1.52), (.2, 1.42), (.25, 1.25), (.24, .06), (.16, 0), (-.16, 0)], .2, (0, 0, 0), mat('#E9C88F', 'wood'), UP, b=.05)
        cyl(.06, .7, (0, 0, 1.82), mat(CORAL, 'rubber'), b=.02)
        for i in range(7):
            ring(.06, .012, (0, 0, 1.56 + i * .09), mat('#C8323C', 'rubber'))
        box((.36, .012, .4), (0, -.105, .98), mat(LIME), .004)
        text('GJ01', .13, (0, -.114, .98), mat(WHITE), UP, .006)
    e = put(bat, (-.62, -.25, .05))
    e.rotation_euler = (D(-12), D(16), 0)
    ball(.2, (-.1, -.85, .2), mat(RED, 'gloss'))
    for o in (-.016, .016):
        ring(.2, .009, (-.1 + o, -.85, .2), mat(CREAM, 'fabric'), (0, D(90), D(25)))


def plane():
    """Nose to +X."""
    blob([((-.9, 0, .72), .16), ((-.7, 0, .71), .19), ((-.5, 0, .7), .22), ((-.25, 0, .69), .26), ((0, 0, .68), .3), ((.22, 0, .67), .32), ((.45, 0, .66), .33), ((.75, 0, .65), .3)], mat(CORAL, 'paint'), .022, 20)

    def sl(w, d, n=24):
        return [(math.copysign(abs(math.cos(t)) ** .5, math.cos(t)) * d / 2, math.copysign(abs(math.sin(t)) ** .35, math.sin(t)) * w / 2) for t in [i / (n * 2) * math.tau for i in range(n * 2)]]
    slab(sl(2.7, .55), .09, (.28, 0, 1.08), mat(YELLOW, 'paint'), b=.035)
    slab(sl(2.5, .52), .09, (.28, 0, .47), mat(YELLOW, 'paint'), b=.035)
    for s in (-1, 1):
        for x in (.13, .43):
            tube([(x, s * .95, .5), (x, s * .95, 1.08)], .025, mat(WOOD, 'wood'))
            tube([(x, s * .2, .8), (x, s * .3, 1.08)], .022, mat(WOOD, 'wood'))
        wheel(.14, .09, (.42, s * .3, .14), YELLOW)
        tube([(.42, 0, .4), (.42, s * .28, .15)], .025, mat(WOOD, 'wood'))
        slab(star(.17, .075), .012, (.28, s * .82, 1.13), mat(WHITE), b=.003)
    slab(sl(.95, .32), .07, (-.95, 0, .75), mat(TEAL, 'paint'), b=.03)
    slab([(-.2, 0), (.2, 0), (.02, .42), (-.16, .46)], .07, (-.94, 0, .8), mat(TEAL, 'paint'), UP, b=.03)
    cyl(.2, .08, (1.04, 0, .65), mat(WHITE, 'paint'), (0, D(90), 0))
    ball(.09, (1.13, 0, .65), mat(TEAL, 'gloss'))
    box((.04, .16, 1.15), (1.1, 0, .65), mat(WOOD, 'wood'), .018, (D(28), 0, 0))
    ball(.17, (-.22, 0, 1.0), mat('#F3C08F', 'plastic'))
    ball(.18, (-.24, 0, 1.04), mat(TEAL, 'paint'), (1, 1, .85))


def balloon():
    """Hot-air balloon, decorative only."""
    cols = [CORAL, CREAM, ORANGE, CREAM]
    n, rows = 12, 36
    for k in range(n):
        vs, fs = [], []
        for i in range(rows + 1):
            t = i / rows
            z = 1.0 + t * 2.5
            r = 1.12 * math.sin(math.pi * min(1, (t * .9 + .1)) ** 1.35) ** .75 if t < 1 else 0
            r = max(r, .26 * (1 - t) if t < .2 else 0)
            for j in range(9):
                u = j / 8
                a = (k + u) / n * math.tau
                rr = r * (1 + .07 * math.sin(u * math.pi))
                vs.append((math.cos(a) * rr, math.sin(a) * rr, z))
        for i in range(rows):
            for j in range(8):
                q = i * 9 + j
                fs.append((q, q + 1, q + 10, q + 9))
        me = bpy.data.meshes.new('b')
        me.from_pydata(vs, [], fs)
        o = bpy.data.objects.new('b', me)
        bpy.context.collection.objects.link(o)
        _m = mat(cols[k % 4], 'fabric')
        me.materials.append(_m)
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    box((.56, .56, .42), (0, 0, .22), mat('#B9763C', 'wood'), .08)
    ring(.29, .055, (0, 0, .45), mat(TEAL, 'fabric'))
    for x in (-.2, .2):
        for y in (-.2, .2):
            tube([(x, y, .4), (x * 1.2, y * 1.2, 1.15)], .012, mat(INK))


# ------------------------------------------------------------ puzzles
def magic_cube():
    cols = {'+x': CORAL, '-x': ORANGE, '+y': BLUE, '-y': LIME, '+z': YELLOW}
    random.seed(4)
    pal = [CORAL, ORANGE, BLUE, LIME, YELLOW, WHITE]
    u = .56

    def layer(k):
        def mixed(d):
            return mat(cols[d] if random.random() < .72 else random.choice(pal), 'gloss')

        def f():
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    box((u - .015,) * 3, (i * u, j * u, 0), mat('#1D2529'), .07)
                    if i:
                        box((.03, u * .82, u * .82), (i * u * 1.5, j * u, 0), mixed('+x' if i > 0 else '-x'), .012)
                    if j:
                        box((u * .82, .03, u * .82), (i * u, j * u * 1.5, 0), mixed('+y' if j > 0 else '-y'), .012)
                    if k == 2:
                        box((u * .82, u * .82, .03), (i * u, j * u, u / 2), mixed('+z'), .012)
        return f
    for k in range(3):
        put(layer(k), (0, 0, .28 + k * .56), -24 if k == 2 else 0)


def circ(r):
    return [(math.cos(i / 40 * math.tau) * r, math.sin(i / 40 * math.tau) * r) for i in range(40)]


def plus(r):
    k = r * .36
    return [(-k, -r), (k, -r), (k, -k), (r, -k), (r, k), (k, k), (k, r), (-k, r), (-k, k), (-r, k), (-r, -k), (-k, -k)]


def shape_sorter():
    box((1.5, 1.5, 1.4), (0, 0, .75), mat(WOOD, 'wood'), .07)
    box((1.58, 1.58, .14), (0, 0, 1.45), mat(TEAL, 'paint'), .06)
    dark = mat('#4A2F18', 'rubber')
    sq = [(-.2, -.2), (.2, -.2), (.2, .2), (-.2, .2)]
    tr = [(-.26, -.195), (.26, -.195), (0, .26)]
    pos = [(-.36, 1.02), (.36, 1.02), (-.36, .42), (.36, .42)]
    for (p, c), (x, z) in zip([(circ(.22), CORAL), (star(.3, .15), YELLOW), (sq, SKY), (tr, LIME)], pos):
        slab([(a * 1.24, b * 1.24) for a, b in p], .03, (x, -.755, z), mat(c, 'paint'), UP, b=.008)
        slab(p, .03, (x, -.766, z), dark, UP, b=.004)
    R = (D(90), 0, D(90))
    for (p, c), (y, z) in zip([(heart(.25), PINK), (plus(.22), ORANGE), (tr, VIOLET), (circ(.22), LIME)], pos):
        slab([(a * 1.24, b * 1.24) for a, b in p], .03, (.755, y, z), mat(c, 'paint'), R, b=.008)
        slab(p, .03, (.766, y, z), dark, R, b=.004)
    slab(star(.3, .15), .3, (-.15, .0, 1.67), mat(YELLOW, 'paint'), b=.03)
    cyl(.2, .34, (.38, .2, 1.69), mat(CORAL, 'paint'))
    slab(plus(.24), .28, (-1.15, -.75, .14), mat(ORANGE, 'paint'), (0, 0, D(20)), b=.03)
    box((.36,) * 3, (-.45, -1.2, .18), mat(SKY, 'paint'), .035, (0, 0, D(32)))
    slab(heart(.27), .26, (1.0, -1.1, .13), mat(PINK, 'paint'), (0, 0, D(-12)), b=.03)


def ludo():
    n, u = 15, .16
    box((n * u + .22, n * u + .22, .16), (0, 0, .08), mat(WOOD, 'wood'), .05)
    box((n * u, n * u, .02), (0, 0, .168), mat(CREAM, 'paint'), .005)

    def pawn(x, y, z, c):
        cyl(.085, .08, (x, y, z), mat(c, 'gloss'), b=.02)
        cyl(.065, .18, (x, y, z + .12), mat(c, 'gloss'), r2=.03, b=.005)
        ball(.068, (x, y, z + .25), mat(c, 'gloss'))
    for (cx, cy), c in zip([(-4.5, -4.5), (4.5, -4.5), (4.5, 4.5), (-4.5, 4.5)], [CORAL, BLUE, YELLOW, LIME]):
        box((6 * u - .02, 6 * u - .02, .02), (cx * u, cy * u, .18), mat(c, 'paint'), .008)
        box((4 * u, 4 * u, .02), (cx * u, cy * u, .19), mat(WHITE, 'paint'), .009)
        for a in (-1, 1):
            for b in (-1, 1):
                x, y = (cx + a) * u, (cy + b) * u
                cyl(.11, .02, (x, y, .2), mat(c, 'paint'), b=.004)
                if (a, b) != (1, -1) or c == YELLOW:
                    pawn(x, y, .25, c)
    home = {(i, 7): CORAL for i in range(1, 6)} | {(i, 7): YELLOW for i in range(9, 14)} | {(7, j): BLUE for j in range(1, 6)} | {(7, j): LIME for j in range(9, 14)}
    home |= {(1, 6): CORAL, (8, 1): BLUE, (13, 8): YELLOW, (6, 13): LIME}
    for i in range(n):
        for j in range(n):
            if (6 <= i <= 8) != (6 <= j <= 8):
                box((u - .014, u - .014, .014), ((i - 7) * u, (j - 7) * u, .183), mat(home.get((i, j), WHITE), 'paint'), .004)
    for a, c in ((0, CORAL), (90, BLUE), (180, YELLOW), (270, LIME)):
        slab([(0, 0), (-1.5 * u, 1.5 * u), (-1.5 * u, -1.5 * u)], .016, (0, 0, .187), mat(c, 'paint'), (0, 0, D(a)), b=.004)
    for (i, j, c) in ((4, 6, CORAL), (8, 4, BLUE), (6, 10, LIME)):
        pawn((i - 7) * u, (j - 7) * u, .23, c)

    def die():
        box((.26,) * 3, (0, 0, .13), mat(WHITE, 'gloss'), .045)
        for x, y in ((-.06, -.06), (.06, .06), (-.06, .06), (.06, -.06), (0, 0)):
            ball(.026, (x, y, .258), mat(INK), (1, 1, .3))
        for x, z in ((-.06, .07), (.06, .19)):
            ball(.026, (x, -.128, z), mat(INK), (1, .3, 1))
            ball(.026, (.128, x, z), mat(INK), (.3, 1, 1))
    put(die, (.28, -1.6, 0), 24)
    put(die, (-.22, -1.68, 0), -14)


# ------------------------------------------------------------ creative
def paint_set():
    hole = [(.62 + math.cos(t) * .13, -.16 - math.sin(t) * .13) for t in [i / 10 * math.tau for i in range(10)]]
    slab([(-1.1, -.1), (-.85, .55), (-.1, .8), (.75, .62), (1.12, .05), (.9, -.5), (.42, -.45), (.18, -.62), (-.3, -.75), (-.85, -.6)], .1, (0, -.25, .06), mat(WOOD, 'wood'), b=.04, smooth=True, holes=[hole])
    for (x, y, c) in [(-.8, -.1, CORAL), (-.55, .3, ORANGE), (-.1, .48, YELLOW), (.38, .42, LIME), (.78, .2, SKY), (-.6, -.46, VIOLET)]:
        blob([((x, y - .25, .14), .15, (1, 1, .42)), ((x + .05, y - .2, .18), .09, (1, 1, .6))], mat(c, 'gloss'), .014, 8)
    cyl(.36, .7, (-.45, .95, .35), mat(TEAL, 'gloss'), b=.05)
    ring(.36, .04, (-.45, .95, .7), mat(WHITE, 'gloss'))
    for (dx, dy, tx, ty, c) in [(-.14, 0, -12, 4, CORAL), (.04, .1, 2, -6, YELLOW), (.16, -.05, 13, 5, LIME), (-.02, -.12, -3, 9, SKY)]:
        def b():
            cyl(.04, 1.25, (0, 0, .62), mat(c, 'paint'), r2=.055)
            cyl(.062, .2, (0, 0, 1.33), mat('#D9DEE0', 'metal'))
            blob([((0, 0, 1.45), .065), ((0, 0, 1.55), .07), ((0, 0, 1.67), .035)], mat(c, 'gloss'), .012, 6)
        e = put(b, (-.45 + dx, .95 + dy, .2))
        e.rotation_euler = (D(ty), D(tx), 0)
    for (x, y, c) in [(.55, .95, ORANGE), (1.02, .8, VIOLET)]:
        cyl(.2, .4, (x, y, .2), mat(WHITE, 'gloss'), b=.04)
        cyl(.21, .14, (x, y, .46), mat(c, 'gloss'), b=.03)
        cyl(.203, .2, (x, y, .2), mat(c), b=.0)


def crayons():
    cols = [RED, ORANGE, YELLOW, LIME, GREEN, SKY, BLUE, VIOLET, PINK]
    box((1.7, .5, 1.05), (0, 0, .525), mat(YELLOW, 'paint'), .04)
    box((1.72, .52, .3), (0, 0, .3), mat(TEAL, 'paint'), .04)
    text('GJ01', .34, (0, -.256, .76), mat(INK), UP, .006)
    text('CRAYONS', .17, (0, -.266, .3), mat(WHITE), UP, .006)

    def cr(c):
        def f():
            cyl(.085, 1.1, (0, 0, .55), mat(c, 'paint'), b=.01)
            cyl(.087, .07, (0, 0, .93), mat(INK), b=.004)
            cyl(.082, .16, (0, 0, 1.18), mat(c, 'plastic'), r2=.035, b=.01)
        return f
    for i, c in enumerate(cols):
        put(cr(c), ((i - 4) * .18, .07 * (-1) ** i, .28 + .07 * math.sin(i * 1.9)))
    for (x, y, rz, c) in [(-.6, -.72, 18, CORAL), (.4, -.6, -12, LIME), (-.3, -1.0, 8, SKY)]:
        e = put(cr(c), (x, y, .087))
        e.rotation_euler = (0, D(90), D(rz))


def dough():
    def tub(c, op=False):
        def f():
            cyl(.4, .62, (0, 0, .31), mat(WHITE, 'gloss'), b=.05)
            cyl(.405, .3, (0, 0, .3), mat(c), b=0)
            if op:
                blob([((0, 0, .6), .34, (1, 1, .5)), ((.1, .05, .72), .17), ((-.12, -.06, .7), .14)], mat(c, 'rubber'), .02, 8)
            else:
                cyl(.435, .16, (0, 0, .68), mat(c, 'gloss'), b=.05)
                slab(star(.2, .1), .03, (0, 0, .77), mat(WHITE), b=.01)
        return f
    put(tub(CORAL), (-.95, .2, 0))
    put(tub(YELLOW), (0, .3, 0))
    put(tub(SKY, True), (.95, .2, 0))
    put(tub(LIME), (-.5, .25, .77))
    put(tub(ORANGE), (.42, .3, .77))
    put(tub(VIOLET), (-.02, .28, 1.54))
    slab(star(.34, .18), .16, (-.75, -.75, .08), mat(YELLOW, 'rubber'), (0, 0, .2), b=.06)
    slab(heart(.32), .16, (.1, -.85, .08), mat(CORAL, 'rubber'), (0, 0, -.2), b=.025)
    cyl(.1, .95, (.95, -.75, .1), mat(WOOD, 'wood'), (0, D(90), D(24)), b=.03)
    for s in (-1, 1):
        ball(.075, (.95 + s * .5 * math.cos(D(24)), -.75 + s * .5 * math.sin(D(24)), .1), mat(CORAL, 'gloss'))


# slug: (builder, camera azimuth, camera elevation)
TOYS = {
    'rainbow-ring-stacker': (rainbow_stacker, 25, 16), 'bead-counting-abacus': (abacus, 24, 12), 'sunny-notes-xylophone': (xylophone, 22, 38), 'build-a-rocket': (rocket, 18, 8),
    'little-builder-castle': (castle_blocks, 24, 16), 'brick-town-house': (brick_house, 28, 18), 'rainbow-arch-blocks': (rainbow_arch, 24, 14),
    'barney-the-teddy': (teddy, 18, 8), 'clover-the-bunny': (bunny, 18, 7), 'dino-dash-plush': (dino, 38, 9), 'gigi-the-giraffe': (giraffe, 28, 6),
    'turbo-01-race-car': (race_car, 38, 20), 'mud-monster-truck': (monster_truck, 38, 14), 'ahmedabad-auto': (rickshaw, 36, 12), 'sky-dart-drone': (drone, 22, 24),
    'splashy-the-duck': (duck, 28, 10), 'jingle-ring-rattle': (rattle, 18, 8), 'chhuk-chhuk-train': (train, 30, 18),
    'uttarayan-patang-set': (kite, 14, 10), 'zippy-kick-scooter': (scooter, 34, 14), 'gully-cricket-set': (cricket, 16, 12), 'sky-loop-biplane': (plane, 36, 22),
    'twist-and-turn-cube': (magic_cube, 36, 24), 'peekaboo-shape-sorter': (shape_sorter, 34, 22), 'family-ludo-board': (ludo, 28, 38),
    'little-picasso-paint-set': (paint_set, 14, 30), 'happy-crayon-box': (crayons, 20, 18), 'squish-dough-tubs': (dough, 16, 20),
    'hot-air-balloon': (balloon, 15, 4),
}
