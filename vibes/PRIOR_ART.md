# Vibes prior-art map

This is a bounded technical and experiential prior-art review for Vibes, not a patentability, trademark, or freedom-to-operate opinion. It asks what already exists, which parts should be inherited rather than reinvented, and what appears distinctive about the composition as a whole.

## The proposed system

Vibes compiles a large private image archive into deterministic chromatic and structural observations; learns personally meaningful perceptual axes from blind human comparisons; generates a separate, slowly evolving abstract chromatic field; and continuously assigns native, semantically unrelated photographs to a heterogeneous grid so the aggregate field reads as a moving rainbow while the individual images remain themselves.

The important constraint is that the target does not recolor the source photographs. The rainbow emerges by selection and arrangement. The target field, corpus compiler, perceptual learner, assignment engine, and public renderer are separable systems.

## Finding in one sentence

Nearly every constituent has strong prior art, but no located predecessor combines an independent slow generative target, native-color archive images, aspect-aware heterogeneous cells, personalized learned structural axes, and temporally coherent global assignment into one continuously running web surface.

## Closest whole-system predecessors

| Predecessor | What it already establishes | Where Vibes departs |
|---|---|---|
| [Video Mosaics](https://gfx.cs.princeton.edu/proj/video_mosaics/) (Klein et al., 2002) | A two-dimensional tile field can suggest a time-varying target; matching can combine average color, spatial-frequency signatures, and temporal coherence; dynamic programming can prevent visual jumping. | It uses source videos, follows a supplied target video, and recolors selected tiles. Vibes uses static archive images, a procedural target, and native source color. |
| [Adaptive tiling and block matching](https://www.kci.go.kr/kciportal/ci/sereArticleSearch.kci?sereArticleSearchBean.artiId=ART001640631) (Kim and Kim, 2012) | Candidate images can be subdivided into 4×4 regions, summarized by regional average RGB, matched by block distance, adaptively tiled, and de-duplicated locally. | This is an unusually close ancestor of the nonant idea, but it reconstructs a static image and adjusts tile intensity. |
| [Discernible image mosaics with edge-aware adaptive tiles](https://link.springer.com/article/10.1007/s41095-019-0130-7) (Zhang et al., 2019) | Target edges can influence retrieval and available database images can influence adaptive tile size. | Vibes gives the target field structural channels of its own and learns subjective structural readouts rather than optimizing only target discernibility. |
| [GPU-based SoftAssign for maximizing image utilization](https://www.researchgate.net/publication/220062588_GPU-based_SoftAssign_for_Maximizing_Image_Utilization_in_Photomosaics) (Slomp et al., 2011) | Mosaic population is a constrained global assignment problem; preventing repetition improves utilization and aesthetics; greedy, annealing, and SoftAssign strategies have different speed/quality profiles. | Vibes must add aspect eligibility, temporal switch costs, cooldown, and native-color structural matching. |
| [Pixavo](https://pixavo.art/) (current product) | A personal photo library can drive both conventional photo mosaics and generative abstract art; the product claims color, contrast, and rhythm analysis. | The output is a static print artifact and the pipeline advertises global tone harmonization. Vibes is a live field whose images remain chromatically untouched. |
| [Photomosaic Studio](https://photographic-mosaic.com/) (current product) | Native, untinted source color is viable as the explicit differentiator of a photo-mosaic engine. | It follows a supplied static portrait and normalizes sources into square, face-aware crops. |

The 2002 Video Mosaics paper is the nearest technical ancestor of the live performance loop. Pixavo is the nearest product-level ancestor of “generative composition painted from a personal archive.” Neither includes the learned perceptual laboratory.

## Chromatic representation: nonants are a strong baseline, not a sacred unit

The 3×3 proposal has better precedent than it first appears.

- [PhotoPrism](https://docs.photoprism.app/developer-guide/media/thumbnails/) always generates a 3×3-pixel `colors` thumbnail and uses thumbnails for color detection and classification. This is direct operational evidence that nine spatial samples can be useful in a production-scale photo system.
- The official [MPEG-7 Visual descriptor family](https://mpeg.chiariglione.org/standards/mpeg-7/visual.html) includes Color Layout: a compact spatial-color signature obtained from a coarse grid and transformed into a small set of coefficients. It establishes that color distribution and spatial placement belong in the same descriptor.
- Video Mosaics uses average color plus three-dimensional wavelet signatures in YIQ, showing why a single mean color misses spatial distribution and frequency structure.
- The 2012 adaptive-block method uses 4×4 regional color summaries, confirming that “divide the source into a modest grid and compare corresponding regions” is an established and effective mosaic strategy.

The right inference is not that 3×3 has been proven optimal. It is that the representation should be an exchangeable family whose members can be compared empirically:

- one global mean;
- 2×2, 3×3, and 4×4 regional means;
- a multiresolution pyramid such as global + 2×2 + 4×4;
- an MPEG-7-like transformed layout descriptor;
- the same layouts with a small amount of chroma spread, luminance contrast, and regional variance appended.

Oklab is a sensible working color space for Vibes because the task is perceptual matching, but the comparator should test the whole representation, not merely the color-distance formula. A useful trial asks which rendered mosaic better expresses the same target field while keeping tile identity legible.

## Atomic observations and learned perceptual axes

The cleanest version of the idea is not “run a classifier for each style word.” It is a two-layer representation.

The observation layer contains repeatable measurements whose definitions do not depend on the user: color layout, luminance and contrast, oriented gradients, edge density by region, spatial-frequency energy, texture-filter responses, local orientation coherence, radial-symmetry response, and source geometry. These are computationally deterministic even when their parameter choices remain experimental.

The perception layer learns a readout over that observation space from comparative judgments. “Diagonality,” “shimmer,” or “fluidity” is then not treated as an objective property discovered whole inside an edge map. It is a personally calibrated function over several observations, with uncertainty and disagreement retained.

Strong precedents for the observation layer include:

- [Histograms of Oriented Gradients](https://www.cs.princeton.edu/courses/archive/fall13/cos429/papers/Dalal05.pdf), which summarize local gradient orientations on a dense spatial grid and provide a direct basis for opposite diagonal tendencies.
- [Fast Radial Symmetry](https://researchportalplus.anu.edu.au/en/publications/fast-radial-symmetry-for-detecting-points-of-interest/), which produces a localized response to radial symmetry at selected scales.
- [Computing Oriented Texture Fields](https://deepblue.lib.umich.edu/bitstream/2027.42/29428/1/0000509.pdf), which separates dominant local orientation from its coherence and is closer to “flow” than an edge count alone.
- Tamura’s perceptual texture family—coarseness, contrast, directionality, line-likeness, regularity, and roughness—surveyed in this [texture-classification review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8622414/). It is an early example of naming perceptual qualities and designing measurements intended to correspond to them.
- Oxford’s [Describable Textures Dataset](https://www.robots.ox.ac.uk/~vgg/data/dtd/), whose 47 human-centric labels include chequered, dotted, grid, marbled, spiralled, striped, swirly, and zigzagged. It supplies a vocabulary and benchmark, not a final ontology for this archive.

The distinction matters most for the difficult qualities:

- `diagonal tendency` can be closely grounded in regional orientation histograms, but the degree to which interrupted lines, repeated slants, or a single dominant boundary count is subjective;
- `radiality` has a strong deterministic seed, but global mandala-like balance and local circular highlights are different phenomena;
- `checkered`, `dotted`, and `striped` have mature texture precedents and can begin with deterministic and pretrained baselines;
- `shimmer` is partly a material and viewing phenomenon. Research on [image statistics and perceived gloss](https://pmc.ncbi.nlm.nih.gov/articles/PMC2745613/) shows that luminance-distribution cues matter, but also that spatial arrangement is indispensable; [sparkle measurement](https://opg.optica.org/ao/abstract.cfm?uri=ao-55-23-6458) further emphasizes angular and spatial behavior that a single still cannot directly contain;
- `fluidity` may combine curved coherent orientation fields, multiscale texture, specular structure, and implied motion. Static images can produce [motion aftereffects from implied motion](https://journals.sagepub.com/doi/pdf/10.1111/j.1467-9280.2008.02080.x), but this remains a perceptual inference, not a directly observed temporal property.

This supports the user’s intuition exactly: deterministic primitives form the coordinate substrate; a named quality is learned as a position, direction, or nonlinear region in that substrate.

## The comparator is established methodology with room for a personal instrument

[Relative Attributes](https://www.cs.utexas.edu/~grauman/papers/ParikhGrauman_ICCV2011_relative.pdf) learns continuous ranking functions from ordered image pairs. [WhittleSearch](https://vision.cs.utexas.edu/whittlesearch/) uses those rankings interactively, asking whether a desired image should have more or less of a visual attribute than presented exemplars. [Interactive Image Search with Attribute-based Guidance and Personalization](https://www.cs.utexas.edu/~grauman/papers/kovashkainteractive2014.pdf) goes further by adapting the meaning of an attribute to an individual user. [Robust Subjective Visual Property Prediction](https://arxiv.org/abs/1501.06202) formalizes pairwise judgments for subjective properties and models annotation outliers. [Beyond Comparing Image Pairs](https://vision.cs.utexas.edu/projects/beyondpairs/) shows that actively selected small sets can reduce labeling effort compared with passively chosen pairs.

Those systems justify a comparator with the following properties:

- comparative judgments rather than absolute scores;
- an explicit `tie / indistinguishable` response rather than forced pseudo-certainty;
- active selection of pairs near the current decision boundary, mixed with diverse pairs that prevent tunnel vision;
- occasional repeated or transitive-check trials to measure the stability of the human concept without treating inconsistency as failure;
- separate training and held-out comparisons so the system can distinguish memorization from a reliable perceptual readout;
- preservation of every judgment, model version, feature-extractor version, and uncertainty estimate so an axis can be recomputed rather than silently overwritten;
- pairwise trials for precision and occasional setwise ordering when several examples can amortize the same act of judgment.

The first model should be an inspectable ranking function over standardized deterministic observations. A nonlinear model becomes justified only if held-out comparisons show a repeatable interaction the linear readout cannot express. This sequencing makes the learned meaning legible: “fluidity currently depends on coherent curved orientations plus low blockiness,” rather than hiding the concept in an unconstrained embedding from the outset.

Semantic embeddings should be retained as a separately switchable ablation, not mixed silently into the base feature space. CLIP-like features can improve general visual similarity while also clustering semantically related content, which conflicts with the intended experience of semantic unrelatedness.

## Grid geometry and aspect ratios

Most photomosaic systems normalize, crop, or rescale all sources into a single tile shape. [Cut-Out Image Mosaics](https://cs.uwaterloo.ca/~jorchard/academic/OrchardKaplanNPAR08_preprint.pdf) supports two source orientations and notes the efficiency gained when sources share dimensions; adaptive-tile methods vary target tile size; commercial systems advertise automatic crops. None of the searched sources implements the exact proposed rule: fixed heterogeneous column widths whose admissible source-image ratios are governed by a tapered probability distribution.

The most natural formalization is in log aspect-ratio space. Each cell has a target ratio; each source has a native ratio and effective display resolution. The source receives a smooth eligibility penalty as crop or letterbox loss grows, followed by a hard exclusion only where the visible result is certain to fail. This preserves experimentation between permissive and strict edges without changing the corpus representation.

At the experiential level, varied columns do more than rescue portrait and panorama images. They create a second, slower compositional rhythm underneath the chromatic field. The target should therefore be sampled over actual cell geometry, not over a uniform logical grid later stretched into columns.

## Assignment and temporal coherence

Independent nearest-neighbor selection is only the baseline. It produces repeated favorites, adjacent duplicates, and rapid swapping when two candidates have nearly equal scores. The relevant prior art treats the mosaic as constrained assignment and time as a continuity problem.

A Vibes assignment cost can combine:

`target chromatic distance + target structural distance + aspect/crop penalty + recent-use penalty + neighborhood duplication penalty + switch penalty`

The engine can retrieve a short candidate list per cell, then solve a global assignment over only those candidates. The exact solver family—linear assignment, min-cost flow, auction-style approximation, or a softer stochastic assignment—can be chosen after measuring visible field size and update cadence. The crucial inherited idea is that uniqueness and continuity are first-class costs, not cleanup rules applied after matching.

Temporal persistence should be asymmetric. A currently displayed image stays until a challenger is meaningfully better, and the threshold can vary with target velocity. That creates slow settling rather than synchronized refreshes and allows the rainbow to appear as aggregate migration through the archive.

## Corpus, index, and publication lineage

Five digits of photographs are enough to change both the aesthetic and the engineering. The corpus can supply many close chromatic candidates while still honoring aspect, structure, cooldown, and non-repetition constraints.

The established operational pattern is an offline compiler plus compact serving layer:

- PhotoPrism separates originals from hash-addressed thumbnails and uses small derivatives for color analysis and browser performance;
- [Immich search](https://docs.immich.app/features/searching/) combines metadata and learned visual retrieval, and its [system settings](https://docs.immich.app/administration/system-settings/) make explicit that changing a machine-learning model requires rerunning its jobs over the corpus;
- [PixPlot](https://github.com/pleonard212/pix-plot) demonstrates browser visualization of tens of thousands of images using precomputed embeddings, layout data, and WebGL atlases;
- [IIIF Image API 3.0](https://iiif.io/api/image/3.0/) provides a mature vocabulary for serving bounded image regions, sizes, rotations, quality levels, and formats;
- [FAISS](https://engineering.fb.com/2017/03/29/data-infrastructure/faiss-a-library-for-efficient-similarity-search/) and [HNSW](https://arxiv.org/abs/1603.09320) establish scalable approximate nearest-neighbor retrieval when exact scanning becomes the bottleneck.

For a corpus in the low tens of thousands, an exact scan over compact typed feature arrays may remain simpler and fast enough, especially after aspect and coarse-color bucketing. Approximate vector search should earn its complexity through measurement rather than arrive by reflex.

The storage boundary now in place follows this lineage: `/Users/rian/AXISVI-data/media/vibes/intake/` is the private ingress point; the compiler will eventually establish content identity, observations, learned coordinates, derivatives, indexes, and a separately approved publication set. Those later directories should appear only when their producer exists and can populate them.

## What is inherited, what is composed, what still appears distinctive

### Inherit directly

- perceptual color coordinates and spatial color-layout descriptors;
- dense orientation histograms, orientation coherence, radial-symmetry responses, and established texture baselines;
- relative-attribute learning from pairwise comparisons, including ties, active selection, and held-out validation;
- content-addressed derivatives, extractor/model versioning, and offline corpus compilation;
- candidate shortlisting followed by repetition-aware global assignment;
- temporal hysteresis and switch costs.

### Compose deliberately

- a representation laboratory that compares 3×3 nonants against other compact chromatic layouts;
- deterministic observations plus personally learned perceptual readouts;
- actual cell geometry shared by target sampling, aspect eligibility, and rendering;
- a procedural target field whose color and structure channels can evolve independently;
- a private source corpus compiled into an explicitly publishable web subset;
- a matching objective that values native image integrity over perfect reconstruction of the target.

### Distinctive claims that survive this search

- The target is an independent, slowly evolving abstract field rather than a supplied photograph or video.
- Untouched static archive images are the moving field’s only visible material; chromatic fidelity is achieved by selection, not recoloring or overlays.
- Heterogeneous fixed-width columns recruit sources through probabilistic native-aspect eligibility rather than normalizing every image into one tile shape.
- Subjective formal qualities are learned for one viewer from blind comparisons over deterministic, semantically separable observations.
- The learned structural axes participate directly in continuous mosaic assignment, rather than serving only search, classification, or aesthetic scoring.

The strongest novelty claim is therefore compositional and experiential. Vibes is not a new color descriptor, texture classifier, preference-learning algorithm, or photomosaic solver in isolation. It is a new coupling among those systems, organized around the paradox that arbitrary private images can remain individually unrelated and unchanged while collectively behaving like a coherent living color field.

## Search coverage and limits

The search covered photo mosaics and video mosaics; adaptive and irregular tiling; spatial color descriptors; regional texture and edge representations; directionality, symmetry, gloss, sparkle, and implied motion; relative visual attributes; personalized attribute models; active pairwise and setwise learning; large image-corpus visualization; content-addressed derivatives; vector retrieval; and current commercial and installation analogues.

Search proceeded from broad component families to exact conjunctions, then chained outward from Video Mosaics, Relative Attributes/WhittleSearch, MPEG-7 Color Layout, PhotoPrism, and adaptive photomosaic papers. The final exact-conjunction query families produced adjacent products and generative color-field installations but no additional full-system mechanism class. That is evidence of search saturation, not proof of universal absence.

Patent databases, non-English commercial products, closed proprietary systems, and artwork whose mechanism is undocumented remain outside this pass. Any later public novelty, patent, or naming claim requires a dedicated legal/IP search.

## Additional references

- Battiato et al., [Digital Mosaic Frameworks—An Overview](https://pages.cs.wisc.edu/~dyer/cs534/papers/photomosaics-CGF07.pdf), 2007.
- Cimpoi et al., [Describing Textures in the Wild](https://www.robots.ox.ac.uk/~vgg/publications/2014/Cimpoi14/cimpoi14.pdf), 2014.
- Bell et al., [Recognizing Material Properties from Images](https://arxiv.org/abs/1801.03127), 2018—pairwise patch comparisons as supervision for visual material attributes.
- Doretto et al., [Dynamic Textures](https://vision.csee.wvu.edu/publications/dorettoS03cvpr.pdf), 2003—important if the source corpus later expands from still images into video.
- Kim et al., [Learning Personalized Photographic Style from Pairwise User Preferences](https://openaccess.thecvf.com/content/CVPR2026/html/Kim_Learning_Personalized_Photographic_Style_from_Pairwise_User_Preferences_CVPR_2026_paper.html), 2026—recent evidence that a personal photographic readout can be learned from a modest history of pairwise choices.
- Zimnicki and Rogers, [Triadic comparisons reveal representational motifs in human color perception](https://escholarship.org/uc/item/675702mb), 2025—evidence that individual color-similarity spaces can be stable and measurably different from standardized perceptual coordinates.
- Wang et al., [Generative Phomosaic with Structure-Aligned and Personalized Diffusion](https://arxiv.org/abs/2604.06989), 2026—an adjacent recent direction that synthesizes new tiles, and therefore optimizes away the archive integrity central to Vibes.
