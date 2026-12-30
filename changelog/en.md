# Changelog

## 0.9.28 — 2026.12.31

- Fixed the panel going blank after opening Share: corrected a missing `.stats` segment in `collectProjects()` when reading `meta.stats.shareStats.projects`, preventing a `TypeError` crash on newer reviews so share cards preview and export properly.

## 0.9.27 — 2026.12.31

- Backfilled the 8 localized in-app changelog files (`zh, ja, ko, es, fr, de, ru, pt`) for `0.9.26` after localized H1 headings skipped insertion, fixing the `export-qa` release check.
- Synced the bundled skill manifest to `melete-skill 0.11.18` (Antigravity bundled `skills/melete/manifest.json`).

## 0.9.26 — 2026.12.31

- Refined five UI sections without crescent borders: removed the three summary clue bars in `04 Self-portrait`; restyled margin notes in `03 Letter from AI` as clean bordered cards with single-line truncated coordinates and a compact `11.5px` close button; turned follow-up advice in `02 Collaboration Review` into a two-column numbered card grid plus rounded question bar with pure CSS modal enter and card hover motion.
- Simplified `Your New World`: kept only the `Picks` and `Library` tabs, removed `About`, `Explore`, and the `From this mirror` card header, and switched wording to `Built-in catalog / Matched to this review`.
- Plain-language overhaul across prompts and labels: updated card/title guidance to conclusion-first 6–18 character plain judgments (removing `title-behavior-sentence`); refreshed 9-language self-portrait placard slots, Free Review headings (`Overall impression`, `Writer AI note`, `Notes for later`), and `Multiple meanings`; folded `Recorded participants` behind `<details>` in the AI colophon.

## 0.9.25 — 2026.12.30

- Scoped the review cover banner to `01 Memory Space` and merged it with the Memory Space intro into a single opening card separated by a hairline divider (top: year, title, click-to-expand summary collapsed by default, closing question, intention, and emblem; bottom: `01 · Memory Space` heading and lead; omits the divider when memory data is absent).
- Hid the top cover banner on `02 Collaboration Review`, `03 Letter from AI`, `04 Self-portrait`, and `05 Free Review` so every other tab opens directly into its main content.

## 0.9.24 — 2026.12.30

- Fixed broken styling on the three mini domain profile cards in `02 Collaboration Review`: restored 28 `.mel-def-*` CSS rules accidentally removed during the `0.9.23` static dead-CSS sweep (they were referenced via a dynamic `pref + '-card'` prefix), placing the geometric pattern back behind the content with proper left-aligned serif titles, trait pills, and aligned footers.
- Fixed vertical clipping and timestamp truncation on the top-bar review switcher (`mel-history-select`): raised selector specificity to `.mel .mel-history-select` (and `.mel .mel-year-select`) so `.mel select` `padding: 10px 12px` no longer squashes the 34px control, widened `max-width` to `260px`, and added light/dark `color-scheme`.

## 0.9.23 — 2026.12.30

- Synced DSH 0.9.23 panel simplifications, the four-tab theme-adaptive “Your New World” redesign, and removal of Xinjiang background photos/credits while preserving Magpie’s stage/source views and 9-language copy.
- Synced codebase slimming and privacy fix: removed `memEdits`, retired cards (`modeMeter / dotMatrix / pills`), the old `blocks` compat layer, and legacy `.md` fallback; served `lens/methods.json` via `/api/state` and restored `local-sc-` private scrap filtering on public exports. README images now use GitHub raw URLs, `docs/demo` is excluded from npm packages, and all 8 language demo screenshots were refreshed.

## 0.9.22 — 2026.12.29

