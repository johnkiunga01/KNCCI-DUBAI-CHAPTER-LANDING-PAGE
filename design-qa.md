# Design and implementation QA — 8 October 2026

Result: local implementation passes the reviewed layout, content and interaction checks. Production hosting and live email delivery require staging verification.

## Visual target and evidence

Approved Chamber Editorial Penpot design, file 5bbb6147-2d0c-8081-8008-c0a9e11c3b79, page e765f790-79cf-800c-8008-c0c2546f91bb. Source previews are in ../kncci-design/handoff/previews. Website screenshots and paired comparisons are in qa/.

Reviewed paired evidence: compare-desktop-final.png, compare-intro-final.png, compare-mobile-prime-final.png and compare-mobile-journey-final.png. Source screenshots include editor chrome and canvas scaling; website screenshots use actual browser rendering. Desktop screenshot is 1425×1089 from a 1440×1100 CSS viewport, excluding scrollbar gutter. Comparisons preserve aspect ratio. Intro and mobile card crops isolate comparable regions. Fluid heights and native font rasterization are accepted differences, not a claim of pixel identity.

Georgia headlines, self-hosted Lato body, actual KNCCI logo and approved green/red/black/white identity are preserved. Three distinct editorial images are used in different sections. The desktop hero retains the approved composition and CTA hierarchy. Mobile tiers and five-stage infographic retain hierarchy with readable content. Terms remain complete, separated by clear dividers; footer carries verified brochure contact details.

## Corrections closed

- Intro image incorrectly inherited a 562px HTML height: now responsive 320×225 desktop with correct aspect ratio.
- Membership hierarchy and Prime actions: tier headings separated from promises, Basic white and Prime dark, actions aligned and stacked appropriately.
- Desktop hero action widths corrected; mobile header uses one coherent logo/name/menu row.
- Mobile icon-only back link now has an accessible name; quote error summary targets the service group.
- Client telephone validation aligns with server validation; input values survive network/server errors.
- Phosphor icons use an eight-icon font subset; redundant oversized hero assets removed.

## Browser checks

320, 390, 768, 1024 and 1440 CSS widths: no horizontal page overflow; all 19 benefits remain present. Five mobile form pages: one H1, labelled fields, no overflow. Desktop comparison, support, terms and form captures inspected. Mobile menu opens and closes; Escape returns focus to its toggle; navigation reaches the intended section. Empty Gold form shows linked summary and inline errors with focus on the summary. Gold success explicitly remains pending membership verification.

Quote Other service requires details. Invalid telephone returns a clear field error and preserves values. An actual local backend outage displayed Try again with entered values intact; retry after restart succeeded. All five branded email previews were inspected. Email text includes grouped answers, reference, timestamp and applicant Reply-To.

Latest refreshed preview console contained no errors or warnings. Both profile links use the same direct download URL. Native browser download was compared byte-for-byte with the newly supplied 10-page Recover-and-Protect-Your-Exports-When-Exporting-to-the-UAE.pdf; source, static build and cPanel package match. Original A5 remains branding reference.

## Automated checks and limits

Astro check: zero errors, warnings or hints. Static build: six pages. Content/form/PDF contracts pass. Local PHP validation and submission integration cover five request types, idempotency, altered duplicate payload, invalid email and cross-origin rejection. PHP syntax checks pass.

Reduced-motion CSS disables animations, transforms and smooth scrolling. Motion uses restrained hover and slow image/background changes; offscreen and hidden-page animation is paused. Dedicated screen-reader, actual 200% browser zoom and reduced-motion preference emulation were not performed. Text reflow was checked through narrow viewport testing. Core text/button/error color pairs satisfy AA contrast by calculation.

Production MySQL/PDO, host cron and real Resend acceptance/delivery remain untested until hosting credentials and the dedicated recipient/sender are configured. Local success confirms durable storage, not a delivered email. No live deployment or live emails occurred.
