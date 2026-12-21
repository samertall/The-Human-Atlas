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

Open /micro.html?lang=ar#hemoglobin or /micro.html?lang=en#hemoglobin. The 358 views include 230 molecular coordinate views, 36 original surface views, one composite capillary, five EM density maps, one fitted pore surface and 85 schematic teaching views. The Simulations filter offers 12 schematic cycles across related entries. Section planes are geometric clips. The five EM density studies include interactive Z slices quantized to 8 bits. Coordinate subsets refer to half-open site ranges in the parent model. Site and group numbers are local display indices. Some coordinate sets are partial or representative traces. See credits.html for sources. These views do not reproduce every simulation, slice or nested detail of the reference site.

Run bash build.sh to unpack the local model archives and validate geometry and bilingual labels with verify-micro.mjs.

Additional data come from the public Human Atlas coordinate exports, including PDB 4UG0, 7VZ4, 2QMJ, 3IFB, 6I7S, 7E20, 7E21, 9ROQ, 3LBX, 8CS9, 8IIA, 3AJO and 7XR4. Density surfaces were interpolated at the supplied contours for EMD-6949, EMD-6950 and EMD-16978 through EMD-16980. The EMD-6948 pore trace is an estimated opening and membrane surface, not the full tomogram. See the bilingual source register for references.