- Added optional three-domain definition cards (`domainProfiles`) across `02 Collaboration Review` (clickable trio overview cards and single-domain hero cards) and share pages `03 / 04 / 05`, featuring elastic 4–20 char titles, qualitative zero-number axes, and an offline 8-family parametric geometric pattern engine adapting to all 8 civilization themes and light/dark modes (silently skipped on legacy reviews).
- Refined `02 Collaboration Review` and share card typography: regular observation cards use an equal-height 2-column grid while all special cards span full-width horizontal bands with every existing card type and copy button intact. Unified gain/cost and moment quotes into borderless tinted `＋ / －` markers and unboxed serif opening quotes, relaxed `collabSummary` truncation, and added code-layer soft re-ranking for default share card order.
- Upgraded `01 Memory Space` to an editorial Bento layout with adaptive rhythm charts across arbitrary date ranges (single-day timeline, week-aligned heatmap, multi-month dots, 12-month calendar), proportional time-bucket sampling with probe-noise downweighting, and centered modal dialogs globally.
- Fixed share and host-detection bugs: Antigravity now displays `Antigravity` instead of `DSH` in the model selector via explicit `host` identification; centered single-card share previews, fixed cover headline/epigraph overlap, and matched top-bar `Share & Export` button height. Converted `07 · Self Portrait` plaques to equal-size borderless dual-mode tiles (light `#f6f0e3`, dark `#252a33`) without stacked labels or internal codes; completed static export rendering for all 31 Free Review artifact types; fixed `tasteProfile` `fontSize: 16`, `eventTitle` hard truncation, English word-boundary clipping, `domino` and `AI Signals` wrapping, removed empty `08` color blocks, formatted large stats with `Intl.NumberFormat`, improved `01` nine-grid KPI legibility, and lightened `06` inline gift badges.

## 0.9.21 — 2026.12.28

- Redesigned share images and panel around a slim `430px` portrait layout with soft light/dark paper palettes, zero crescent borders, and the ringless portrait emblem (`viewBox="104 158 1000 1000"`). Unified `01 Cover` through `09 Your New World` ordering (single format, up to 9 images) exported at `2.5×` Retina resolution.
- Added Grid Overview (`440px` equal-height thumbnails with soft bottom fade, always-visible footer, and drag-and-drop card reordering). The top chip bar now jumps directly between pages, the sidebar drops the subtitle, and the dynamic `melete-skill` promo footer follows the last visible image.
- Fixed the missing 12-month ridge chart on `02 · Memory Space` (`monthlyPulse` array read fix), introducing a crisp ridge SVG with evenly spaced month ticks, numbered vertical mainline steps, and orphan-free scrap grids. `06 · AI Letter` keeps full prose, amber gift highlights (`① / ②`), inline breathing caret, and SVG gift cards without model names.
- `07 · Self Portrait` renders crisp `2×` transparent light and dark sculpture PNGs offscreen from `.mesh.gz`, pairing the full exhibition label wall (up to 8) with up to 4 dossier cards. `08 · Free Review` extends in a single column (up to 15 cards, extended stats without tooltip definitions, subtle "Not medical advice" badges on health-cued cards, and "Note for the next AI"). `09 · Your New World` adopts rounded micro-cards with bilingual form labels.
- Deduplicated the Memory Space hero headline, replaced the count bar with real local stats, removed the 12-month swimlane and pin/note/collapse toolbar in favor of a directly readable vertical timeline, and upgraded Extended Stats `?` icons to instant body-portal tooltips.
- Moved Free Review to staggered Batch-1 concurrency over redacted digest text with a shared AIMD adaptive concurrency gate, allowing evidence-backed mood/state/health guesses with clear disclaimers. Fixed sequential post-task ticket overwrites and slow `503` retries on single-slot hosts.

## 0.9.19 — 2026.12.28

- Fixed incomplete backdrops and off-screen scroll positioning on Memory Space detail modals and Your New World detail drawers by mounting them (and the Share drawer) via body portals with full light/dark CSS variables, scroll lock, Escape closing, and focus restore.
- Upgraded Memory Space mainlines into a 12-month color-coded swimlane overview plus horizontal clickable milestone track cards (click a bar to jump, click a node to expand its quote). Synced across the `02 · Memory Space` share image and offline HTML export.
- Replaced overlapping vertical circle dots in the AI Letter TOC with a slim 2px horizontal reading progress bar and wrapping numbered capsule pills (`1..N`).
- Added 10 smooth random pointer animations to the "Gifts from AI with this letter" pointer (orbit, double click with ripple, wobble, gift pop, shy dodge, sparkle draw, nod, bounce, halo pulse, figure-8) with checkpoint/end transition handoff and `prefers-reduced-motion` support.

