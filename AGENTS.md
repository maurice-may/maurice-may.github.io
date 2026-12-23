# Repository instructions

## Architecture and design

- This is a static GitHub Pages site. Portfolio objects, revisions and acquisition metadata live in `portfolio-data.js`; accounting lives in `portfolio-statistics.js`. `script.js` renders the homepage and immersive viewer. `index.html`, `style.css` and `contact.css` define the existing design. Journal sources and generation are described in `README.md`; generated public pages live in `journal/`.
- Preserve the dark cinematic identity, typography, desktop and mobile layouts and immersive viewer. Do not redesign unrelated sections for content changes.

## Portfolio and acquisition

- Keep one gallery entry per astronomical object; add alternative processing as revisions with stable object and revision IDs. Preserve existing revisions and the configured primary revision unless explicitly instructed otherwise. Do not invent astronomical or acquisition metadata.
- Reuse a dataset ID for the same physical light exposures, consistently across revisions. Create a new ID only for newly acquired exposures. Processing, drizzle and extracted channels are not new acquisitions. Preserve estimated and incomplete values; never invent frame counts. Keep lunar lucky imaging out of deep-sky totals.
- The journal builder reads the current object/revision formatting in `portfolio-data.js`; retain the documented `id`, `primaryRevision` and revision `number` syntax, and validate after changes.

## Images and journal

- Preserve local originals, and follow the WebP converter workflow for thumbnail, display and full-size assets. Verify original copies before removing public sources. Do not unnecessarily recompress existing images. Use a new filename for a replacement published asset to avoid stale caches. Never delete originals without explicit permission.
- Use the Markdown journal generator and private draft workflow in `README.md`. Do not publish drafts accidentally or invent personal journal content. Validate object/revision relationships and regenerate published output when needed.

## Verification and Git

- Validate changed metadata and dataset accounting, inspect affected gallery entries, revisions and featured framing, and check journal relationships when relevant. Report unperformed checks honestly.
- Do not automatically commit or push unless explicitly requested. Do not force-push or rewrite Git history. Do not stage ignored originals or private drafts.
