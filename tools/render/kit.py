"""Small modelling kit on top of Blender's Python module. Used by toys.py."""
import bpy, math, random
from mathutils import Vector, Matrix, Euler

LIME, ORANGE, TEAL, CORAL, YELLOW = '#8FC31F', '#FF8A14', '#11748C', '#F04A54', '#FFC91F'
CREAM, WHITE, INK, SKY, PINK, VIOLET = '#FFF1D6', '#FBFAF5', '#1B2A30', '#38B6D8', '#FF8FB0', '#7A63C9'
WOOD, GREEN, BLUE, RED = '#DDA869', '#3FA34D', '#2272C9', '#E5282F'
RAINBOW = [RED, ORANGE, YELLOW, LIME, SKY, BLUE, VIOLET]
D = math.radians
_m = {}


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((v + .055) / 1.055) ** 2.4 if v > .04045 else v / 12.92 for v in c] + [1]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear()


def mat(color, kind='plastic'):
    key = (color, kind)
    if key in _m:
        return _m[key]
    m = bpy.data.materials.new(f'{kind}{color}')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)

    def bump(scale, strength, dist=.01, stretch=None):
        t = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); bu = n.new('ShaderNodeBump')
        no.inputs['Scale'].default_value = scale
        no.inputs['Detail'].default_value = 4
        bu.inputs['Strength'].default_value = strength
        bu.inputs['Distance'].default_value = dist
        l.new(t.outputs['Object'], no.inputs['Vector'])
        l.new(no.outputs['Fac'], bu.inputs['Height'])
        l.new(bu.outputs['Normal'], b.inputs['Normal'])
        return no

    if kind == 'plastic':
        b.inputs['Roughness'].default_value = .3
        b.inputs['Coat Weight'].default_value = .35
        b.inputs['Coat Roughness'].default_value = .12
        b.inputs['Subsurface Weight'].default_value = .06
        b.inputs['Subsurface Scale'].default_value = .05
    elif kind == 'gloss':
        b.inputs['Roughness'].default_value = .14
        b.inputs['Coat Weight'].default_value = .7
        b.inputs['Coat Roughness'].default_value = .04
    elif kind == 'paint':  # painted wood
        b.inputs['Roughness'].default_value = .46
        b.inputs['Coat Weight'].default_value = .12
        bump(30, .12, .006)
    elif kind == 'rubber':
        b.inputs['Roughness'].default_value = .72
    elif kind == 'metal':
        b.inputs['Metallic'].default_value = 1
        b.inputs['Roughness'].default_value = .24
    elif kind == 'glass':
        b.inputs['Roughness'].default_value = .06
        b.inputs['Coat Weight'].default_value = 1
    elif kind == 'fabric':
        b.inputs['Roughness'].default_value = .95
        b.inputs['Sheen Weight'].default_value = .5
        b.inputs['Sheen Roughness'].default_value = .4
        bump(130, .55, .012)
    elif kind == 'hair':
        b.inputs['Roughness'].default_value = .75
        b.inputs['Sheen Weight'].default_value = .3
    elif kind == 'wood':
        b.inputs['Roughness'].default_value = .5
        b.inputs['Coat Weight'].default_value = .08
        t = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
        no = n.new('ShaderNodeTexNoise'); r = n.new('ShaderNodeValToRGB')
        mp.inputs['Scale'].default_value = (1.2, 14, 14)
        no.inputs['Scale'].default_value = 2.2
        no.inputs['Detail'].default_value = 6
        c = lin(color)
        r.color_ramp.elements[0].color = [c[0] * .68, c[1] * .6, c[2] * .52, 1]
        r.color_ramp.elements[0].position = .3
        r.color_ramp.elements[1].color = c
        r.color_ramp.elements[1].position = .62
        l.new(t.outputs['Object'], mp.inputs['Vector'])
        l.new(mp.outputs['Vector'], no.inputs['Vector'])
        l.new(no.outputs['Fac'], r.inputs['Fac'])
        l.new(r.outputs['Color'], b.inputs['Base Color'])
    _m[key] = m
    return m


def _fin(o, m, bevel=0, seg=4, smooth=True):
    if m is not None:
        o.data.materials.append(m)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL')
        bv.width, bv.segments, bv.harden_normals = bevel, seg, True
        bv.limit_method = 'ANGLE'
        bv.angle_limit = D(40)
    if smooth and hasattr(o.data, 'polygons'):
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o


def box(s, l, m, b=.05, r=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=l, rotation=r)
    o = bpy.context.object
    o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fin(o, m, min(b, min(s) * .49))


def cyl(rad, h, l, m, r=(0, 0, 0), b=.03, r2=None, v=72):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=rad, depth=h, location=l, rotation=r, vertices=v)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=rad, radius2=r2, depth=h, location=l, rotation=r, vertices=v)
    o = bpy.context.object
    if b:
        return _fin(o, m, min(b, h * .45), 4)
    _fin(o, m)
    o.data.set_sharp_from_angle(angle=D(35))
    return o


