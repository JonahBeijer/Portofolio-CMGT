"""Rebuild responsive hobby derivatives without changing the source photographs.

Optional authoring dependency: Pillow. Runtime/build does not require Python.
Run from the repository root: python scripts/optimize-hobby-images.py
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'travel-1': '5b3101c2-059b-4608-bc8a-2034e1c0846d.JPG',
    'travel-2': 'IMG_6192.jpeg',
    'car-1': 'F6A9918D-EA33-445F-9695-8823C608F4BD.jpg',
    'car-2': 'A3693019-23D2-4D2A-ABE0-C8C98AA68D85.JPG',
    'raves-1': 'IMG_7457.jpg',
    'raves-2': 'IMG_7458.jpg',
}
destination = ROOT / 'img' / 'hobbies'
destination.mkdir(exist_ok=True)
for name, source in SOURCES.items():
    with Image.open(ROOT / 'img' / source) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        for width in (480, 960):
            output = image.copy()
            output.thumbnail((width, width * 3), Image.Resampling.LANCZOS)
            path = destination / f'{name}-{width}.webp'
            output.save(path, 'WEBP', quality=82, method=6)
            print(f'{path.relative_to(ROOT)}: {output.width}x{output.height}, {path.stat().st_size} bytes')
