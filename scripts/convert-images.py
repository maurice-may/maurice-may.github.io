"""Convert originals to WebP. Run: py scripts/convert-images.py [filenames...]"""
from pathlib import Path
import runpy
import sys

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Install Pillow first: py -m pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS = ROOT / "originals"
DEST = ROOT / "assets" / "images"


def convert(source):
    # Keep names predictable and independent of the source extension.
    slug = source.stem.lower().replace(" ", "-")
    outputs = [DEST / "thumbnails" / f"{slug}.webp", DEST / "full" / f"{slug}.webp", DEST / "display" / f"{slug}.webp"]
    if all(p.exists() and p.stat().st_mtime_ns >= source.stat().st_mtime_ns for p in outputs):
        print(f"Skipping {source.name}")
        return
    for target in outputs:
        target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image).convert("RGB")
        icc = image.info.get("icc_profile")
        if not outputs[1].exists():
            image.save(outputs[1], "WEBP", lossless=True, method=6, icc_profile=icc)
        if not outputs[2].exists():
            display = image.copy()
            display.thumbnail((2560, 2560), Image.Resampling.LANCZOS)
            display.save(outputs[2], "WEBP", quality=90, method=6, icc_profile=icc)
        if not outputs[0].exists():
            image.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
            image.save(outputs[0], "WEBP", quality=90, method=6, icc_profile=icc)
    print(f"Converted {source.name}")


if __name__ == "__main__":
    files = [ORIGINALS / name for name in sys.argv[1:]] if len(sys.argv) > 1 else sorted(ORIGINALS.iterdir())
    for source in files:
        if source.suffix.lower() in {".png", ".jpg", ".jpeg"}:
            convert(source)
    runpy.run_path(str(ROOT / 'scripts' / 'audit-images.py'))['write_dimensions']()