def ball(rad, l, m, s=(1, 1, 1), r=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rad, location=l, rotation=r, segments=64, ring_count=32)
    o = bpy.context.object
    o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fin(o, m)


def ring(R, rr, l, m, r=(0, 0, 0), s=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=rr, location=l, rotation=r, major_segments=96, minor_segments=32)
    o = bpy.context.object
    o.scale = s
    return _fin(o, m)


def slab(pts, depth, l, m, r=(0, 0, 0), b=.02, smooth=False, holes=()):
    """Extrude a 2D outline (XY plane) into a bevelled slab."""
    c = bpy.data.curves.new('s', 'CURVE')
    c.dimensions = '2D'
    c.fill_mode = 'BOTH'
    c.extrude = max(depth / 2 - b, .001)
    c.bevel_depth = b
    c.bevel_resolution = 4
    c.offset = -b
    c.resolution_u = 16
    for p in [pts, *holes]:
        if smooth:
            s = c.splines.new('BEZIER')
            s.bezier_points.add(len(p) - 1)
            for q, (x, y) in zip(s.bezier_points, p):
                q.co = (x, y, 0)
                q.handle_left_type = q.handle_right_type = 'AUTO'
        else:
            s = c.splines.new('POLY')
            s.points.add(len(p) - 1)
            for q, (x, y) in zip(s.points, p):
                q.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new('slab', c)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = l, r
    c.materials.append(m)
    return o


