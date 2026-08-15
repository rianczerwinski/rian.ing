# vibes

`rian.ing/vibes` is an image-archive instrument. It analyzes the native chromatic and structural qualities of arbitrary images, learns perceptual concepts through blind comparison, and recruits unrelated images into a slowly changing large-scale visual field.

The canonical module carve is [`system-modules.json`](system-modules.json). Its six capability modules are corpus, observation, perception, field, performance, and publication.

The [`prior-art map`](PRIOR_ART.md) traces the system through photomosaics, spatial color descriptors, structural vision, preference learning, large-corpus indexing, and generative-art precedents, then identifies the composition that remains distinctive.

The [`deduplication prior-art map`](DEDUP_PRIOR_ART.md) treats corpus identity as a relation system rather than a similarity threshold: exact copies, alternate renditions, derived versions, burst siblings, semantic neighbors, and multi-parent composites receive different evidence and different consequences.

## Corpus location

Heavy private data lives outside Git in the sibling data root [`/Users/rian/AXISVI-data/`](/Users/rian/AXISVI-data/README.md). New images enter through the flat working corpus `/Users/rian/AXISVI-data/media/vibes/intake/` and remain there while they are analyzed and reviewed. The compiler will turn that intake into durable source identity, deterministic observations, learned perceptual coordinates, display derivatives, retrieval indexes, and an explicitly approved publishable subset under `AXISVI-data/media/vibes/`. Those lifecycle roles describe the intended data architecture; directories for them should be created only when their producing capability exists and can populate them.

The implementation boundary is deliberate: indexer code, schemas, and review interfaces live in this `rian.ing/vibes` module; computed indexes and review state live in `AXISVI-data` beside the private corpus; only approved display derivatives and a compact publication manifest cross into the served site.

## Experimental posture

Ambiguous representations and policies should be built in parallel behind common contracts, then compared on the same corpus, target state, random seed, and blind human judgments. A corpus pass can retain several versioned chromatic layouts, structural descriptors, perceptual hashes, copy embeddings, and policy scores without prematurely declaring one canonical. Independent ablations should precede selected combinations so the experiment does not become a confounded Cartesian product.

The truth-bearing surfaces remain singular: immutable source identity, source and metadata provenance, extractor configuration, user judgments, trial assignments, and relation decisions. Parallel candidates may disagree about an image pair; they may not silently rewrite what the source was, which evidence was observed, or what the user rated.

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

The browser slice is intentionally storage-neutral. A five-digit public corpus will use a precomputed index and hosted display derivatives behind the same analysis and matching contracts; only approved derivatives and their compact manifest cross the private-to-public boundary.
