"""Generate display-size WebP posters in _site; originals are never modified."""
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
site = root / '_site'
if not (site / 'data/catalog.json').is_file():
    raise SystemExit('Build _site first with node scripts/build-pages.mjs')
catalog = json.loads((site / 'data/catalog.json').read_text(encoding='utf-8'))
paths = {'assets/placeholders/ai-default.png', 'assets/placeholders/netflix-placeholder.png'}
for film in catalog['films']:
    paths.update(film.get(k) for k in ('aiPosterPath', 'placeholderPosterPath', 'posterPath') if film.get(k))
out = site / 'assets/poster-previews'
out.mkdir(parents=True, exist_ok=True)
manifest = {}
original_bytes = preview_bytes = 0
for name in sorted(paths):
    source = (site / name).resolve()
    if not source.is_relative_to(site.resolve()) or not source.is_file():
        raise ValueError(f'Invalid public poster path: {name}')
    key = hashlib.sha256(source.read_bytes()).hexdigest()[:24]
    with Image.open(source) as raw:
        image = ImageOps.exif_transpose(raw).convert('RGB')
        variants = []
        for width in (240, 480):
            preview = image.copy()
            preview.thumbnail((width, 100000), Image.Resampling.LANCZOS)
            destination = out / f'{key}-{width}.webp'
            if not destination.exists():
                preview.save(destination, 'WEBP', quality=78, method=5)
            variants.append({'src':destination.relative_to(site).as_posix(), 'width':preview.width})
        manifest[name] = variants
        original_bytes += source.stat().st_size
        preview_bytes += (out / f'{key}-240.webp').stat().st_size
(site / 'data/poster-previews.js').write_text('window.XMAS_POSTER_PREVIEWS=' + json.dumps(manifest, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(json.dumps({'posters':len(manifest), 'originalBytes':original_bytes, 'preview240Bytes':preview_bytes}))