def tube(pts, rad, m, l=(0, 0, 0), r=(0, 0, 0), cyclic=False, smooth=True):
    c = bpy.data.curves.new('t', 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = rad, 8, 24, True
    s = c.splines.new('BEZIER')
    s.bezier_points.add(len(pts) - 1)
    for q, p in zip(s.bezier_points, pts):
        q.co = p
        q.handle_left_type = q.handle_right_type = 'AUTO' if smooth else 'VECTOR'
    s.use_cyclic_u = cyclic
    o = bpy.data.objects.new('tube', c)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = l, r
    c.materials.append(m)
    return o


def text(s, size, l, m, r=(0, 0, 0), depth=.01, font='C:/Windows/Fonts/arialbd.ttf'):
    c = bpy.data.curves.new('x', 'FONT')
    c.body, c.size, c.extrude, c.align_x, c.align_y = s, size, depth, 'CENTER', 'CENTER'
    c.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new('text', c)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = l, r
    c.materials.append(m)
    return o


def blob(parts, m, voxel=.035, smooth=10):
    """Merge spheres [(loc, radius, scale?, rot?)] into one soft organic body."""
    obs = []
    for p in parts:
        loc, rad = p[0], p[1]
        obs.append(ball(rad, loc, None, p[2] if len(p) > 2 else (1, 1, 1), p[3] if len(p) > 3 else (0, 0, 0)))
    return merge(obs, m, voxel, smooth)


def merge(obs, m, voxel=.035, smooth=10):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    rm = o.modifiers.new('r', 'REMESH')
    rm.mode, rm.voxel_size, rm.use_smooth_shade = 'VOXEL', voxel, True
    sm = o.modifiers.new('s', 'SMOOTH')
    sm.factor, sm.iterations = .5, smooth
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    o.data.materials.clear()
    return _fin(o, m)


def fur(o, color, length=.07, count=9000, kids=14, rad=.006):
    o.data.materials.append(mat(color, 'hair'))
    md = o.modifiers.new('fur', 'PARTICLE_SYSTEM')
    s = md.particle_system.settings
    s.type = 'HAIR'
    s.count, s.hair_length, s.hair_step = count, length, 4
    s.child_type = 'INTERPOLATED'
    s.child_percent, s.rendered_child_count = 2, kids
    s.child_length = 1
    s.clump_factor, s.clump_shape = .25, 0
    s.roughness_2, s.roughness_2_size = .03, .6
    s.roughness_endpoint = .03
    s.brownian_factor = .012
    s.root_radius, s.tip_radius, s.radius_scale = 1, .25, rad
    s.material = len(o.data.materials)
    s.use_hair_bspline = False
    return o


def put(fn, l=(0, 0, 0), rz=0, s=1):
    """Build a toy then move the whole thing; lets scenes reuse product models."""
    before = set(bpy.data.objects)
    fn()
    new = [o for o in bpy.data.objects if o not in before]
    e = bpy.data.objects.new('grp', None)
    bpy.context.collection.objects.link(e)
    for o in new:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler, e.scale = l, (0, 0, D(rz)), (s, s, s)
    return e


def wheel(rad, w, l, hub, tyre=INK, tread=False):
    r = (D(90), 0, 0)
    cyl(rad, w, l, mat(tyre, 'rubber'), r, b=w * .28)
    y = -1 if l[1] < 0 else 1
    cyl(rad * .62, w * .2, (l[0], l[1] + y * w * .46, l[2]), mat(hub), r, b=.015)
    ball(rad * .2, (l[0], l[1] + y * w * .56, l[2]), mat(WHITE), (1, .5, 1))
    if tread:
        for i in range(18):
            a = i / 18 * math.tau
            box((rad * .2, w * .96, rad * .13), (l[0] + math.cos(a) * rad, l[1], l[2] + math.sin(a) * rad), mat(tyre, 'rubber'), .012, (0, -a + D(90), 0))


def eye(l, r=.05, look=(0, -1, 0)):
    ball(r, l, mat('#15191B', 'gloss'))
    v = Vector(look).normalized()
    ball(r * .3, (l[0] + v.x * r * .82 - r * .25, l[1] + v.y * r * .82, l[2] + v.z * r * .8 + r * .35), mat('#FFFFFF', 'gloss'))


# ---------------------------------------------------------------- rendering
def stage(shadow=True):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'OPTIX'
    p.get_devices()
    for d in p.devices:
        d.use = d.type == 'OPTIX'
    c = sc.cycles
    c.device, c.samples, c.use_denoising, c.denoiser = 'GPU', 96, True, 'OPENIMAGEDENOISE'
    c.denoising_use_gpu = True
    c.adaptive_threshold = .02
    c.max_bounces, c.diffuse_bounces = 8, 4
    c.caustics_reflective = c.caustics_refractive = False
    sc.render.film_transparent = True
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (1, .985, .96, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .52


def bounds():
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in bpy.context.scene.objects:
        if o.type in {'MESH', 'CURVE', 'FONT'} and not o.name.startswith('_'):
            e = o.evaluated_get(dg)
            me = e.to_mesh()
            step = max(1, len(me.vertices) // 400)
            pts += [o.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), step)]
            e.to_mesh_clear()
    return pts


def lights(c, R):
    for nm, d, sz, en, col in [('key', (-1.1, -1.3, 1.7), 1.5, 62, (1, .97, .92)), ('fill', (1.7, -.9, .7), 2.0, 17, (.93, .97, 1)),
                               ('rim', (.7, 1.6, 1.5), 1.2, 44, (1, 1, 1)), ('front', (.1, -2, .5), 1.6, 10, (1, 1, 1))]:
        la = bpy.data.lights.new('_' + nm, 'AREA')
        la.size, la.energy, la.color = sz * R, en * R * R, col
        o = bpy.data.objects.new('_' + nm, la)
        bpy.context.collection.objects.link(o)
        o.location = c + Vector(d) * R * 1.7
        o.rotation_euler = (c - o.location).to_track_quat('-Z', 'Y').to_euler()


def shoot(path, az=32, el=16, res=(1000, 1000), margin=1.12, lens=85, zoom=1, shift=(0, 0), pts=None, samples=None, shadow=True, fixed=None):
    """Aim, auto-frame and render. Returns (centre, distance) so turntables can keep framing fixed."""
    sc = bpy.context.scene
    pts = pts or bounds()
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    c = (lo + hi) / 2
    R = (hi - lo).length / 2
    if '_key' not in bpy.data.objects:
        lights(c, R)
        pl = bpy.data.meshes.new('_f')
        pl.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)])
        f = bpy.data.objects.new('_floor', pl)
        f.location.z = lo.z - .001
        f.is_shadow_catcher = True
        bpy.context.collection.objects.link(f)
    bpy.data.objects['_floor'].hide_render = not shadow
    cam = bpy.data.objects.get('_cam')
    if not cam:
        cam = bpy.data.objects.new('_cam', bpy.data.cameras.new('_cam'))
        bpy.context.collection.objects.link(cam)
        sc.camera = cam
    cam.data.lens = lens
    sc.render.resolution_x, sc.render.resolution_y = res
    asp = res[0] / res[1]
    th = 18 / lens
    tx, ty = (th, th / asp) if asp >= 1 else (th * asp, th)
    a, e = D(az), D(el)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    rot = (-d).to_track_quat('-Z', 'Y')
    if fixed:
        c, dist = fixed
    else:
        inv = rot.inverted()
        dist = R * 4
        for _ in range(12):
            loc = [inv @ (p - (c + d * dist)) for p in pts]
            xs = [q.x / -q.z / tx for q in loc]
            ys = [q.y / -q.z / ty for q in loc]
            c = c + rot @ Vector(((max(xs) + min(xs)) / 2 * tx * dist, (max(ys) + min(ys)) / 2 * ty * dist, 0))
            dist *= max((max(xs) - min(xs)) / 2, (max(ys) - min(ys)) / 2) * margin
    tgt = c + rot @ Vector((shift[0] * tx * dist, shift[1] * ty * dist, 0))
    cam.location = tgt + d * dist / zoom
    cam.rotation_euler = rot.to_euler()
    cam.data.clip_start = .01
    if samples:
        sc.cycles.samples = samples
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return c, dist