## 0.9.18 — 2026.12.27

- Removed the outer double rings from the portrait emblem, re-framed to `viewBox="104 158 1000 1000"`, balanced sizes across hero, cover, share footer, and offline HTML headers, and regenerated `icon-180.png`.
- Updated Magpie sidebar icons (`page/icon.svg`, `ui/icon.svg`) to the new ringless portrait silhouette.
- Upgraded author-owned code license from MITNC-1.0 to MITNC-1.1 (`LicenseRef-MITNC-1.1`). Prior Apache-2.0 contributions and CC BY 4.0 Lens assets remain unchanged.

## 0.9.17 — 2026.12.25

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

- Share card 06 (AI Letter) now renders the full letter body, P.S. with the breathing vertical caret, the "Gifts from AI with this letter" heading, rounded pointer icon, and numbered gift cards.
- Share card 07 (Self-Portrait) now displays both the 2-column placard wall and up to 4 lower dossier cards together; share card 04 (AI Performance) adds a curated Reflection quote bookmark card.
- Removed the Concise/Full toggle from advanced share options in favor of a single unified long-image format, and added a 3-step horizontal stepper style plus sticky filter bars for Your New World.

## 0.9.14 — 2026.12.25

- Added a local stats strip to 01 Memory Space (longest thread, top tool, peak month) with hover tooltips explaining methodology.
- Added source badges (This review / Example) and a clickable "Details →" slide-over drawer to Your New World cards showing overview, scenario, usage, prompt, effect, compatibility, and source.
- Upgraded share images: added an "AI Debrief" badge and optional 1-line "AI Estimate" strip on the cover, rhythm pills on Memory Space, a 4-card cap for fallback Self-Portrait dossier cards with a crisp 2-column placard grid, and bilingual kind labels on Your New World.

## 0.9.13 — 2026.12.25

- Aligned the default share deck order with plugin chapters: Overview → Memory Space → Your Usage → AI Performance → Society → AI Letter → Self-Portrait → Free Review → Your New World.
- Added the "Gifts from AI with this letter" header and a subtle rounded pointer icon in the AI Letter gifts section.
- Refined Your New World labels to "Scenario", "How to use", and "Effect" alongside bilingual Chinese kind labels.

## 0.9.12 — 2026.12.25

- Expanded Free Review capacity: prompt guidance allows up to 15 artifact cards when supported by real material (ceiling, not a quota), and share long-image pagination extends vertically to up to 5 cards per page without breaking layout.
- Added the open `extraStats` JSON schema and card rendering: the plugin displays `Local` / `AI Estimate` badges with hover `?` methodology tooltips, while share images omit definition notes; legacy reviews remain fully compatible.

## 0.9.11 — 2026.12.25

- Share panel polish: shortened the header to "Share This Review", removed the redundant subtitle, added primary button styling for the save action, and displayed the live card count in the Chinese save button.
- Visual and copy refinement: added a subtle breathing vertical caret at the end of the AI letter P.S., removed the rounded left-border crescent on gift popovers, and updated "How to try" to "How to use".

## 0.9.10 — 2026.12.24 · Mneme Pro

- Visual polish and cleanup: removed the leftover subtitle line in the `03 · Letter from AI` invite state and pruned 3 unused CSS rule blocks; fixed 10 rounded-corner left-border crescent artifacts across the plugin UI, share cards, modal quote blocks, and offline HTML export by squaring the accented left edge.

## 0.9.9 — 2026.12.24 · Mneme Pro

