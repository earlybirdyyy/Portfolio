# Design

## About scene handoff timing — 2026-10-28

Business text now starts fading in across source frames 44–56, overlapping the end of the engineering fade at frame 48 so there is no empty text interval. The first business bullet follows that same frame-based fade; the remaining bullets reveal at 45–50% and 53.5–58.5% scroll progress. Caption synchronization still follows actual decoded frames and reverses with scrolling.

## About connecting statement split — 2026-10-28

On wide desktop frames, the final Both, together scene places its heading in the left text column and its paragraph in the right text column, with the figures between them. The paragraph retains Space Grotesk at the existing 16px enhanced-scene size and reveals from 92–99% scene progress with a 12px rise and fade. Reverse scrolling reverses that reveal. Tablet and phone compositions keep the statement grouped for readability; static and reduced-motion layouts show the full paragraph immediately.

## About scene refinements — 2026-10-28

Both, together now uses the same brand crimson as the engineering and business headings. The connecting statement ends with "Together, they shape how I build AI automated workflows." The client-region bullet reads "Worked with US, UK, Canadian, and Australian clients". The portrait stage grows 20% from 70svh to 84svh, preserving its aspect ratio and capped on short desktop frames to stay below navigation. Its vertical center now uses the complete stage height; phone static layouts remain constrained to the available width.

## About credential bullets — 2026-10-28

Engineer by Training and Wired to Grow Businesses use brand crimson #C91D2B. Their paragraphs are replaced with semantic lists using the credentials and experience supplied by Earl. Engineering has two bullets; business has three. Bullets rise 12px and fade in sequentially over the existing reversible scene progress, remaining visible once revealed until their scene exits. Engineering reveals at 1.5–6.5% and 11–17%; business reveals at 55–60%, 63.5–68.5%, and 72–77%. The footage still controls which scene is visible. Static and reduced-motion layouts show all five bullets immediately. The accessible transcript retains both complete lists.

## About workflow galleries — 2026-10-28

Car rental operations presents its existing three booking workflow screenshots. Lead generation and enrichment presents its n8n workflow and actual Google Sheets output. ScrollCraft is mounted only around the About experience section, using the existing unchanged runtime. Each project stage stays below navigation while screenshots slide upward through a contained 1.7-ratio frame. The copy and case-study links stay readable throughout. Each additional screenshot earns 0.65 viewport heights of scroll travel, with opening and ending holds; reverse scrolling retraces the sequence. Transforms settle over 75ms on the About page's existing animation loop. Images preload within 600px of the project, preserving full screenshots without cropping. Reduced motion, missing JavaScript/runtime, or a screen too short for the stage displays every screenshot in a static gallery. Resize, font loading, and certificate expansion refresh the gallery geometry. Homepage animations remain independent.

## About footage update — 2026-10-27

Latest replacement: `Untitled design (2).mp4`, with the same duration, resolution, and frame sampling. The scene media height is 70svh (70% of the visible viewport), retaining 9:16 proportions. Phones use the existing stacked fallback when that larger portrait and readable copy cannot fit in the pinned frame.

Current footage replacement: `black rotate.mp4`, 720 × 1280 at 24 fps, approximately 4.04 seconds. The existing 97 desktop and 49 mobile frame sets are regenerated from this source.

The About scene uses the supplied `Untitled design (1).mp4`: 2160 × 3840, approximately 4.04 seconds, with the faceted A already behind both figures on black. Deliver 97 desktop frames at 720 × 1280 and 49 mobile frames at 360 × 640, sampled at 24 fps without interpolating frames. The original full composition is retained; lighten blending merges its black background into the page. Posters and reduced-motion stills use the same footage. The removed introduction stays removed, and the opening scene is visible immediately without its former introductory wipe. Existing captions, cache limits, and reversible timing remain in use.

## Direction

Dark technical portfolio with a metallic matte crimson accent, restrained glow, and diagram-like workflow visuals.

## Existing system

- Typography: Space Grotesk for page text and headings; JetBrains Mono for technical labels.
- Base colors: `--background: 220 20% 7%`, `--foreground: 210 20% 92%`, `--primary: 355 75% 45%` in `style.css`.
- Borders and surfaces: `--border: 220 14% 18%`, `--surface: 220 16% 12%`.
- Motion: short, subtle reveals and red connection signals. Honor `prefers-reduced-motion`.

## Hero and header

