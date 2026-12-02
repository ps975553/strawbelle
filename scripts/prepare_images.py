"""Produce immutable media, product records and a small listing index from the shop's canonical products."""
import base64
import hashlib
import io
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps

public = Path('public')
root = public / 'store-data'
media = root / 'media'
records = root / 'records'
for directory in (media, records):
    directory.mkdir(parents=True, exist_ok=True)
products = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()
def digest(data):
    return hashlib.sha256(data).hexdigest()[:20]
def save_image(image, path, size, quality):
    if path.exists():
        return
    copy = image.copy()
    copy.thumbnail(size, Image.Resampling.LANCZOS)
    copy.save(path, 'WEBP', quality=quality, method=4)

def artwork(url, thumbnail=False):
    if url.startswith('data:'):
        data = base64.b64decode(url.split(',', 1)[1])
    elif url.startswith(('https://','http://')):
        return url, url
    else:
        data = (public / url.lstrip('./')).read_bytes()
    key = digest(data)
    with Image.open(io.BytesIO(data)) as source:
        suffix = {'JPEG': 'jpg', 'PNG': 'png', 'WEBP': 'webp', 'GIF': 'gif'}[source.format]
        full = media / (key + '-original.' + suffix)
        small = media / (key + '-320.webp')
        large = media / (key + '-640.webp')
        if not full.exists():
            full.write_bytes(data)
        if not (small.exists() and large.exists()):
            image = ImageOps.exif_transpose(source)
            save_image(image, small, (320, 400), 86)
            save_image(image, large, (640, 800), 88)
    def url_for(path):
        return './' + path.relative_to(public).as_posix()
    return url_for(small if thumbnail else full), url_for(large)

index, search = [], {}
for p in products:
    if not p['galleryImages']:
        p['galleryImages'] = [p['thumbnail']]
    p['thumbnail'], p['thumbnailLarge'] = artwork(p['thumbnail'], True)
    p['galleryImages'] = [artwork(image)[0] for image in p['galleryImages'] if image]
    for color in p['colors']:
        if color.get('image'):
            color['image'] = artwork(color['image'])[0]
    data = encode(p)
    key = digest(data)
    (records / (key + '.json')).write_bytes(data)
    row = {k:p.get(k) for k in ('id','category','collection','price','rating','discountPercentage','bestSeller','isNewArrival','createdAt','status','stock','updatedAt')}
    row['file'] = key
    index.append(row)
    search[p['id']] = '\n'.join([p['title'],p['description'],p['material'],*(c['name'] for c in p['colors'])]).lower()
search_bytes = encode(search)
search_file = 'search-' + digest(search_bytes) + '.json'
(root / search_file).write_bytes(search_bytes)
index_bytes = encode({'items':index, 'search':search_file})
index_file = 'index-' + digest(index_bytes) + '.json'
(root / index_file).write_bytes(index_bytes)
generated = Path('src/generated')
generated.mkdir(exist_ok=True)
(generated/'catalog.ts').write_text("export const catalogIndexUrl = './store-data/" + index_file + "';\n",encoding='utf-8')
# The home category tiles are rendered at 85 CSS pixels.
for name in ['handbag-category','women-perfume-category','rose-gold-crystal-studded-watch','ladies-sunglasses-category','luxury-scarves-category','shoes-category']:
    with Image.open(public/'catalog/images'/ (name+'.png')) as image:
        save_image(image, media/(name+'.webp'), (255,255), 88)
for name in ['premium-imported-quality','first-order-welcome']:
    with Image.open(public/'banners'/(name+'.webp')) as image:
        save_image(image, media/(name+'-mobile.webp'), (800,800), 90)
print(f'Prepared {len(products)} distinct products; listing index {len(index_bytes):,} bytes.')