- Reduced visual clutter in the review reader: removed the trailing metadata line on the `03 · Letter from AI` header and trimmed extra step subtitle separators; hid the `View full summary ↓` and `View coverage ↓` hints on the cover card (clicking the card still silently toggles the full summary); fixed the stray default button border on the modal dimension label; and styled `How it came about` as a matching soft card.

## 0.9.8 — 2026.12.24 · Mneme Pro

- Harmonized Melete emblem proportions across the plugin UI, share deck, and offline HTML export: the hero emblem now fills its `72px` slot (`52px` on narrow screens) instead of rendering at `44px` inside `76px`, the review cover emblem grew from `46px` to `54px`, the share footer emblem slimmed from `54px` to `48px`, and the offline HTML header mark rose from `38px` to `46px` with a calmer ink tint.

## 0.9.7 — 2026.12.24 · Mneme Pro

- Refined the Melete emblem with a clean hand-drawn vector master (strictly concentric double rings, smooth Bézier curves, transparent `currentColor` for light/dark adaptation), updating `icon-180.png`, the plugin UI, and offline HTML export while removing jagged edges and trimming ~20 KB from inline SVG assets.

## 0.9.6 — 2026.12.24 · Mneme Pro

- Introduced the new Melete emblem (a monochrome contemplative profile inspired by the CC0 sculpture *Female Figure with Crane and Squirrel*), synced across the plugin UI, transparent `icon-180.png`, share-deck cover, and offline HTML export with automatic light/dark adaptation.
- Review Records now opens on `01 Memory Space` by default (falling back to `02 Collaboration` when no memory data or local skeleton is available).
- Memory Space caps are raised to 4 main threads (up to 8 beats each), 8 side drawers, 10 scraps, and 6 open ends while keeping the rule of only writing what is genuinely present.
- Drawers and scraps now share clean equal-height clickable cards with a subtle chevron, opening a detail modal with full quotes, sources, and local pin/hide/note actions.
- Removed thick single-side rounded "crescent" borders across plugin and offline HTML cards in favor of uniform 1px borders; fixed narrow-screen header overflow in offline HTML; Free Review cards share a unified base surface with a restrained 4-hue accent cycle, and the prompt adds a minimal "write like a real person" cue.

## 0.9.5 — 2026.12.23 · Mneme Pro

- Review Records has five steps. Memory Space organizes main threads, side projects, scraps, and loose ends, with local pinning, hiding, and notes.
- Collaboration cards lead with a judgment and open to sources and analysis. A two-column gap can be filled from existing evidence when there is enough material, without another model call.
- Letter from AI can draw on the full review or public records. The rail holds source notes and outline gifts that follow the light or dark theme. You can also draft a letter for an existing review.
- Self-portrait opens with a point-cloud sketch stand and short placards, followed by a dossier with judgments, mechanisms, suggestions, and limits. Free Review follows the active palette, and Taste Profile, AI Sketch, and Memo appear under All.
- Share-image sets run to nine pages and offline HTML uses a static five-step layout. Public exports filter private memory when Self-observation is off. All nine READMEs reflect this edition.

## 0.9.0 — 2026.12.21 · Prisma Max

- With enough material, Free Review aims for 6–9 cards in Balanced mode and 8–12 in Flagship mode. Masonry uses measured card heights and reflows when you expand, filter, or resize.
- Added an independent Self-Portrait seat (separate from the ordinary card quota): draws 2 optional creative directions per review with reduced repeat weight for recent forms, supports an optional sanitized static SVG vignette (gracefully keeping prose if rejected), and an optional note for later (saved strictly as part of the issue with a manual Copy button, never auto-injected into future prompts).
- Added a verified model colophon at the foot of the Self-Portrait, stamped by the host from actual response or host-selected metadata, distinguishing collaborator vs reviewer-only roles and listing recorded participants. Turning off verified sources during export hides model, provider, host, and participant details.
- Added an independent Memo seat (optional 0–1 closing slip, separate from the card quota): focuses on a single concrete moment distinct from ordinary note cards, with an expandable moment quote in the interactive view.
- Fixed colophon text alignment, duplicate quotation marks on evidence chips, and duplicate signoff labels; synced release fallback labels and README edition headers.

