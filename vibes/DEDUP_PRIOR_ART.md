# Vibes image-identity and deduplication prior-art map

This is a bounded technical and experiential prior-art review for deduplicating the Vibes corpus in the age of learned image representations. It is not a patentability, trademark, or freedom-to-operate opinion. Its purpose is to determine what should be inherited, what “the same photo” can mean, and which competing mechanisms should be retained for blind comparison rather than settled prematurely.

## Finding in one sentence

Learned embeddings make transformed-copy retrieval dramatically more tractable, but they do not turn “same photo” into one clean metric: the mature design is a relation-aware media family graph that combines exact identity, copy-specific representations, geometric and metadata evidence, explicit provenance, calibrated review, and different actions for copies, versions, bursts, semantic neighbors, and composites.

## The category error hidden inside “duplicate”

Personal photo systems commonly collapse several different questions into a single similarity slider. They are not interchangeable.

| Relation | Meaning | Typical evidence | Correct default consequence |
|---|---|---|---|
| Exact file copy | The bytes are identical despite filename or location differences. | Cryptographic content hash and byte length. | Unify storage identity after preserving every reference and metadata contribution. |
| Pixel-equivalent rendition | The visible capture is effectively the same after re-encoding, metadata changes, resizing, or format conversion. | Decoded-pixel comparison, perceptual hash, copy embedding, dimensions, and alignment. | Stack as renditions; nominate a display rendition without erasing the others automatically. |
| Derived version | One asset was cropped, graded, filtered, retouched, captioned, upscaled, inpainted, or otherwise made from another. | Copy-specific embedding, local correspondence, transformation estimation, metadata, and provenance assertions. | Preserve both and record a directed `derived-from` relation. |
| Capture sibling | Distinct exposures depict the same moment or burst with small changes in pose, focus, expression, or viewpoint. | Capture time, burst identifiers, camera metadata, visual correspondence, and face/scene continuity. | Stack as a capture set; rank or compare favorites, but do not call the siblings redundant. |
| Semantic neighbor | Different captures share a subject, scene, composition, or visual idea. | General-purpose visual-language or self-supervised semantic embeddings. | Use for retrieval and diversity control, never as deduplication truth. |
| Composite or generative descendant | An asset has several source images, a source plus generated pixels, or a generated replica without a single pixel-level parent. | C2PA ingredients, edit history, local content donation, model-specific replica detection, and user assertion. | Preserve a multi-parent provenance graph; do not force the asset into one duplicate family. |

The practical object is therefore not a `duplicate: boolean`. It is a media-family graph whose nodes are immutable assets and whose typed, evidence-bearing edges express identity, rendition, derivation, capture kinship, semantic resemblance, or component contribution.

