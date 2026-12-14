# Tech Stack: chip-to-network scene

Approved scope: one existing section in the authorized v79 - Copy portfolio.

## Evidence and creative decisions

- User sequence: “The initial scene is a micro chip, then after scrolling, the wires will smoothly flow outwards then from those wires, the tech stack boxes will smoothly appear from those wires”.
- User selected: pinned, reversible desktop motion; pinned category scenes on phones.
- Assets: existing SVG microchip, all 20 real tool logos and labels in five categories. No new image generation or video.
- Visual direction: existing near-black, metallic matte crimson, Space Grotesk and JetBrains Mono. Restrained technical diagrams.
- Audience and purpose: prospective automation clients see the tools as a connected system.
- Ending: completed desktop map; CRM category held on phones, followed by the existing credentials section.
- Scope adaptation: this is one act within an existing page, not a whole-site rebuild. Preserve the page grammar, navigation, hero and ending. The whole-site four-device/fingerprint redesign does not apply to this isolated act.

## Feeling curve, then score

1. Curiosity: the detailed chip is alone beneath the readable heading.
2. Anticipation: wire tips grow out of its terminals under the visitor's scroll.
3. Recognition: branches reach tools and each logo box materializes from its endpoint.
4. Confidence: the finished network holds as a legible technical system.

Peak: “I scrolled and the chip built a connected network of tools around itself.”
Tell-someone sentence: “It's the portfolio where the tech stack grows out of a microchip as you scroll.”
Authored quiet: the first 10% introduces the chip; the last 15% holds the completed desktop map.

| Beat | Device | Progress |
|---|---|---|
| Chip | Pinned SVG stage | 0–10% |
| Connections | Measured SVG stroke growth with tip signals | 10–40% |
| Tools | Branch growth, small transform and opacity reveal | 35–85% |
| Resolve | Complete map, restrained live signals | 85–100% |

Below 1024px, use the same chip above one category at a time: connect, branch and reveal, hold, retract. Each category gets approximately .8 viewport heights of travel. CRM holds at the end. Reverse scroll reverses assembly. Short-height screens and reduced motion use the static readable map.

## Engineering and proof

- Copy scroll-craft runtime unchanged; mount only in this section. Do not import its global reset or typography.
- Keep original semantic labels/logos and measured SVG routes. Isolate entrance transforms from hover content transforms.
- Resize/font/orientation updates recalculate connections. The active playhead settles in about 200ms and pauses outside the section or hidden tabs.
- Native keyboard focus selects its readable category frame. No hover-only information.
- Preflight: Node and Chrome available. ffmpeg and generation key unavailable but unused by this SVG-only act. Bundled Playwright is used for checks rather than installing a local package.
- Evidence: desktop start, wire growth, partial tools, full map, reverse; all five phone category scenes; keyboard, resizing, reduced motion, no-JS and short-height fallback. Real phone testing is separate from browser emulation.

## Implementation record

- Existing standalone authorized copy retained; no Git branch or deployment introduced.
- Unchanged runtime hash matches the skill source. Global engine CSS is deliberately omitted to preserve the portfolio styling.
- Review caught short-height clipping at 390×640. Actual stage scroll height now determines whether pinning fits, rather than a fixed threshold alone.
- Review caught inconsistent px/vh track ownership on phones. Both author code and runtime now use the same 500vh track, and modest height-only toolbar resizes do not rebuild the layout. Large height changes and orientation changes still recalculate it.
- Native short entry reveals are retained for the normal-flow short-height fallback. Reduced motion cancels them.
- Automated checks cover intermediate states, reverse identity, 20 unchanged labels, all five phone categories, phone tool bounds, keyboard category selection, 768px tablet mode, 390×640 and landscape fallback, reduced motion, JavaScript disabled, offscreen runtime destruction, and existing Services/Selected Work setup.
- Final check: all listed browser assertions passed after the short-height and track-height fixes. Syntax checks passed; browser page-error list was empty. Desktop and phone intermediate screenshots were visually reviewed.
- Feel check: intended curiosity → anticipation → recognition → confidence. Observed chip solitude → outward route growth → staggered familiar logos → stable full map. A wire crossed the centered phone category title; its small opaque title backing now preserves readability. The resolved hold is deliberate, not a missing animation.
- Limit: real iOS/Android toolbar, touch physics and power-saving behavior were not tested on hardware. Desktop Chrome browser emulation supplied the phone evidence.
- Follow-up: user requested their A logo in the chip and a genuinely wire-free opening. The supplied logo replaces the interior cell grid; chip-local radial traces and their terminals now join the same reversible scroll timeline. The opening retains only the chip package and physical pins. Reduced motion still shows the completed static scene.
