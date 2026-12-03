"""python optimize.py RENDERS SCENES CUTOUTS PHOTOS PUBLIC_MEDIA   Cleans shadows and writes responsive WebP files."""
import sys, glob, os
import numpy as np
from PIL import Image

fin, sc, cut, hi, out = sys.argv[1:6]
for d in ('products', 'scenes', 'kids', 'photos', 'spin'):
    os.makedirs(f'{out}/{d}', exist_ok=True)


def clean(im):
    """Shadow-only pixels: drop the faint full-frame tint, fade to nothing at the edges, tint warm-dark instead of black."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255
    h, w = a.shape[:2]
    sh = (a[..., :3].max(-1) < .06) & (a[..., 3] < .97)
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx / w, (w - 1 - xx) / w, yy / h, (h - 1 - yy) / h])
    f = np.clip(edge / .2, 0, 1)
    al = np.clip((a[..., 3] - .14) / .86, 0, 1) * f * f * (3 - 2 * f) * .8
    a[..., 3] = np.where(sh, al, a[..., 3])
    a[..., :3] = np.where(sh[..., None], np.array([.05, .13, .15]), a[..., :3])
    return Image.fromarray((a * 255 + .5).astype(np.uint8))


def save(im, path, w, q=84):
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=q, method=6, alpha_quality=90)


def new(src, dst):
    return not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src)


def trim(im, t=8):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > t else 0).getbbox())


for f in sorted(glob.glob(f'{fin}/*.png')):
    n = os.path.basename(f)[:-4]
    if not new(f, f'{out}/products/{n}.webp'):
        continue
    if n.endswith('-cut'):
        save(trim(Image.open(f)), f'{out}/products/{n}.webp', 640)
        continue
    im = clean(Image.open(f))
    save(im, f'{out}/products/{n}.webp', 1000)
    if n.endswith('-1'):
        save(im, f'{out}/products/{n}-sm.webp', 480)
for f in sorted(glob.glob(f'{sc}/*.png')):
    n = os.path.basename(f)[:-4]
    im = Image.open(f)
    im = trim(clean(im), 4) if n != 'auto-side' else trim(im)
    save(im, f'{out}/scenes/{n}.webp', 160 if n == 'auto-side' else 1600)
    if n != 'auto-side':
        save(im, f'{out}/scenes/{n}-sm.webp', 820, 80)
for f in sorted(glob.glob(f'{sc}/spin/*.png')):
    slug, i = os.path.basename(f)[:-4].rsplit('-', 1)
    os.makedirs(f'{out}/spin/{slug}', exist_ok=True)
    if new(f, f'{out}/spin/{slug}/{i}.webp'):
        save(clean(Image.open(f)), f'{out}/spin/{slug}/{i}.webp', 600, 76)


def body(im):
    """Keep only the large shape nearest the floor (drops props such as wall signs)."""
    from scipy import ndimage as nd
    a = np.asarray(im).copy()
    lab, n = nd.label(a[..., 3] > 60)
    size = nd.sum(a[..., 3] > 60, lab, range(1, n + 1))
    boxes = nd.find_objects(lab)
    keep = max((i for i in range(n) if size[i] > size.max() * .2), key=lambda i: boxes[i][0].stop) + 1
    m = nd.binary_dilation(lab == keep, iterations=3)
    a[..., 3] = np.where(m, a[..., 3], 0)
    return Image.fromarray(a)


KIDS = {'6250878': 'superhero', '32595506': 'reaching', '4714950': 'skateboard', '30594011': 'painter', '3661335': 'builder', '5560054': 'firefighter', '5560046': 'magician', '4714954': 'whale-hug', '29138542': 'princess', '4714956': 'explorer', '5560050': 'firefighter-full'}
for i, n in KIDS.items():
    f = f'{cut}/{i}.png'
    if os.path.exists(f):
        im = Image.open(f)
        if n == 'reaching':
            im = body(im)
        im = trim(im, 20)
        im.thumbnail((1200, 1200), Image.LANCZOS)
        im.save(f'{out}/kids/{n}.webp', 'WEBP', quality=84, method=6)
        im.thumbnail((620, 620), Image.LANCZOS)
        im.save(f'{out}/kids/{n}-sm.webp', 'WEBP', quality=80, method=6)
for i, n in {'8422255': 'playroom', '8422249': 'train-day', '3771604': 'family-train', '18990733': 'siblings', '3661454': 'tower', '8422207': 'play-mat'}.items():
    f = f'{hi}/{i}.jpg'
    if os.path.exists(f):
        im = Image.open(f).convert('RGB')
        save(im, f'{out}/photos/{n}.webp', 1800, 78)
        save(im, f'{out}/photos/{n}-sm.webp', 900, 74)
print('done')
