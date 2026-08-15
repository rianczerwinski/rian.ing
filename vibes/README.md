# vibes

`rian.ing/vibes` is an image-archive instrument. It analyzes the native chromatic and structural qualities of arbitrary images, learns perceptual concepts through blind comparison, and recruits unrelated images into a slowly changing large-scale visual field.

The canonical module carve is [`system-modules.json`](system-modules.json). Its six capability modules are corpus, observation, perception, field, performance, and publication.

## Present slice

- Import arbitrary image files or a folder locally; source files remain in the browser.
- Compute a whole-image summary and spatial 3×3 nonant fingerprint in Oklab without recoloring the image.
- Generate an independent, slowly shifting rainbow target field.
- Populate variable-width mosaic columns using tapered aspect and effective-resolution eligibility.
- Run a blind comparator between whole-image and nonant spatial matching, with ratings retained locally and exportable as JSON.

## Module files

- [`analysis.js`](analysis.js) — local corpus ingestion and deterministic image observations.
- [`color.js`](color.js) — color conversion and perceptual distance primitives.
- [`target-field.js`](target-field.js) — independent target-field generation and sampling.
- [`matching.js`](matching.js) — candidate eligibility, scoring, and selection.
- [`mosaic.js`](mosaic.js) — variable-width layout and temporally persistent assignment.
- [`comparator.js`](comparator.js) — blind A/B trials and rating capture.
- [`app.js`](app.js) — experience-level orchestration.

The browser slice is intentionally storage-neutral. A five-digit public corpus will use a precomputed index and hosted display derivatives behind the same analysis and matching contracts; its storage and privacy boundary remains an explicit decision.
