# The Human Atlas

This is a static illustrated reader and an optional full live view. The local entry point is dist/index.html. Serve dist as the document root over HTTP. Before serving, run `bash build.sh` with Node 22 or newer and tar available. This extracts the numbered media archive into dist/assets and runs both verification scripts. Vercel runs this step automatically using vercel.json. No API keys are required.

The saved reader uses the artwork and register published at https://the-human-atlas.openai.chatgpt.site/ on the December 17, 2026 credits page. See dist/credits.html for creator and license links. The local code, anatomy summaries, and hit regions have been written for this reader. Check rights to third-party material before redistributing it.

## Content

- dist/data/systems.json contains the 14 systems per reference body, groups, primary links and navigation icons.
- dist/data/index.json is the searchable index. Each row stores a scene identifier, name, context and system index. A value of -1 means a supplementary view outside a system directory.
- dist/data/details.json lists saved close-ups, related views, and references. Use the matching WebP file in dist/assets/standard or dist/assets/female. The overview videos are listed in dist/data/motion.json.
- dist/map.js handles image regions, zoom and panning. Regions use percentages of an illustration. They are approximate educational navigation aids.
- dist/facts.js contains the reader's anatomy summaries. dist/atlas.css defines the layouts.
- dist/live.html embeds the public viewer, passing the reference and scene. It requires the original site to be available. Entries without a local close-up show a bilingual index card with an illustration for context and a link to the original English study. The public viewer has its own independent navigation state. Browser Back returns from the live page to the previous reader page.
- dist/credits.html contains source links and font licenses. dist/data/credits.json contains the source register, table releases and study identifiers. The original site's data and software licenses are distinct.

## Languages

Use `?lang=ar#body` for Arabic or `?lang=en#body` for English. The reader remembers the last choice on the current device. Controls follow the reading direction. Anatomy artwork always keeps the original orientation. Search accepts either language, with or without Arabic vowel marks.

The files in dist/data map English labels and contexts (arabic.json), explanations (notes-ar.json), reference titles (titles-ar.json), and register headings (credits-ar.json) to Arabic. Scientific identifiers, names and legal credits retain their original spellings. The separately hosted original viewer and its source documents retain their own languages.

## Checks

Run `node verify.mjs` and `node verify-language.mjs` before publishing. Test a desktop and narrow portrait viewport. Check the body switch, menu groups, keyboard search, a saved close-up, a live entry, and the return path.
