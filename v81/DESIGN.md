# Design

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

## Change history

2026-10-14 — compacted the desktop Tech Stack map to fit one preview frame.
2026-10-14 — placed each desktop tool category in one horizontal row.
2026-10-14 — aligned the Automation and Development categories toward the central chip.
2026-10-18 — arranged Selected Work as a layered deck with visible neighboring cards.
2026-10-18 — added smooth 120% / 80% hover emphasis to Project Library cards.
2026-10-18 — reduced Project Library hover emphasis to 105% / 95%.
2026-10-18 — removed shrinking from unhighlighted Project Library cards.
