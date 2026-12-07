# Astrophotography portfolio

The site is static and works on GitHub Pages. The gallery data is in [portfolio-data.js](./portfolio-data.js).

## Quick start

For a routine change: keep a private backup of originals and notes; edit the relevant object or article source; regenerate images or journal pages only when needed; run the [maintenance checks](#validate-and-preview); preview the affected content; then follow the [deployment checklist](#deployment-checklist). [AGENTS.md](./AGENTS.md) supplies persistent instructions for Codex, and [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) records development history.

The commands below use the Windows Python launcher `py`. If it is not installed, substitute the full path to your Python executable in each command. For example, when a workspace virtual environment already exists, PowerShell can use `& .\.venv\Scripts\python.exe scripts/build-journal.py` and `& .\.venv\Scripts\python.exe -m http.server 8000 --bind 127.0.0.1`. Install the documented packages into the same environment you use for those commands.

| Task | Start here |
| --- | --- |
| New object or revision | [Portfolio workflows](#portfolio-workflows) and [Adding a photograph](#adding-a-photograph) |
| Correct acquisition data or totals | [Acquisition datasets](#portfolio-statistics-and-acquisition-datasets) |
| Change hero framing | [Featured photograph](#featured-photograph) |
| Draft or publish a journal entry | [Field Notes](#field-notes-writing-and-publishing) |
| Share a photograph | [Direct links](#linking-notes-and-photographs) |

## Featured photograph

One eligible object is selected randomly per page load, using its primary revision on both desktop and mobile. The selection stays fixed on resize. The hero uses the existing thumbnail WebP; the viewer uses the full-size image. Add settings inside the relevant revision in [portfolio-data.js](./portfolio-data.js), for example:

```js
hero: {
  eligible: true,
  desktop: { x: 50, y: 50, scale: 1.16, rotation: 3 },
  mobile: { x: 35, y: 50, scale: 1, rotation: 0 }
}
```

Positions are percentages, scale is a multiplier (minimum 1), and rotation is clockwise degrees. Defaults are centred, scale 1, rotation 0. NGC 6992 uses the mobile 35% position above. Use `hero: { eligible: false }` to exclude a revision; `eligible: false` inside either `desktop` or `mobile` also excludes it from both, so the same selection remains valid on resize. Leave at least one primary revision eligible. Rotation or extra scale may require visual adjustment to avoid cropping or exposed corners; check both layouts after changing settings.

## Adding a photograph

1. Keep a backup of the original and place a PNG or JPEG in the local `originals/` directory. This directory is ignored by Git and is not published; Git is not a backup for these files.
2. Install Python and Pillow once: `py -m pip install Pillow` (or use your Python executable in place of `py`).
3. Run `py scripts/convert-images.py`. It creates WebP files in `assets/images/thumbnails/` and `assets/images/full/`, and skips files whose outputs are newer than the source. To convert selected files only, pass their filenames in quotes, for example `py scripts/convert-images.py "my image.png"`.
4. Add an object to `portfolioObjects` in [portfolio-data.js](./portfolio-data.js), following an existing entry. Give it a stable unique `id`, a `primaryRevision` matching a revision's `id`, shared astronomical fields, and a `revisions` array. Put the photograph and acquisition fields inside the revision. Set `image` to the original filename without its extension, in lowercase with spaces replaced by hyphens (for example, `my-image`). Use a unique basename; PNG and JPEG files with the same basename would collide. Empty acquisition fields are not displayed.
5. Review the result, then commit and push the site changes and generated WebP files. Do not commit the originals.

The converter applies EXIF orientation, preserves embedded ICC profiles when present, resizes thumbnails to fit within 1200 × 1200 pixels with Lanczos resampling and encodes them as WebP quality 90, method 6. Full-size WebP uses lossless encoding, method 6. WebP stores 8-bit channels: 16-bit PNG sources are converted to 8-bit before encoding, so retain the originals for the complete source data. No sharpening or colour adjustments are applied. Delete or rename an output only if you intend to regenerate it; a newer output is otherwise reused.

## Acquisition metadata

Find the object in `portfolioObjects` in [portfolio-data.js](./portfolio-data.js), for example by searching for `NGC 281`, and edit the appropriate revision. Each `exposureGroups` entry represents light frames from one session or exposure setting. `frames` is the number of light frames, and `seconds` is the duration of each frame in seconds. Change those numbers to correct an existing session, or add another group for a new session. The viewer sums confirmed groups automatically; calibration frames must not be included.

M33 has revisions `broadband-drizzle` and `ha-enhanced`. Change its `primaryRevision` to either ID to select the gallery, initial viewer image and featured photograph. Its shared broadband exposure group uses the same `datasetId` in both revisions; the additional dualband group has its own ID. Portfolio statistics are calculated automatically as described below.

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

## Portfolio statistics and acquisition datasets

The About-adjacent summary is calculated from `portfolioObjects` in [portfolio-data.js](./portfolio-data.js) by [portfolio-statistics.js](./portfolio-statistics.js). Objects and revisions are counted independently of the primary revision. The integration subtotal counts each uniquely identified deep-sky light dataset once, not once per processing version. The frame subtotal includes only explicitly documented, non-estimated lightframe counts; it does not calculate frame counts from estimated durations. Lunar and planetary lucky-imaging frames are excluded because they are a different acquisition technique. Calibration frames are excluded: mark a group with `frameType: 'dark'`, `'flat'`, `'bias'`, `'calibration'`, or `isCalibration: true`; do not include calibration frames in light groups.

Each exposure group should have a stable, globally unique `datasetId`. M33's `broadband-drizzle` and `ha-enhanced` revisions both refer to `m33-broadband`, so its 60 × 180 s is counted once. The latter also refers to `m33-dualband`, its separate 6 × 300 s capture. Reuse an ID only for the same physical exposures, with consistent frame count, duration and estimated flags. Reprocessing, Drizzle and extracting multiple channels do not create new acquisition datasets. To record a genuinely new session, add an exposure group with a new ID and its known `frames`, `seconds` and filter or imaging type; include the existing IDs in any revision that reuses them. Preserve old IDs when changing the primary revision or renaming an image.

Explicit revision `integrationSeconds` overrides the calculation from its one group and is not added to it. An override covering multiple groups on a single-revision object is counted once as an aggregate; its group integrations are not added again. When a multi-revision override cannot be reliably assigned to shared datasets, that integration is excluded and marked incomplete. For an integration-only record, put `datasetId` on the revision itself (as with `ngc281-lights-01`). If a single-revision group lacks an ID, a local `unidentified:object:revision:group` accounting key is used; assign a stable ID before adding another revision, because unidentified groups on multi-revision objects are excluded rather than guessed. Conflicting metadata for the same ID causes that dataset to be excluded from subtotals and is reported in the summary.

Known `integrationEstimated` overrides are included as estimates. The `~` value on the site is rounded to the nearest 15 minutes; it is not an exact measurement. Unknown or ranged values and estimated frame counts are omitted rather than invented, so “documented” means the subtotal may be incomplete as well as approximate. Broadband and dualband subtotals use the group's filter/imaging type when recorded, or the revision's imaging type for a single-type capture; ambiguous and unknown types are not assigned to either filter subtotal. H-alpha and OIII extracted from the same dualband exposures count only once as dualband. Categories follow the existing gallery categories. Published Field Notes are counted from the published-only index and are hidden if it is empty or unavailable.

## Field Notes: writing and publishing

Field Notes is a static journal at `journal/`. You write Markdown in a local `_journal-drafts/` folder; [build-journal.py](./scripts/build-journal.py) generates `journal/index.html`, `journal/index.json` and one `journal/slug/index.html` per published article. The generated HTML works directly on GitHub Pages; Python is needed only on your computer to create or update it. GitHub does **not** run this generator automatically.

### First-time setup

1. Install Python. Open a terminal in the repository and run `py -m pip install -r scripts/journal-requirements.txt` (use your Python executable instead of `py` if needed).
2. Create a folder named `_journal-drafts` in the repository. Copy [field-note-template.md](./scripts/field-note-template.md) into that folder and rename the copy, for example `2026-12-07-my-note.md`.
3. Keep a separate private backup of this folder: it is ignored by Git and will not be backed up by your repository.

### Write a note

Edit the copied file in a text editor. Everything between the two `---` lines is metadata; everything afterwards is the article. Here is a complete example template, not a published article:

```markdown
---
id: my-note
title: "My field note"
slug: my-note
date: 2026-12-07
updated: null
language: en
category: Personal Notes
excerpt: "A short introduction to this note."
cover: ""
coverAlt: ""
coverPosition: "50% 50%"
tags: []
relatedObjects: []
relatedRevisions: []
published: false
---

Write a paragraph here.

## A heading

- First point
- Second point

> A quotation or observation.

![Describe the photograph](assets/images/thumbnails/m33-h-alpha-enhanced.webp "An optional caption")

[An external link](https://example.com)
```

Use a unique, permanent lowercase `id` and `slug` containing letters, digits and hyphens. The slug becomes the address `journal/my-note/`; changing it changes the address. Use `language: de` for German or `en` for English. Dates use `YYYY-MM-DD`; set `updated` to a date when appropriate. Any category can be used, for example Imaging Projects, Processing, Equipment, Observations, Experiments, Astronomy or Personal Notes. Tags are optional, for example `tags: [M33, H-alpha]`. Use the relationship fields explained below to connect an article with photographs.

For Markdown, use `##` and `###` for headings, blank lines between paragraphs, `-` for unordered lists, `1.` for numbered lists, `>` for quotations, and `[link text](https://example.com)` for links. Put an image on its own line as in the example: the text in brackets is descriptive alternative text, and the quoted title becomes an optional caption. Images are loaded lazily. Use paths beginning `assets/` for images in the repository; the builder adjusts these paths for article URLs. Use the existing thumbnail WebP for normal article images, rather than downloading a full-resolution photograph. To add a new article image, keep its original in `originals/`, run the existing converter described above, and use its thumbnail path. Do not copy private photographs into the public assets folder.

For a cover, set `cover` to an optimized image path such as `assets/images/thumbnails/m31.webp` and give `coverAlt` a useful description. Leave both blank for a text-only note. `coverPosition` controls the crop as horizontal and vertical percentages, for example `"35% 50%"`.

### Draft privacy and publication

- Leave `published: false` while writing. The generator ignores such notes; they do not appear in the overview, public index or generated article pages.
- `_journal-drafts/` is Git-ignored and excluded from the standard GitHub Pages Jekyll build by [_config.yml](./_config.yml). Never force-add it, upload it in a deployment artifact, or copy it to a public repository. A generic local web server serving the entire repository can expose this folder: do not make that server public. A `published: false` flag alone is **not** privacy if the source is uploaded elsewhere. Previously committed or deployed material may remain in Git history or caches even after removal.
- To publish, change the note to `published: true` and run `py scripts/build-journal.py`. Review the generated files and the output with a local preview. Commit and push the generated `journal/` files, the site assets and any changed site code when you choose to deploy. Only then is the note public. Do not commit `_journal-drafts/`.
- To update an article, edit its local source, optionally set `updated`, run the generator again, review and deploy the changed generated files. To unpublish, set `published: false` and regenerate; the generator removes its previously generated page and index entry. Deploy the deletions too. This cannot erase public history or caches.
- The generator reads all `.md` files directly inside `_journal-drafts/`; it rejects duplicate published IDs or slugs. Do not hand-edit generated pages. If the build reports an error, fix the indicated source and rerun it before deploying.

### Linking notes and photographs

Add relationships to an article's front matter using stable IDs from [portfolio-data.js](./portfolio-data.js). Search for `id:'m33'` to find the object and its revision IDs. For example:

```yaml
relatedObjects: [m33]
relatedRevisions:
  - "m33:broadband-drizzle"
  - "m33:ha-enhanced"
```

An object relationship appears in the viewer for every revision. A revision relationship appears only for that revision. If both match, the note appears once. The article displays a link for each relationship; an object link opens the current primary revision, while a revision link always opens that particular revision. Leave either list empty (`[]`) if not needed.

Run `py scripts/build-journal.py` to validate and generate before publishing. The builder checks published article IDs and slugs for uniqueness, validates object and revision IDs against the portfolio source, rejects duplicate relationships and wrong-object revisions, and generates article URLs from validated slugs. It leaves the existing output unchanged when validation fails. Correct the reported article and run the command again; review and deploy the regenerated `journal/` files. Keep the existing `id:'…'`, `primaryRevision:'…'`, and revision `id:'…', number:…` formatting in the portfolio so the validator can read it. Drafts are not included in the public index or relationship links.

To share a direct object link, append `?object=m33` to the deployed homepage address; this opens whichever M33 revision is primary at the time. For a specific photograph, append `?object=m33&revision=broadband-drizzle` or `?object=m33&revision=ha-enhanced`. For example, on a local server the first is `http://127.0.0.1:8000/?object=m33&revision=broadband-drizzle`. The repository remote alone does not establish the public Pages address; copy the actual deployed URL from GitHub repository **Settings → Pages**, then append the query. Invalid IDs leave the viewer closed. Closing a direct-link viewer removes these parameters without adding a history entry; Back from a note returns to the preceding page. When navigating photographs from an already-open direct link, the address updates to the current revision.

## Portfolio workflows

The examples in this section are **templates**, not published objects or claimed observations. Fill in only known facts. Keep the existing object and revision formatting, including single-quoted IDs and the `number` field: the journal relationship validator reads that format.

### A. Add an astronomical object

1. Put a backed-up PNG or JPEG in ignored `originals/`. Install Pillow once with `py -m pip install Pillow`; run `py scripts/convert-images.py "my-image.png"`. The converter writes the thumbnail and full-size WebP files; see [Adding a photograph](#adding-a-photograph) for naming and preservation details. Use a new basename for a replacement published image to avoid stale caches.
2. In [portfolio-data.js](./portfolio-data.js), add **one** object to `portfolioObjects`. Give it a unique ID, shared astronomical fields, a first revision and a `primaryRevision` matching that revision's ID. Use an existing category name to keep the current filters consistent. `image` is the generated basename without `.webp`.
3. Add only known acquisition fields. Give each physical exposure group a unique dataset ID. The following structure is illustrative; replace the placeholder values and remove unknown fields rather than guessing:

```js
{id:'my-object', primaryRevision:'01', title:'Object name', designation:'Catalogue ID',
 category:'Galaxies', type:'', constellation:'', distance:'', description:'', revisions:[
  {id:'01', number:1, image:'my-image', imagingType:'Broadband', filters:broadband,
   exposureGroups:[{datasetId:'my-object-session-01', frames:10, seconds:180}],
   thumbnail:{x:0, y:0, scale:1},
   hero:{desktop:{x:50, y:50, scale:1, rotation:0}, mobile:{x:50, y:50, scale:1, rotation:0}}}
]},
```

4. Run [validation](#validate-and-preview), open the local gallery, check the image, category and viewer, then check the [deployment checklist](#deployment-checklist). Thumbnail `x` and `y` are translation percentages; hero `x` and `y` are object-position percentages. Both are optional. Hero details are in [Featured photograph](#featured-photograph).

### B–D. Add a revision, reprocess, or add exposure data

Find `id:'m33'` in [portfolio-data.js](./portfolio-data.js). It already has `broadband-drizzle` and `ha-enhanced`; do not create another object for M33. Convert the new original under a **new image basename**. Add a revision inside that object's `revisions` array with a stable new ID and number. Keep `primaryRevision:'ha-enhanced'` unless you deliberately want to change the gallery, viewer default and featured photograph.

For a **processing-only** revision—such as different Drizzle, colour, noise reduction, stretching or channel integration—reuse the same physical groups, including the same IDs and values. This hypothetical snippet reuses M33's data and does **not** create new acquisitions:

```js
{id:'new-processing', number:3, image:'new-image-basename', version:'Processing description',
 exposureGroups:[
  {datasetId:'m33-broadband', filter:'Broadband · Daystar UV/IR Cut', frames:60, seconds:180},
  {datasetId:'m33-dualband', filter:'Dualband (H-alpha + OIII) · Optolong L-eXtreme', frames:6, seconds:300}
 ], filters:'Daystar UV/IR Cut; Optolong L-eXtreme', imagingType:'Broadband + Dualband'}
```

For **newly acquired exposures**, retain the old group references and add a new group with a globally unique ID and the actual known values, for example `{datasetId:'m33-new-session', filter:'Broadband', frames:10, seconds:180}`. The viewer's revision integration describes the data used in that revision; a dataset describes one physical capture; portfolio integration counts that dataset once across all revisions. If a revision has `integrationSeconds`, update or remove the override when changing its groups. Do not copy the hypothetical group into real data without actual measurements.

After saving, run validation and inspect both M33 revisions in the viewer, the primary thumbnail and the statistics. A processing-only revision must not increase time or lightframes; a new physical session should increase them once. For a new object with a single revision, use the same revision structure shown in workflow A.

### E. Correct historical metadata

Find the affected object and dataset ID in [portfolio-data.js](./portfolio-data.js). Update **every reference to the same dataset** consistently. Use `integrationSeconds` only for an independently known total and `integrationEstimated:true` when approximate. For estimated group values use, for example, `{datasetId:'example-session', frames:20, framesEstimated:true, seconds:180, secondsEstimated:true}`. Omit an unknown `frames` value; do not calculate it from an approximate total. Ranges can use `integrationRange:[600,900]` on a revision and `framesRange:[30,45]` on a group, as M57 does. Record the actual group `filter` or revision `filters` / `imagingType` when known.

Keep an existing ID when correcting the same physical dataset, updating all its references. Use a new ID only for a different physical capture; do not guess whether historical datasets overlap. Changing estimated or incomplete fields changes how the viewer and documented statistics qualify or omit values. Conflicts cause the affected dataset to be excluded; run validation and review the subtotals after correction.

### F. Adjust the featured object

Edit `hero` inside the relevant **primary revision** using the [desktop and mobile example](#featured-photograph). Tune `x`, `y`, `scale` and `rotation` separately and preview both breakpoints; set `eligible:false` to exclude a photograph. NGC 6992's existing mobile `x:35, y:50` preserves its current composition: do not copy this object-specific framing to unrelated images by default.

### G. Write or preview a Field Note

Follow the [Field Notes instructions](#field-notes-writing-and-publishing) for the private draft folder, complete front-matter template, Markdown, cover and inline images, captions, categories, tags and M33 object/revision links. To preview a completed draft locally, temporarily set `published:true`, run `py scripts/build-journal.py`, and open its `journal/<slug>/` page via the local server. **Do not stage or deploy that preview**. If it is not ready to publish, change it back to `published:false` and run the generator again to remove its generated page and index entry. Review `git status` for generated files before staging. Once ready, set it to `true`, regenerate, validate, and deploy the reviewed public output; back up the ignored source privately.

### H. Share a photograph

Use the [direct-link examples](#linking-notes-and-photographs) with the actual IDs `m33`, `broadband-drizzle` and `ha-enhanced`; obtain the public base URL from GitHub Pages settings rather than guessing it.

## Validate and preview

From the repository folder in a terminal, start a local-only server:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/validate.html` in a browser. It checks unique object/revision IDs, primary references, thumbnail and full-size paths, dataset IDs and accounting conflicts, a shared-dataset accounting fixture, public journal relationships and indexed article URLs. It reports errors and warnings without changing files. Stop the server with Ctrl+C. The server exposes files in the local repository, including ignored drafts, to anyone who can access it: keep it bound to `127.0.0.1` and do not forward or publish it.

When journal sources change, install the requirements and run `py scripts/build-journal.py` as described above; this separately validates published source metadata and relationships and generates output. The browser check only examines the **public index and indexed pages**: it cannot enumerate unindexed pages, prove that a private file was never committed, validate every possible metadata meaning or replace a visual review. Compare `journal/` with the published index, inspect relevant data and check Git before deployment. `git status --short`, `git diff --check` and `git diff --cached --name-only` are useful read-only checks; `git ls-files originals _journal-drafts` should print nothing. Do not paste private draft text into issue reports or commits.

## Deployment checklist

1. Review local changes with `git status --short` and `git diff`.
2. Run the browser validator and resolve errors; regenerate the journal when its sources changed, then validate again.
3. Preview the homepage and affected gallery objects, revisions, metadata, statistics, hero and journal links on desktop and mobile. Do not expose the local server publicly.
4. Confirm originals and private drafts are not tracked or staged: `git ls-files originals _journal-drafts` and, after staging, `git diff --cached --name-only` must not list private files. Review generated article pages as well.
5. When you choose to publish, stage the intended files, review `git diff --cached`, commit and push. Wait for the GitHub Pages deployment reported in the repository and check the deployed site.
6. If an old asset appears, use a hard reload. In Chrome, open DevTools with F12, select **Network**, check **Disable cache** while DevTools remains open, then reload. Prefer a new image filename for replacement assets so visitors do not keep an old cached version.

## Copy-ready Codex requests

Give Codex the actual measurements and image filename; it can follow [AGENTS.md](./AGENTS.md) and this guide. Replace bracketed details:

- “Add `[object and original filename]` to the portfolio with `[known metadata]`. Keep unknown values blank and validate the gallery.”
- “Add a processing revision to `m33` using `[filename]` and the existing `[dataset IDs]`; keep the current primary revision.”
- “Add the new `[dataset ID, filter, frame count and exposure]` acquisition to `[object/revision]`; check that statistics count it once.”
- “Correct `[object, dataset and verified metadata]`, preserving uncertainty where details are unknown; check all revisions and totals.”
- “Make `[revision ID]` the primary revision for `[object ID]` and check the gallery and featured object.”
- “Adjust the mobile hero framing for `[object/revision]` to `[desired composition]`; preserve desktop framing.”
- “Publish my completed local Field Note `[filename]`; validate and regenerate the journal, but do not commit or push.”
- “Link my local Field Note `[filename]` to `[object ID]` and revisions `[object:revision IDs]`; validate and regenerate if it is published.”
