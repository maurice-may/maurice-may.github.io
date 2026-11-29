# Astrophotography portfolio

The site is static and works on GitHub Pages. The gallery data is in [script.js](./script.js); the hero uses the Eastern Veil full-size image.

## Adding a photograph

1. Keep a backup of the original and place a PNG or JPEG in the local `originals/` directory. This directory is ignored by Git and is not published; Git is not a backup for these files.
2. Install Python and Pillow once: `py -m pip install Pillow` (or use your Python executable in place of `py`).
3. Run `py scripts/convert-images.py`. It creates WebP files in `assets/images/thumbnails/` and `assets/images/full/`, and skips files whose outputs are newer than the source. To convert selected files only, pass their filenames in quotes, for example `py scripts/convert-images.py "my image.png"`.
4. Add an object to the `portfolio` array in [script.js](./script.js). Set `image` to the original filename without its extension, in lowercase with spaces replaced by hyphens (for example, `my-image`). Use a unique basename; PNG and JPEG files with the same basename would collide. Add any known acquisition fields shown in the defaults; empty fields are not displayed.
5. Review the result, then commit and push the site changes and generated WebP files. Do not commit the originals.

The converter applies EXIF orientation, preserves embedded ICC profiles when present, resizes thumbnails to fit within 1200 × 1200 pixels with Lanczos resampling and encodes them as WebP quality 90, method 6. Full-size WebP uses lossless encoding, method 6. WebP stores 8-bit channels: 16-bit PNG sources are converted to 8-bit before encoding, so retain the originals for the complete source data. No sharpening or colour adjustments are applied. Delete or rename an output only if you intend to regenerate it; a newer output is otherwise reused.

## Acquisition metadata

Each entry can include `integrationSeconds`, `lightFrames`, `exposureSeconds`, `date`, `nights`, `telescope`, `camera`, `mount`, `filters` and `processing`. Leave unknown values empty. Durations are stored in seconds and formatted for display. If a total is not specified, the viewer calculates it from light-frame count and exposure duration, or from complete exposure groups. For mixed durations or filters, for example:

```js
exposureGroups: [
  { filter: 'H-alpha', frames: 60, seconds: 180 },
  { filter: 'OIII', integrationSeconds: 7200 }
]
```

These numbers illustrate the structure, not actual acquisition data. An explicitly supplied `integrationSeconds` takes precedence; incomplete groups are not used to infer a total.
