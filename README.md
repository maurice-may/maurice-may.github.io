# Astrophotography portfolio

The site is static and works on GitHub Pages. The gallery data is in [script.js](./script.js); the mobile hero uses the Eastern Veil full-size image.

## Desktop featured photograph

One eligible portfolio entry is selected at random per page load, without a timer. Set `fixedDesktopHero` in [script.js](./script.js) to an image basename such as `'m31'` to pin an eligible photograph, or `null` for random selection. Add `hero: { eligible: false }` to an entry to exclude it. An entry may also specify `hero: { x: 50, y: 50, scale: 1.16, rotation: 3 }`: x and y are object-position percentages, scale is a multiplier, and rotation is in degrees clockwise. Combine `eligible` with those settings if needed. These settings affect only the desktop hero; mobile retains the Eastern Veil image and caption.

The earlier desktop hero CSS is retained above the block marked “Editorial desktop hero” in [style.css](./style.css). To restore it manually, remove the editorial CSS block, the desktop-only `source`, `desktop-feature` element and `desktop-hero-caption` button in [index.html](./index.html), and remove the desktop-feature selection and click-handler code in [script.js](./script.js). Keep the `mobile-hero-picture` rule (`display: contents`) so the original image uses the retained CSS. Alternatively, restore these three files from the previous Git revision.

## Adding a photograph

1. Keep a backup of the original and place a PNG or JPEG in the local `originals/` directory. This directory is ignored by Git and is not published; Git is not a backup for these files.
2. Install Python and Pillow once: `py -m pip install Pillow` (or use your Python executable in place of `py`).
3. Run `py scripts/convert-images.py`. It creates WebP files in `assets/images/thumbnails/` and `assets/images/full/`, and skips files whose outputs are newer than the source. To convert selected files only, pass their filenames in quotes, for example `py scripts/convert-images.py "my image.png"`.
4. Add an object to `portfolioObjects` in [script.js](./script.js), following an existing entry. Give it a stable unique `id`, a `primaryRevision` matching a revision's `id`, shared astronomical fields, and a `revisions` array. Put the photograph and acquisition fields inside the revision. Set `image` to the original filename without its extension, in lowercase with spaces replaced by hyphens (for example, `my-image`). Use a unique basename; PNG and JPEG files with the same basename would collide. Empty acquisition fields are not displayed.
5. Review the result, then commit and push the site changes and generated WebP files. Do not commit the originals.

The converter applies EXIF orientation, preserves embedded ICC profiles when present, resizes thumbnails to fit within 1200 × 1200 pixels with Lanczos resampling and encodes them as WebP quality 90, method 6. Full-size WebP uses lossless encoding, method 6. WebP stores 8-bit channels: 16-bit PNG sources are converted to 8-bit before encoding, so retain the originals for the complete source data. No sharpening or colour adjustments are applied. Delete or rename an output only if you intend to regenerate it; a newer output is otherwise reused.

## Acquisition metadata

Find the object in `portfolioObjects` in [script.js](./script.js), for example by searching for `NGC 281`, and edit the appropriate revision. Each `exposureGroups` entry represents light frames from one session or exposure setting. `frames` is the number of light frames, and `seconds` is the duration of each frame in seconds. Change those numbers to correct an existing session, or add another group for a new session. The viewer sums confirmed groups automatically; calibration frames must not be included.

M33 has revisions `broadband-drizzle` and `ha-enhanced`. Change its `primaryRevision` to either ID to select the gallery, initial viewer image and desktop featured photograph. Its shared broadband exposure group uses the same `datasetId` in both revisions; the additional dualband group has its own ID. Portfolio-wide dataset statistics are planned for a later phase.

## Viewing revisions

Objects with more than one revision show a revision count on their gallery card. Open the object and use the previous and next revision buttons in the information overlay to switch photographs. The overlay displays the selected revision's title and optional `revisionDescription`; acquisition details are available under the expandable heading. Switching does not change `primaryRevision`: reopening an object starts with its configured primary photograph. Existing arrow keys continue to navigate between objects, not revisions. The overlay hides while zoomed; reset the zoom to access the revision controls again.

```js
// Pacman Nebula: the second session below is hypothetical.
exposureGroups: [
  { frames: 42, seconds: 300 },
  { frames: 24, seconds: 300 }
]
```

This would show 5 h 30 min. An `integrationSeconds` value overrides the calculated total, so use it for an independently known total when frame details are uncertain; update or remove that override when adding sessions. Mark an estimated total with `integrationEstimated: true`. Within a group, use `framesEstimated: true` or `secondsEstimated: true` for estimated values. For ranges, the Ring Nebula demonstrates `integrationRange: [600, 900]` in seconds and `framesRange: [30, 45]`. Estimated or incomplete groups do not produce an exact calculated total.

Optional fields include `date`, `nights`, `telescope`, `camera`, `mount`, `filters`, `imagingType`, `bandpass`, `guiding` and `processing`. Unknown fields are hidden. The Mineral Moon uses `capturedFrames`, `exposureSeconds` (0.003 means 3 ms), `stackingPercent` and `stackedFrames` instead of a deep-sky integration total.
