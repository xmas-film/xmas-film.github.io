"""CI-only poster derivatives; never create a second local site folder."""
import hashlib
import html
import json
import re
from pathlib import Path
import os
import subprocess
if os.environ.get('GITHUB_ACTIONS') != 'true':
    raise SystemExit('This step runs only on GitHub Actions. Local files already form the public site.')
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
site = root / '_site'
if not (site / 'data/catalog.json').is_file():
    raise SystemExit('Build _site first with node scripts/build-pages.mjs')
catalog = json.loads((site / 'data/catalog.json').read_text(encoding='utf-8'))
# Use the exact same input policy as the local Node preflight. Remote YouTube
# thumbnails stay remote and are neither downloaded nor passed to Pillow.
paths = json.loads(subprocess.check_output(
    ['node', str(root / 'scripts/poster-inputs.cjs'), str(site)], text=True, encoding='utf-8'
))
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
# New static collection pages reuse the same derivatives as the interactive cards.
# Leave source HTML and original posters untouched; rewrite only generated _site.
collection_pages = 0
for page in site.rglob('index.html'):
    if 'collections' not in page.relative_to(site).parts:
        continue
    prefix = '../' * len(page.relative_to(site).parent.parts)
    def use_preview(match):
        variants = manifest.get(html.unescape(match.group(1)))
        if not variants:
            return match.group(0)
        srcset = ', '.join(prefix + item['src'] + ' ' + str(item['width']) + 'w' for item in variants)
        return '<img src="' + prefix + variants[0]['src'] + '" srcset="' + srcset + '" sizes="120px"'
    current = page.read_text(encoding='utf-8')
    updated = re.sub(r'<img src="(?:/|(?:\.\./)*)([^\"]+)"', use_preview, current)
    if updated != current:
        page.write_text(updated, encoding='utf-8')
        collection_pages += 1
print(json.dumps({'posters':len(manifest), 'originalBytes':original_bytes, 'preview240Bytes':preview_bytes, 'optimizedCollectionPages':collection_pages}))
