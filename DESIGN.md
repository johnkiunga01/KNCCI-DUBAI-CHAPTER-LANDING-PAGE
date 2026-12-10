# Kenya Pavilion Dubai design system

Carbon-style geometry (from the supplied IBM DESIGN.md) applied to the existing Pavilion palette. All tokens live at the top of `src/styles/site.css`; it is the only page stylesheet (plus `icons.css`).

## Colour roles (palette unchanged)
- Primary / interactive: `#00643e`, hover `#075538`. The only interactive colour: buttons, links, active nav underline, focus ring.
- Dark surface: `#132c21` for the topbar, home hero, closing bands and footer.
- Ink `#18241e`, body `#4c5953`, mute `#64716a`.
- Canvas `#ffffff`, canvas-soft `#f2f6f3` (alternate bands, inputs), canvas-mid `#e3ebe5`, hairline `#d3ddd6`.

## Type
IBM Plex Sans, self-hosted (300/400/600, OFL in `public/fonts/IBMPlexSans-OFL.txt`).
Display 300 only: 54/64 home hero, 47/56 page hero, 32/40 section heads, 20/28 card titles at 400. Body 18/28 lead, 16/24 default, 14/20 secondary. Labels 12/16 at 600 with 0.32px tracking. No negative tracking anywhere.

## Geometry
- 4px base grid: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Radius 4px on every button, card, input, tag and image frame. No pill shapes.
- Elevation by 1px hairline only. No shadows.
- Container 1312px; gutters 16px (mobile) and 32px (≥672px). Breakpoints 672 / 1056 / 1312.
- Sections 64 / 80 / 96px vertical rhythm; bands alternate canvas and canvas-soft.
- Header: 32px dark utility topbar plus 48px white nav bar with hairline bottom and a full-height primary "Register free" button.
- Buttons 48px tall, label left and arrow right.

## Components
Hero (`PageHero`, light, dark or text-only), `PhotoFeature` (7/5 split), `PhotoTile` (hairline card, optional image), `CtaBand` (dark closing band, optional side image), membership tiers (Prime is the polarity-flipped featured tier), Carbon data table, accordion FAQ, numbered link list and Carbon-style form fields (soft fill, bottom rule, 2px focus outline).

## Photography
`src/data/media.ts` holds every photograph. Each one is used in exactly one place on the site; cards that do not need a picture are text-only. Stock images come from Pexels (free licence) through the Pexels CDN at the width each slot needs; credits render automatically on /resources/. The KNCCI logo appears only in the footer.

## Motion
One-time 240ms reveal and 110ms hover transitions. Reduced motion disables all transitions and smooth scrolling.