This distinction already appears piecemeal in production systems. [PhotoPrism](https://docs.photoprism.app/user-guide/library/duplicates/) uses SHA-1 plus file size for exact duplicates while stacking RAW/JPEG pairs, originals and edited versions, originals and compressed versions, and related media rather than treating every relation as deletion. [Google Photos photo stacks](https://support.google.com/photos/answer/14169846) define similar photos as nearly identical shots of the same subject taken close together, keep them all, and allow a user-selected top pick. [Apple Photos](https://support.apple.com/en-gb/102260) waits for library analysis, presents detected groups, and makes merge an explicit user action with recoverable deletion. These interfaces converge on grouping and choosing, not on an opaque automatic purge.

## What embeddings changed

Classical perceptual hashes compress an image into a short signature designed to remain close after ordinary transformations. They are fast and indexable, but their invariances are hand-designed and their discrimination degrades as edits become more diverse. General-purpose neural embeddings learn much richer invariances, but an embedding trained for semantic recognition may consider two different photographs of the same thing more similar than a heavily transformed copy of one photograph.

The decisive development is therefore not “use CLIP for duplicates.” It is representation learning trained specifically for copy detection.

[A Self-Supervised Descriptor for Image Copy Detection (SSCD)](https://openaccess.thecvf.com/content/CVPR2022/html/Pizzi_A_Self-Supervised_Descriptor_for_Image_Copy_Detection_CVPR_2022_paper.html) learns compact, normalized descriptors under copy-like transformations and directly optimizes the difference between copy evidence and generic semantic resemblance. Its open [reference implementation](https://github.com/facebookresearch/sscd-copy-detection) supports efficient nearest-neighbor retrieval, while Meta’s [DISC21 benchmark](https://ai.meta.com/datasets/disc21-dataset/) supplies one million reference images and transformed queries including crops, overlays, collages, re-encoding, and more complex edits. Later work such as [Relational Self-supervised Distillation with Compact Descriptors](https://arxiv.org/abs/2405.17928) continues to improve compact copy-specific representations.

This changes tractability in three concrete ways:

- A five-digit corpus no longer needs all-pairs image comparison. An approximate or exact vector index can retrieve a small candidate neighborhood for each image.
- Robustness to combinations of crop, resize, compression, color change, overlay, and mild editing can be learned from synthetic transformations rather than separately engineered rule by rule.
- The corpus itself can supply hard negatives and human judgments for calibration, allowing a model to learn that two very similar burst frames are distinct captures while a radically graded crop is a derivation of one source.

The embedding still solves candidate generation more cleanly than it solves identity. A nearest-neighbor index answers “which assets deserve comparison?” A calibrated verifier, explicit provenance, and sometimes a person must answer “what relation holds, and what may the system do about it?”

## The strongest neighboring mechanisms

### Exact identity and compact perceptual hashes

A cryptographic digest remains the authoritative first stage for byte identity. It is cheaper, more precise, and more explainable than any model. It should be computed before learned similarity and never replaced by it.

Meta’s open [PDQ perceptual hashing](https://github.com/facebook/ThreatExchange) produces compact binary image signatures intended for robust matching under ordinary transformations. Newer systems such as [DINOHash](https://openreview.net/forum?id=HrGa8Mq2NE) derive a compact perceptual hash from DINOv2 features and adversarial training. These are attractive parallel candidates because they are cheap enough to store and search for every asset, but neither should define deletion policy without corpus-specific false-positive testing.

### Copy-specific global descriptors

SSCD is the clearest current baseline for retrieving transformed copies. Its published example thresholds are properties of a particular model and benchmark, not universal duplicate boundaries. Thresholds must be calibrated against Vibes examples because a personal archive contains unusually hard negatives: bursts, repeated compositions, screenshots, serial artworks, and many photographs of the same people and spaces.

The [Practical Image Copy Detection benchmark](https://ojs.aaai.org/index.php/AAAI/article/view/25366) is particularly relevant because it emphasizes “inherently similar” non-copy images as hard negatives. Large-scale evaluations also show why specificity matters: in a corpus with tens of thousands of assets, a small per-pair false-positive rate can generate an exhausting review queue.

### Local correspondence and geometric verification

A global descriptor can propose a relation while local feature matching tests whether actual image regions correspond under a plausible transform. This is load-bearing for crops, borders, overlays, screenshots, collages, and partial reuse. The older near-duplicate and [image phylogeny](https://www.ic.unicamp.br/~rocha/pub/papers/2012-tifs-phylogeny.pdf) literature uses local correspondences not merely to group variants, but to infer ancestral direction and transformation history.

Local verification should not run over the entire corpus. It belongs after candidate retrieval, where its extra cost buys evidence that can distinguish “same subject” from “same source pixels.” Aligned pixel measures can then add a high-precision check for simple re-encodes and resizes.

### Metadata and explicit provenance

Capture timestamps, burst identifiers, camera/lens identity, dimensions, filenames, sidecars, filesystem paths, and GPS are not truth by themselves, but they change the interpretation of visual similarity. Two near-identical images milliseconds apart from the same camera are probably burst siblings; the same pixels with different paths and no edit history are probably copies; a lower-resolution export created hours later is probably a rendition.

The current [C2PA 2.4 specification](https://spec.c2pa.org/specifications/specifications/2.4/specs/C2PA_Specification.html) provides a standard vocabulary for provenance ingredients. Its [implementation guidance](https://spec.c2pa.org/specifications/specifications/2.4/guidance/Guidance.html) distinguishes an opened and edited parent, a component incorporated into a composition, and an input such as a prompt or seed supplied to a generative model. [Google Photos](https://support.google.com/photos/answer/16496549) now exposes Content Credentials and continues provenance across supported AI edits.

Provenance is positive evidence, not an exclusion test. Credentials can be stripped, old images rarely contain them, and many editing pipelines do not write them. Absence of provenance must therefore mean “unknown,” not “unrelated.”

## Image phylogeny is the more complete prior-art category

The older term that best contains the AI-era problem is image phylogeny. Instead of producing one cluster of similar files, an image-phylogeny system reconstructs a directed graph whose nodes are versions and whose edges represent transformations or content donation.

[Image Provenance Analysis](https://link.springer.com/chapter/10.1007/978-981-16-7621-5_15) describes the goal as a directed acyclic graph linking seminal assets to derived assets through operations such as cropping, blurring, and splicing. Earlier [image phylogeny trees](https://www.ic.unicamp.br/~rocha/pub/papers/2012-tifs-phylogeny.pdf) establish the same ancestor/descendant framing, while later provenance work admits multiple parents for composites. Recent systems including [Image Provenance Analysis via Graph Encoding with Vision Transformer](https://arxiv.org/abs/2408.14170) train directly against graph structure rather than treating topology as an afterthought.

This becomes indispensable with generative editing. Pixel’s [Best Take](https://support.google.com/photos/answer/14674995) can construct a photograph by combining facial expressions from similar captures. The output is neither a disposable duplicate of one frame nor an unrelated new photograph; it has several capture ingredients. Likewise, an inpaint, outpaint, reference-guided generation, or collage may retain source identity in one region and synthesize another.

Generative-model replication is also not fully solved by ordinary copy embeddings. [ICDiff](https://icdiff.github.io/) introduces a dedicated diffusion-replica dataset with graded human judgments and reports limitations in generic CLIP- and SSCD-based detection. The relevant relation may be “model output substantially replicates this source” even when no ordinary edit transform connects them.

The right AI-era change is thus ontological as much as computational: learned representations improve evidence retrieval, while provenance graphs give the evidence somewhere truthful to land.

## Failure modes that should shape the system

### Semantic similarity masquerading as identity

CLIP-like embeddings are valuable for scene and subject retrieval precisely because they suppress many pixel-level differences. That makes them dangerous as a deletion oracle. Semantic similarity belongs in a separate channel and may help identify hard-negative neighborhoods for training, but it should never silently raise a copy relation to certainty.

### Style and texture false positives

Copy detectors can over-score flat graphics, repeated patterns, simple textures, animation, and strongly shared style. Research on diffusion-model copying found that SSCD false positives can arise from stylistic similarity and domain shift. Vibes is especially exposed because an arbitrary visual corpus may contain screenshots, graphic design, memes, artworks, and photographs alongside one another.

### Burst collapse

A technically excellent visual matcher may identify adjacent burst frames as its closest pairs. Deleting one is still a semantic mistake: a blink, gesture, focus plane, or emotional micro-expression can make the less technically pristine frame the meaningful one. Capture sets need their own relation and review interface.

### Transitive cluster pollution

Similarity is not transitive. If A is close to B and B is close to C, A and C need not be copies. Naively taking connected components can chain a whole burst, repeated scene, or design series into one duplicate group. Families require a representative or medoid check, pairwise constraints for consequential merges, and explicit relation types rather than threshold connectivity alone.

### Keeper selection destroying meaning or metadata

The largest or sharpest file may be the best display rendition while another version holds the correct capture time, location, album membership, edit intent, or emotional choice. “Best rendition,” “family root,” “preferred display,” and “safe storage survivor” are different roles. A merge must preserve the union of references and provenance before any bytes become retirement candidates.

### Irreversible action at an uncertain boundary

False negatives leave clutter; false positives erase history. Because the costs are asymmetric, learned relations can automate indexing and grouping well before they can automate destruction. Any eventual removal path should be recoverable, separately authorized, and supported by independent exact-identity or provenance evidence appropriate to the action.

### Adversarial and distribution-shift fragility

Neural and perceptual hashes can be attacked or fail outside their training distribution. Vibes is a personal creative system rather than a hostile-content moderation service, so adversarial robustness is not the first optimization target, but the finding still prevents the model score from becoming an unquestioned authority.

## Architecture inherited from the search

The corpus compiler should retain parallel observations and produce evidence-bearing relation proposals.

1. Every intake file becomes an immutable asset record with a cryptographic digest, byte length, decoded dimensions, media type, source location, and available metadata/provenance. Source bytes are never rewritten by analysis.
2. A representation pass computes several independently versioned channels: normalized pixel evidence; one or more compact perceptual hashes; a copy-specific embedding such as SSCD; optional general visual embeddings for semantic hard negatives and retrieval; local features or patch correspondences; and capture/provenance features.
3. Candidate generation proceeds from cheapest and most precise to broadest: exact-hash buckets, perceptual-hash neighborhoods, copy-embedding neighbors, capture-time neighborhoods, and optional semantic neighbors. The stages may contribute overlapping candidates without conflating their meanings.
4. A pair verifier emits calibrated evidence for typed relations such as `exact-copy`, `rendition-of`, `derived-from`, `capture-sibling`, `same-scene`, `component-of`, and `unrelated`. It retains contributing observations, extractor versions, and uncertainty rather than storing only the winning label.
5. Family construction respects direction, multiple parents, and non-transitive similarity. It may nominate display representatives without mistaking that nomination for a deletion decision.
6. The comparator presents ambiguous pairs or whole families blindly, records ties and uncertainty, and selects informative trials near decision boundaries while retaining held-out examples for evaluation.
7. Consequences are relation-specific: exact copies may eventually support content-addressed storage consolidation; renditions and versions stack; capture siblings form reviewable sets; semantic neighbors affect search and mosaic diversity only; composites retain all known parents.

For the visualizer, the family graph has an immediate use even before any cleanup interface exists. Two renditions of the same source should not count as corpus diversity, and near-identical family members should not occupy adjacent cells or recur within the same visual window. The renderer can apply family-level cooldown while still selecting among renditions according to aspect ratio, resolution, crop compatibility, or deliberate variation.

## What should be built in parallel

Parallelism is valuable where the outputs can be compared under a shared contract and retained cheaply.

| Ambiguous seam | Parallel candidates | Comparison evidence |
|---|---|---|
| Compact transformed-copy signature | PDQ-like hash; DINOHash; normalized low-resolution pixel signature. | Precision/recall and review burden across re-encodes, crops, graphics, and hard negatives. |
| Neural candidate representation | SSCD; a newer copy-specific descriptor; DINOv2 or CLIP as an intentionally semantic control. | Held-out relation labels, retrieval recall at fixed candidate budget, latency, and storage. |
| Candidate gating | Visual-only; metadata/time gated; union of visual and metadata neighborhoods. | Missed true families versus false-positive review volume. |
| Pair verification | Global similarity only; local geometric verification; aligned-pixel evidence; learned fusion over all channels. | Calibrated error by relation class, especially rendition versus burst and semantic neighbor. |
| Family construction | Threshold components; medoid-constrained families; typed provenance graph. | Chain pollution, family coherence, and correctness of directed/multi-parent relations. |
| Human comparison unit | Pairwise relation choice; anchor-and-candidates; whole-family sorting. | Judgment time, consistency, confidence, and corrections after later review. |
| Display policy | One canonical rendition; best-fit rendition per cell; controlled family variation. | Mosaic quality, visible repetition, native-image legibility, and user preference. |

The experiment must avoid multiplying every candidate by every other candidate. First compare alternatives one seam at a time on frozen corpus splits and trial seeds. Promote only credible variants into a smaller second-stage combination test. This preserves attribution: if a result improves, the system can say which representational or policy choice caused it.

The common contracts should make each observation immutable and addressable by extractor family, model or algorithm version, preprocessing configuration, and source digest. A learned verdict should cite the observations it consumed. Human ratings should cite the exact blinded trial assignment. That allows later recomputation without laundering old judgments into a new representation.

## The comparator’s role in deduplication

The user is not merely approving machine suggestions. The comparator can learn the archive’s own boundary conditions.

A useful initial labeled set should be stratified rather than random: exact copies, obvious re-encodes, crops, filters, screenshots, text overlays, burst sequences, same-subject repeats, graphic patterns, artworks, and deliberately unrelated controls. Candidate models can then surface their disagreements and their least-certain pairs. The user labels the relation, not merely “keep/delete,” because consequence and ontology should not be confounded.

Evaluation should report per-relation retrieval recall, calibrated precision, false-positive review volume, and catastrophic confusions such as `capture-sibling → exact-copy`. A blind A/B trial can compare two grouping or ranking policies, but source identity and label provenance remain outside the experiment.

The archive is large enough to support this. Five digits of images provide abundant hard negatives and transformation families, while the human need only rate a strategically selected fraction. The model can become personal without assuming that subjective preference overrides objective byte identity or explicit provenance.

## What is inherited, composed, and still distinctive

### Inherit directly

- cryptographic hashes for exact file identity;
- compact perceptual hashing for cheap transformed-copy candidate generation;
- copy-specific learned descriptors, with SSCD as the principal baseline;
- local correspondence and geometric verification for crops, overlays, and partial reuse;
- metadata-assisted inference and C2PA ingredient relations;
- image-phylogeny graphs for ancestry, transformation direction, and multiple parents;
- conservative, reviewable grouping and recoverable consequences from production photo systems.

### Compose deliberately

- one asset graph spanning exact identity, renditions, derivations, capture sets, semantic neighborhoods, and composites;
- parallel descriptor families evaluated through the same personal comparator;
- user-calibrated relation inference rather than a universal similarity threshold;
- family-aware diversity and cooldown inside the live mosaic renderer;
- separate roles for source/root, best rendition, preferred display, and storage retirement eligibility.

### Distinctive claim that survives this search

No located personal-photo or provenance system couples learned, user-calibrated media-family relations directly to a live archive visualizer whose aesthetic diversity depends on avoiding source-family repetition. The underlying deduplication mechanisms are established; the distinctive move is to make provenance-aware family structure part of both corpus stewardship and real-time artistic assignment.

## Search coverage and limits

The search covered exact duplicate handling; perceptual hashing; self-supervised copy detection; copy-specific and semantic embeddings; hard-negative and million-scale benchmarks; local near-duplicate detection; personal photo bursts and representative selection; current Apple Photos, Google Photos, Immich, PhotoPrism, LibrePhotos, and adjacent product behaviors; C2PA ingredients; image phylogeny and provenance graphs; multi-parent composites; generative editing; and diffusion-model replica detection.

Search proceeded from current “AI photo dedupe” vocabulary to copy-detection benchmarks and implementations, then backward through near-duplicate detection and image phylogeny, and outward through production library behavior and C2PA provenance. Final exact-conjunction searches produced newer graph-provenance work and adjacent tools but no additional mechanism class, which is evidence of saturation rather than proof of universal absence.

Video deduplication, face identity, cloud-provider internals, patent databases, non-English products, and formal deletion safety remain outside this pass. Thresholds reported by any paper or product are not portable to this corpus without calibration.

## Additional primary references

- Douze et al., [The 2021 Image Similarity Dataset and Challenge](https://arxiv.org/abs/2106.09672), 2021.
- Pizzi et al., [A Self-Supervised Descriptor for Image Copy Detection](https://openaccess.thecvf.com/content/CVPR2022/papers/Pizzi_A_Self-Supervised_Descriptor_for_Image_Copy_Detection_CVPR_2022_paper.pdf), CVPR 2022.
- Chum et al., [Near Duplicate Image Detection: min-Hash and tf-idf Weighting](https://www.robots.ox.ac.uk/~vgg/publications/2008/Chum08a/chum08a.pdf), 2008.
- Dias et al., [Image Phylogeny by Minimal Spanning Trees](https://www.ic.unicamp.br/~rocha/pub/papers/2012-tifs-phylogeny.pdf), 2012.
- Moreira et al., [Image Provenance Analysis at Scale](https://arxiv.org/abs/1801.06510), 2018.
- Bharati et al., [Beyond Pixels: Image Provenance Analysis Leveraging Metadata](https://arxiv.org/abs/1807.03376), 2018.
- Somepalli et al., [Diffusion Art or Digital Forgery? Investigating Data Replication in Diffusion Models](https://arxiv.org/abs/2212.03860), 2022.
- Dar et al., [Understanding and Mitigating Copying in Diffusion Models](https://proceedings.neurips.cc/paper_files/paper/2023/file/9521b6e7f33e039e7d92e23f5e37bbf4-Paper-Conference.pdf), NeurIPS 2023.
- Hein et al., [ICDiff: Image Copy Detection for Diffusion Models](https://arxiv.org/abs/2409.19952), 2024.
