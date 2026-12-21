# The Human Atlas

This is a static illustrated reader and an integrated 3D view. The local entry point is dist/index.html. Serve dist as the document root over HTTP. Before serving, run `bash build.sh` with Node 22 or newer and tar available. This extracts the numbered media archive into dist/assets and runs both verification scripts. Vercel runs this step automatically using vercel.json. No API keys are required.

The saved reader uses the artwork and register published at https://the-human-atlas.openai.chatgpt.site/ on the December 17, 2026 credits page. See dist/credits.html for creator and license links. The local code, anatomy summaries, and hit regions have been written for this reader. Check rights to third-party material before redistributing it.

## Content

- dist/data/systems.json contains the 14 systems per reference body, groups, primary links and navigation icons.
- dist/data/index.json is the searchable index. Each row stores a scene identifier, name, context and system index. A value of -1 means a supplementary view outside a system directory.
- dist/data/details.json lists saved close-ups, related views, and references. Use the matching WebP file in dist/assets/standard or dist/assets/female. The overview videos are listed in dist/data/motion.json.
- dist/map.js handles image regions, zoom and panning. Regions use percentages of an illustration. They are approximate educational navigation aids.
- dist/facts.js contains the reader's anatomy summaries. dist/atlas.css defines the layouts.
- dist/live.html is a local 3D viewer using Three.js r160 (MIT, see dist/three-license.txt). The 26 compressed anatomy packets in dist/mesh are from The Human Atlas, December 17 edition. See dist/credits.html for attribution including BodyParts3D and the Human Reference Atlas. The geometry decoder in dist/geometry.js renders simplified surfaces. Small structures without a dedicated mesh open their parent system for context. No remote viewer is loaded.
- Use ?lang=ar or ?lang=en for Arabic or English. External citations are for reference only.

Run bash build.sh to verify the illustrated atlas, translations and all 3D layers.

## Bilingual microscope

Open /micro.html?lang=ar#hemoglobin or /micro.html?lang=en#hemoglobin. The 440 views include 232 molecular coordinate views, 36 original surface views, one composite capillary, five EM density maps, one fitted pore surface, 43 scan entries five fingertip OCT views and 117 schematic teaching views. The Simulations filter offers 20 teaching cycles across related entries. Section planes are geometric clips. The five EM density studies include interactive Z slices quantized to 8 bits. Coordinate subsets refer to half-open site ranges in the parent model. Site and group numbers are local display indices. Some coordinate sets are partial or representative traces. See credits.html for sources. These views do not reproduce every simulation, slice or nested detail of the reference site.

Run bash build.sh to unpack the local model archives and validate geometry and bilingual labels with verify-micro.mjs.

Additional data come from the public Human Atlas coordinate exports, including PDB 4UG0, 7VZ4, 2QMJ, 3IFB, 6I7S, 7E20, 7E21, 9ROQ, 3LBX, 8CS9, 8IIA, 3AJO and 7XR4. Density surfaces were interpolated at the supplied contours for EMD-6949, EMD-6950 and EMD-16978 through EMD-16980. The EMD-6948 pore trace is an estimated opening and membrane surface. The scan browser includes an independently reconstructed overview and two native-spacing regions. See the bilingual source register for references.

## Scan sources and limits

The scan browser serves local compressed display data. Several entries are linked regions of the same acquisition. Approximate crops, display thresholds and color-derived masks are illustrative. The five skin-scan entries use alternative recorded OCT imagery with an optional 3D illustration. Their sliders represent viewing angles or time, not depth. The Hall et al. raw voxel volume remains unavailable. AOSLO is a single image. The archive-scale raw data are not included.

- EMD-6948 from wwPDB. SHA-256 of uncompressed source a7be0cdea0b46e9039bfe14f1b2e1eb30674ac3969bdf44bfe1b17418dd64361. Recreated the 640 × 618 × 90 display volume using 3 × 3 × 3 averages and 8-bit intensity. The pore detail uses the source spacing of 0.69 nm.
- EMD-32220 and local base pair region. EMD-33962, 62395, 62396, 62439, 30947 and 36340 were averaged over 2 × 2 × 2 neighborhoods and windowed for display. EMDB maps are CC0.
- Human Organ Atlas, Tafforeau et al., ESRF (2021), LADAF-2020-27, CC BY 4.0. Lung and kidney N5 data cropped, resampled and windowed. Renal serial sections from Arkill et al. doi 10.1186/1471-2369-15-24 (CC BY 2.0), frame pooling and approximate color separation. Cortical H01 tiles from Shapson-Coe et al. doi 10.1126/science.adk4858 (CC BY 4.0), 2 × 2 pooling in XY.
- Domdei and Harmening, doi 10.17632/89rykrg8j2.1 (CC BY 4.0). Registered OCT crop and cone reflectance image from BAK8018R. Both display arrays matched their source register hashes.

## Fingertip OCT

The Vienna overview and sweat duct detail use all 71 viewing angles of HautFingerspitzeOCT.gif, medOCT group, Medical University of Vienna, via BoP on Wikimedia Commons. RGB extraction and detail crop are distributed under CC BY-SA 2.0 Austria.
https://commons.wikimedia.org/wiki/File:HautFingerspitzeOCT.gif
https://creativecommons.org/licenses/by-sa/2.0/at/

Optical section, outer layer and ridge underside use three contact excerpts from Corniani et al. (eLife, DOI 10.7554/eLife.93554, Figure 1 video 1). Sampled at 10 fps beginning at 3.5, 29.7 and 16.5 seconds respectively, resized to 512 × 286, converted to grayscale and cropped in the viewer. CC BY 4.0.
https://creativecommons.org/licenses/by/4.0/

Contact-area comparison uses the atlas-derived CC0 force table from Serhat et al. (10.17617/3.LF8H2Q). The areas reflect two participants, not population reference values. Touch receptor models are explanatory animations.