## 0.7.1 — 2026.12.21 · Prisma Max

- Home’s More section starts collapsed. Expand it to choose a free reflection mode using two pill buttons. Your choice is saved automatically.
- The four main tabs stay in place as you switch pages. The review date picker and Share & Export sit in the same navbar and move to the next row in narrow panels.

## 0.7.0 — 2026.12.21 · Prisma Max

- Fixed share PNG export stitching multiple pages into fewer ultra-tall strips: each visible share page now exports as its own crisp PNG so image count matches page count.
- Added 9 new official Kaleidoscope artifacts with editorial Light/Dark styling and zero-JS offline HTML export: ingredients label, cutout/punch-hole, borrowed applause (SOLO + defence), end credits, domino chain, volvelle lexicon, cross-turn echo, erasure poem, and collaboration weather map.
- Flattened Home "More" (removed nested "Advanced" accordion) and added a Free reflection creation mode toggle: Balanced (~25% custom artifacts) or Flagship curation (~25–50% custom artifacts).
- Prioritized counterintuitive, strongly evidenced moments, enforced honest "no record after this" gaps, and added pre-output SVG quality and contrast normalization.

## 0.6.0 — 2026.12.20 · Prisma Max

- Breaking change: Because this release slims down legacy pre-Prisma UI rendering branches (`!modern`, `self_letter` fallback), the edition moves from `Pro` to **`Melete 2026.12.20 · Prisma Max`**. Starting here, Prisma Pro is the baseline format. Existing files are never auto-deleted and never crash the list—opening one shows a gentle notice to regenerate or delete. Export any older review to offline HTML or PNG before upgrading if you want to keep its legacy layout.
- Share card 3-layer separation: When `shareMoment` is present, concise long-image cards omit redundant `eventTitle`, keeping **Title → Takeaway → Verbatim moment** without repeating quotes; prompts instruct `shareLine` not to re-quote `shareMoment` and trim redundant "User replied" prefixes.
- Plain-language moment tags (9 languages): Updated to "What you said", "What AI did", "What went out", "What you wrote", and "From the chat".
- Privacy bar fix: Prevented the Share panel "Expand" button from wrapping vertically next to long privacy notices.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Self-observation envelope: adds a subtle "Click to open" hint with gentle wax-seal hover feedback when a letter is ready, and removes the redundant top-bar "New World ↗" shortcut.
- Review pacing & domain voices: caps each domain view at 4 cards with a collapsible full archive below; direction pills filter across archived cards and badges show subtle lens-shape tags. Replaced the single noun-label title template with varied 4–16 CJK-char (or equivalent) pacing, allowed occasional candid notes on H cost/blind-spot cards and caring-blunt framing inside the sealed I domain, shifted domain A to plain-language evidence auditing (reviewer model shown inside expanded details), and localized per-domain side-rail headings (including "Hold the applause" on positive AI findings).
- Free reflection (Kaleidoscope) fixes & variety: fixed vertical row overlap (`box-sizing: border-box` + removed `height: 100%`), balanced 12-column rows to eliminate orphan holes, switched flip cards to Grid stacking so tall text never clips, stabilized state keys when filtering, narrowed prompt menus to a drawn subset targeting 4–6 cards, and added auto-laid-out `flow` diagrams with centered rows and edge-label pills.
- README cleanup: simplified language notes to simply state nine languages across all READMEs without singling out Korean.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Upgraded Free reflection into **Prisma Pro interactive kaleidoscope**: candid partner voice, pinned baseline card (taste, preferences, how you decide), blind-box 3-way layout persisted per review (Editorial / Bento / Masonry), plus interactive mindmap, state meters, before/after layout mock, 3D flip card, spectrum ruler, dot matrix, split bar, checklist pills, expandable timeline, quote stamp, notes, and sanitized static-SVG custom diagrams (no scripts, no external URLs, graceful fallback).
- Slimmed the review cover to 10 single-focus non-antithetical structures (book title, user quote, open question, single image, etc.), with the concise 2–3 sentence overview tucked inside a collapsible toggle.
- Switched to a single-version, quote-rich public input: uses only redacted events and curated short quotes from the three public domains (H/A/S), never Self-Observation. Public exports still keep Free reflection with a transparent reminder that short public quotes may appear.
- Moved **Enable AI free reflection** from Home → More → Advanced into **Settings** with an `i` privacy note; offline HTML and share PNGs render interactive cards as static expanded infographics (up to 4 full-card pages). Legacy `blocks` reviews remain fully compatible.

