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

Find the object in the `portfolio` array in [script.js](./script.js), for example by searching for `NGC 281`. Each `exposureGroups` entry represents light frames from one session or exposure setting. `frames` is the number of light frames, and `seconds` is the duration of each frame in seconds. Change those numbers to correct an existing session, or add another group for a new session. The viewer sums confirmed groups automatically; calibration frames must not be included.

```js
// Pacman Nebula: the second session below is hypothetical.
exposureGroups: [
  { frames: 42, seconds: 300 },
  { frames: 24, seconds: 300 }
]
```

This would show 5 h 30 min. An `integrationSeconds` value overrides the calculated total, so use it for an independently known total when frame details are uncertain; update or remove that override when adding sessions. Mark an estimated total with `integrationEstimated: true`. Within a group, use `framesEstimated: true` or `secondsEstimated: true` for estimated values. For ranges, the Ring Nebula demonstrates `integrationRange: [600, 900]` in seconds and `framesRange: [30, 45]`. Estimated or incomplete groups do not produce an exact calculated total.

Optional fields include `date`, `nights`, `telescope`, `camera`, `mount`, `filters`, `imagingType`, `bandpass`, `guiding` and `processing`. Unknown fields are hidden. The Mineral Moon uses `capturedFrames`, `exposureSeconds` (0.003 means 3 ms), `stackingPercent` and `stackedFrames` instead of a deep-sky integration total.