- Automation ERA uses the supplied crimson and slate SVG icon beside a small stacked wordmark: Automation above ERA. Preserve the icon proportions and original artwork.
- The signature hero places a compact rotating role label above a dominant off-white/crimson headline. Desktop copy sits beside the full portrait, with a subdued faceted brand mark and three circuit traces behind the portrait.
- The lower quarter of the portrait fades into the near-black canvas. Its centered name/tagline sits over the folded arms with no visible border, a light feathered 2px background blur, and a subtle radial darkening around the text; client-attributed results form a compact strip below.
- Phones show role, headline, copy, buttons, portrait/name, then results in readable rows. The portrait image stays at most 420px tall with its source proportions preserved.
- Copy enters with a 12px fade stagger; portrait and symbol enter together over 900ms. Role changes every three seconds and circuit signals repeat every six seconds. Both pause offscreen or in hidden tabs; reduced motion is static.

## Tech Stack map

- The central circuit connects Automation, AI, Development, Workspace, and CRM.
- All 20 tool cards share one size at a given breakpoint. Desktop cards are compact enough for the heading, chip, and all groups to appear together in a 1280 × 720 viewport.
- On desktop, each category displays its tools in one horizontal row; the card width responds to the available space. Narrower layouts may wrap to preserve readable names.
- Left-side category rows and labels align toward the chip, mirroring the right-side categories.
- Desktop uses a three-column map with CRM centered below. Tablet and phone layouts retain their responsive grouping for readable labels.
- Keep actual tool logos, labels, and red connection animations when adjusting the map.
- The desktop map now assembles on a reversible pinned scroll timeline: chip first, outward wires, branches, then tool boxes. Hold the completed map before unpinning; retain the heading below navigation throughout.
- Use the supplied faceted Automation ERA A at the center of the chip. Start with its package and physical pins only: the radial traces and terminals are hidden, then draw outward before the longer category connections grow. Reverse scrolling retracts them completely.
- Below 1024px, keep the chip above one category at a time. Use centered two-column tool grids, retract each scene before the next and hold CRM at the end.
- Reduced motion, JavaScript failure and insufficient screen height show a readable static map without extra scroll space. Focus selects the corresponding readable frame.
- Isolate SVG stroke progress and outer tool arrival transforms from hover transforms on the inner content. Stop runtime work offscreen and in hidden tabs.

## Selected Work

- Square cards form a shallow deck: the current project is in front, its immediate previous neighbor peeks out lower left, and its next neighbor peeks out lower right.
- Phone cards use the available height to keep their descriptions and case study links readable.
- Scroll and the existing numbered controls select the project. Side cards stay inert and hidden from assistive technology until selected.
- Transitions use transform and opacity; reduced motion changes positions immediately.

## Project Library

- On devices with a precise hover pointer and at least two columns, the hovered project scales to 105%. Other projects stay at 100%, and the hovered card returns to 100% when hover ends.
- Grid positions stay fixed. Outer columns expand inward, and reduced motion removes the resizing transition.

## About page

- `about.html` introduces Earl's engineering and business perspectives through his supplied 4.04-second rotation video. Preserve the grey studio background, source proportions and both figures' full framing.
- About uses the brand kit's near-black `#0E1115`, crimson `#C91D2B`, off-white `#E7EBEF` and Space Grotesk. The existing logo and stacked wordmark remain intact. JetBrains Mono is limited to scene position metadata.
- The engineer-facing first quarter gives way to the rotation, completed at 55% scene progress. Hold the business-facing view until 85%, then reveal how both perspectives combine. Captions follow the rendered frame, including when decoding falls behind.
- The stage uses three viewport heights of desktop travel and two on tall phones, below the navigation. Short phones, reduced motion, unavailable libraries or failed frame loading use readable stacked stills instead.
- Desktop frames retain 720 × 1280 source resolution; phones use 49 frames at 360 × 640. Compressed sequences load in the background, with bounded decoded caches of 24 and 12 frames respectively.
- Credentials are native expandable lists grouped by existing issuer. Experience uses the three established case studies, real screenshots and client-attributed evidence.
- Scope all new styling and motion to About. Lenis, GSAP and ScrollTrigger load only on this page.

## Change history

2026-10-27 — added the separate About page and its reversible video scene, static fallbacks, training credentials and applied experience.

2026-10-14 — compacted the desktop Tech Stack map to fit one preview frame.
2026-10-14 — placed each desktop tool category in one horizontal row.
2026-10-14 — aligned the Automation and Development categories toward the central chip.
2026-10-18 — arranged Selected Work as a layered deck with visible neighboring cards.
2026-10-18 — added smooth 120% / 80% hover emphasis to Project Library cards.
2026-10-18 — reduced Project Library hover emphasis to 105% / 95%.
2026-10-18 — removed shrinking from unhighlighted Project Library cards.
