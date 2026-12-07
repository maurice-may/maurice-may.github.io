# Portfolio expansion implementation plan

## Phase 0 — architecture review (completed)

- The site is static: `index.html`, `style.css`, `contact.css` and `script.js`, with no framework or server. GitHub Pages serves the files directly.
- `script.js` currently holds 15 flat photograph records; M33 occurs twice, so there are 14 distinct objects. Gallery filtering, viewer navigation and the desktop feature currently operate on those flat records.
- The viewer already implements pointer-based pinch and pan, cursor-centred wheel zoom, keyboard object navigation and dynamically rendered acquisition fields. Preserve these mechanisms.
- The desktop feature chooses once per load and uses a thumbnail; mobile currently loads the full Eastern Veil image with a fixed caption. The desktop breakpoint is 701px; mobile Eastern Veil uses `object-position: 35% center`.
- Acquisition calculations avoid producing exact totals for estimated or incomplete exposure groups. Some objects have estimated independent totals; lunar lucky imaging has separate fields.
- `scripts/convert-images.py` produces 1200px maximum WebP thumbnails and lossless full-size WebP files from ignored originals. Existing images must remain unchanged.
- `README.md` documents the current flat data, hero and conversion workflow; it needs replacement or revision as the model changes.
- The tracked assets include an older NGC 281 photograph that is not referenced by the published data; it remains untouched. `originals/` and local image tools are ignored. No build or test configuration is tracked. Responsive layout and existing hero positioning are implemented in `style.css`, with a 700px mobile breakpoint.

## Phase 1 — completed

- `portfolioObjects` holds 14 stable object IDs and 15 nested revisions with per-object primary revision IDs. M33 retains both images, uses `ha-enhanced` as primary, and identifies its shared broadband and additional dualband datasets. Its enhanced-specific description remains revision metadata.
- Existing presentation code consumes a primary-revision projection so gallery filtering, desktop feature selection and viewer object navigation continue to operate on unique objects. No revision selector has been introduced.
- Verified in a browser: 14 cards, four Galaxies, M33 primary image and 3 h 30 min integration, next-object navigation, a single-revision object, keyboard navigation and the unchanged mobile Eastern Veil image at 390px. All 15 image references exist in both asset sizes; object IDs are unique. No image assets were changed.
- Pinch, wheel zoom and pan code was not modified during Phase 1. The mobile random feature remains Phase 3.

## Phase 2 — completed

- Multiple-revision cards show a technical count; the existing overlay contains revision controls, title and optional description. Each selection projects fresh revision data, resets the view, and invalidates older pending image loads. Opening or navigating to an object selects its primary revision. The selector hides for single-revision objects and with the existing zoom-hidden overlay.
- Browser interaction checks: 14 cards with one M33, four Galaxies after filtering, both M33 images and acquisition fields (3 h / 60 × 180 s and 3 h 30 min / 60 × 180 s plus 6 × 300 s), repeated switching, close/reopen primary, object and keyboard navigation, single-revision hiding, wheel zoom at an off-centre cursor, mouse dragging and reset. A simulated out-of-order image-load callback did not replace the newer image.
- Browser clicks at 375, 390 and 430px switched both ways; controls measured 44 × 44px and no horizontal document overflow was detected. These were browser interactions, not physical touch tests. Pinch-to-zoom and its pointer handlers were preserved by inspection but were not physically tested.

## Sequential phases and verification

1. **Objects and revisions — completed:** migrate `script.js` data to stable object and revision IDs, explicit primary revisions and M33 dataset IDs. Preserve metadata and positioning.
2. **Revision navigation — completed:** gallery and lightbox changes in `script.js` and `style.css`, keeping object navigation distinct. Physical touch verification remains an external testing limitation.
3. **Unified feature:** select one object per visit and use its primary revision on both breakpoints; configure independent responsive framing and defer image loading. Verify viewport changes, captions, selection and Eastern Veil framing.
4. **Field Notes:** add a lightweight static Markdown generation workflow, an unpublished template, generated overview and article pages. Ensure unpublished source is excluded from deployment, not merely the index. Verify direct URLs, drafts, empty state and Markdown features on GitHub Pages.
5. **Cross-links:** use stable object and revision IDs for published note references and viewer deep links. Verify links in both directions and after changing a primary revision.
6. **Statistics:** derive counts and unique confirmed acquisition datasets, separating lunar and incomplete/estimated values. Verify M33's shared broadband is counted once and dualband channels are not duplicated.
7. **Documentation:** update `README.md` with beginner-friendly examples, generation, publication, asset preservation and all requested maintenance tasks.
8. **Final verification:** exercise all requested viewer, gallery, hero, journal and statistics scenarios and the eight specified viewport sizes. Record results and any limitations here.

Each phase depends on the preceding phase and must be verified before continuing. Do not commit or push.