## 0.4.0 — 2026.12.20

- Added Free reflection as a scrollable sibling tab after Self-observation, generated in the same single review run with an optional grounded profile card while preserving Magpie’s isolated DSH/Codex read boundaries; on by default and toggleable in More → Advanced, leaving no blank page when off or failed.
- Updated share postcards and offline HTML: localized "Me and AI…" cover headlines with timezone-fixed creation dates (preserved on re-export), Free reflection from page 2 (up to 4 pages) ahead of standard cards, and a single localized melete-skill footer at the bottom of the final page (with a GitHub link in HTML).
- Free reflection exports in full when it fits. Beyond four pages, the export prioritizes complete passages selected by the AI. HTML includes Self-observation by default. Turn it off to keep a Free reflection based on public cards.
- License switch & notices: Melete author-owned code switched from Apache-2.0 to MITNC-1.0 (custom source-available license); prior external contributions and earlier releases retain Apache-2.0, Lens remains CC BY 4.0, and NOTICE now accurately attributes bundled React (MIT) and background photos.

## 0.3.8 — 2026.12.20
- Share long images no longer repeat the event title in dual-title cards, interior page numbers no longer overlap the sun/moon emblem, and extra-tall exports split safely into parts to avoid blank canvases or oversized uploads. Detailed offline HTML now preserves paragraph breaks in dual-title cards and localizes H/A/S domain headings across all 9 languages. Settings now shows English-only release notes when English is selected.
## 0.3.7 — 2026.12.20
- On the home screen, Start review and More now stack at the same width. Expanding More keeps the start button in place, and date and model panels fit narrow sidebars. Offline HTML reports wrap long headings and tabs on small screens. Navigation no longer covers section headings after a jump.
## 0.3.6 — 2026.12.16
- Review cards now carry two titles: `eventTitle` keeps the original event sentence, while `title` is a “[degree/quality] + [role/type]” judgment that may describe character, psychology, or a stable type, within the bounds of evidence. `body` is assembled by code as eventTitle, a blank line, then the analysis; both title and body are checked, a bad title pair gets one card-level repair, and the event title is never substituted for the judgment. Existing reviews are unchanged and still readable.
- Completed progress steps now show a green check, the active step shows a writing-pen cue. The setup area matches the range/model selectors; expanded More fills the right column when there is room and stretches to the same height. The cross-card previous/next pager is gone.
- A single verified quotation is now enough for an event-level card; frequency or trend claims still prefer multiple sources. Prompts ask to cover every direction with even one solid clue.
- DSH no longer repeats the host on AI-performance cards and reads a reply's model from its own message source, so the actual model (for example `codex/gpt-6-luna`) is shown instead of “model unconfirmed”. AGY gets the same identity display; Magpie keeps its multi-source summary.
- Method cards give How to try the visual priority, add a concrete example for judging the result, and drop time estimates. The library stays at 28 methods.
- Long-image sharing, Markdown, JSON, and detailed HTML use the same title pair and the same opening paragraph. A real review generated at 00:28 passed: all 10 cards had a separate eventTitle, 10/10 bodies began with it verbatim, and all titles were type judgments. Existing reviews were left alone.
## 0.3.5 — 2026.12.16
- Progress now uses a green check for completed sources and a writing-pen cue for the active one. The setup area matches the selectors, expanded More fills the space beside it when one-column width allows, and the cross-card pager is gone.
- Method cards give How to try the visual priority, include an example for judging the result, and no longer show time estimates.
- Observation cards now show an evidence-based judgment above the original event and its analysis. Both titles are retained in saved reviews and exports.
- The share panel now exports one long PNG, keeps evidence in the detailed HTML, and drops the contradictory privacy promise. Review cards show a short “View basis” link; Settings exposes share defaults. Your New World can follow a chosen review, save methods, and show model-suggested GitHub/community methods from that review.
## 0.3.4 — 2026.12.15
- Fix the "view original context" button on a card evidence so it opens the matching passage, and restore the missing citation-link and page-turner styling in the public plugin builds.
## 0.3.3 — 2026.12.15
- Review cards now open with a clear judgment instead of repeating the event; the concrete event becomes the first sentence of the body. A card expands in place to show why it happens, the evidence, and the full detail; the side drawer, footer citations/marks, and the crescent side accent are gone.
- The home page drops the Voices heading so the quotes start higher and fill the space; the Tools & environment appendix now sits just above the coverage details.
- Judgment labels and direction criteria now read in plain language ("What supports the judgment" / "Another explanation"); prompts ask for a neutral stance but an explicit conclusion when the evidence warrants it, and name AI the way the output language normally does.
- The waiting page now refreshes every 0.4 seconds, distinguishes scanning from reading, shows the active source-agent phase and per-source status, and labels organizing, synthesis, polishing, and saving.
- The homepage voices board now shows AI and friend cards in a near-even mix. The extra subtitle and add-card form are gone, and the cards fill the available height on wide screens.
- Time and model capsules now line up at the same width, all eight civilization compasses are more ornate, and dragging the top title area moves the DSH window again.
- Show live reading progress while local records are read. The count comes from local code and adds no model calls.
- Merge signed-in plugin providers from Magpie’s `plugin-providers.json` into the summary provider list alongside `providers.json`.
## 0.3.2 — 2026.12.12
- After interrupting a debrief, the panel reliably follows the next review you start.
- You can now interrupt a running debrief without saving a partial review and start again right away. When a debrief fails, safe diagnostic details (failing stage, HTTP status, or error code) appear under the friendly error message.
- On the home page, figures turn and flee as you follow them, then ease back when the pointer moves away.
- Thanks to @Clever530 for the original debrief cancellation and diagnostics implementation and tests.
## 0.3.1 — 2026.12.10
- Review references are checked against their source text before saving. The in-app changelog uses English if the selected translation is unavailable.
- Ensure the local exports directory exists before revealing or opening it, falling back to the exports directory if a target file was moved or removed.
- Add complete Korean (`한국어`) support across the interface, sidebar entry (`복기`), review prompts, 16-method catalog, offline interactive HTML export, and all 62 Voices entries.
- Add 9-language built-in changelogs (`CHANGELOG.md` + `changelog/<lang>.md`) that automatically match your active plugin language and fall back to English.
- Smooth the Sun/Moon sky orbit into a continuous arc with horizon fade-in/out, eliminating noon/midnight jumps and 6:00/18:00 hard cuts.
- Speed up review generation with memory-only short evidence references (`[E01]` + short anchor verification, backward compatible), shared prefix ordering across the three public domains for provider Prefix Cache (keeping Self-observation strictly user-only), and local incremental session digest caching (cleared on Delete All).
## 0.3.0 — 2026.12.09 Kairos Pro
- Review one selected source or combine DSH and Codex with isolated source reading and source-linked citations.
- Streamline the home screen with an interactive Time Capsule, Model Capsule for switching the summary provider, and the eight-civilization "Entering Time-Space" transition.
- Unify sharing and export into a single panel with "Export detailed interactive HTML", default-on Self-observation checkbox, and cross-platform folder reveal on Windows, macOS, and Linux.
- Quiet the background and align the default 75/25 Random civilization theme, three-layer About display, and built-in Changelog reader.
