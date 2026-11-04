# пе: 1aeroclubspb.ru — tandem jump booking demo

Mode: build
Stack: static HTML/CSS/vanilla JS demo in `aeroclub-demo/` (index.html, certificates.html, styles.css, i18n.js, i18n.js.js). Adapted from the Struq Next.js + Tailwind v4 stack assumption — the installed project decided otherwise, so the build runs on hand-written CSS tokens instead of `@theme`.

## MATERIALS

Have: live site https://1aeroclubspb.ru (Bitrix CMS — copy, prices, cert conditions, FAQ, booking constraints), the demo in `aeroclub-demo/`, the client brief (transparency-gap hypothesis, A/B test plan).
Missing: real SVG logo files (site ships PNG), real photography/video, real quotes and numbers beyond the drafted stats (10 000+ jumps / 15+ years / 3 airfields).
References: 1aeroclubspb.ru itself; the internal review-derived pain map (booking opacity, post-payment silence, hidden limits).

## BRAND

Name: 1 Аэроклуб СПб (Гатчинский аэроклуб ДОСААФ).
Logo: PNG set from the live site (logo.png, logo2.png, footerLogo.png); no SVG. A provisional wordmark from the display face is planned to `brand/mark.svg`; replace with the brand file when available.
Voice: third-person club voice; no first-person claims attributed to real people; drafted copy listed under ASSUMPTIONS.

## CONCEPT

Idea: the drop is the promise; the paperwork is the villain.
Tension: convince the first-time jumper / gift buyer that the process is safe and controlled (weight, weather, aerodrome, certificate conditions); never signal the club as a faceless aggregator.
Motif: the trajectory — one SVG arc drawn through the page carrying the flight idea across hero → booking → process → conditions → certificate.

## SYSTEM

Niche: buyer = first-time jumper (18+) / gift recipient; genre = Campaign (jump-sale landing) · preset **Precision (custom C: aviation)** — S7 pairing, light-first.
Type: display **Sora** (300, Google Fonts) + text **Instrument Sans** (400, 1rem). Pairing **S7** (product, precise, technical). Display clamp `clamp(2.5rem, 1rem + 6vw, 7rem)`, leading 1.0, tracking -0.025em, hero max-width 18ch; h2 300 / -0.015 / 1.08; body 1rem / 1.6; eyebrow Instrument Sans 500, 0.75rem, tracking 0.12em; numerals Sora 300 tabular.
Signature move: **cropped display** — one hero display line deliberately cut by the canvas edge, the rest implied.
Hero entrance: **declared fallback `line-rise-hero`** (masked line rise) over the live jump video band.
Palette: light-first — surface-0 #F4F6F7, surface-1 #E9EEF0, surface-2 #DDE4E8, surface-3 #CFD9DE; ink #10151A, ink-muted #4C5A64, ink-faint #93A1AA (non-text only); accent #1D4E89 (aviation blue), line rgb(16 21 26 / 0.10). Radius scale A — base 10px, card 12px, pill 999px; circles for numerals/status. Dark theme: `[data-theme="dark"]` — #0B1014 ladder, ink #E7EDF1, accent #4C8DD6.
Hero band: video + dark scrim with hero-scoped light ink tokens (theme-independent) for legibility.
Icons: inline stroke SVGs, one family, ink-colored, non-emoji (Struq Icons default adapted to static demo).
Imagery: tonal gradient placeholder frames; declared ratios 2–3; grain planned.
Scroll: Lenis 0.08 planned; demo deviation — native scroll, CSS-only motion.
Motion: baseline; deviation: masked line rise on hero (CSS), weight-in is the backup signature, no Lenis in static build.

## PLAN

Pages: `/` (hero + booking widget + process steps + conditions + ghost marquee + certs teaser + footer), `/certificates` (certs grid, checkout, success/status tracker).
Arc (home): hero [drop → cropped line] → empathy block (transparency gap) → solution (booking widget → process → conditions) → ghost marquee (flight phrases) → proof/CTA (certificate) → footer.
Reveals: hero masked line rise; section reveals (opacity + y) per scroll-reveals; ghost marquee drift. **Phase 5 complete: all scroll-reveals implemented via IntersectionObserver (threshold 0.12), noscript fallback added.**
Showpieces: hero cropped display (primary), ghost marquee of altitude phrases (secondary, aria-hidden).
Copy budget: running copy drafted in demo; real copy pending.
Assets to produce: jump photography (subject, grade, ratio); SVG logo; jump video frames for the masked-typo media move (pending — declared fallback = cropped display stands).

## ASSUMPTIONS

- The live site is the "before" and the demo is the "after" — confirmed by the user on 2026-10-31.
- Demo is a static multi-page prototype; production target remains the Bitrix site with new booking/checkout flows.
- Stats (10 000+ jumps, 15+ years, 3 airfields) are from the site's own materials, not invented.
- Prices, conditions and cert terms are taken from the live site as of the session.

## LOG

- 2026-10-31 — Struq invoked for the aeroclub demo build; stack adapted to static HTML/CSS.
- 2026-10-31 — User confirmed: https://1aeroclubspb.ru is the old site; we are improving it (demo = new version).
- 2026-10-31 — Phase 5 build (this build): demo moved onto the Struq Dark Cinematic system (S5 tokens): palette (#0C0B0A ladder, ink #EFEBE4, accent #FF5C28, radius 4), type Newsreader + Manrope, hero masked-line rise + cropped second line, Google Fonts loaded.
- 2026-10-31 — Phase 5 build (this build): header refined — nav as eyebrow uppercase labels with underline hover, lang switcher as segmented pill, phone as accent pill.
- 2026-10-31 — Phase 5 build (this build): second showpiece added — ghost marquee (`text-ghost`, phrases «4000 М», «55 СЕК», «10 000+», «НЕБО»), aria-hidden, drift animation.
- 2026-10-31 — Phase 5 build (final pass): scroll-reveals implemented (CSS `.reveal`/`.in`, IntersectionObserver threshold 0.12, noscript fallback) on all sections of `/` and `/certificates`.
- 2026-10-31 — Phase 5 build (final pass): background jump video wired into hero — `<video class="hero__bg">` (autoplay, muted, loop, playsinline, poster `https://1aeroclubspb.ru/video1.jpg`) with source `https://1aeroclubspb.ru/video1.webm`; reduced-motion hides video; live-site assets verified 200 OK.
- 2026-10-31 — Phase 5 build (final pass): hero background video REMOVED per client feedback ("фон там лишний") — hero returns to gradient-only background; video layer dropped cleanly.
- 2026-10-31 — Phase 5 build (follow-up): client clarified — video should NOT have been deleted, only text legibility over video. Restored `<video class="hero__bg">` + added `.hero__scrim` gradient overlay (z-index under content, above video) for text contrast; reduced-motion hides video.
- 2026-10-31 — Phase 5 build (follow-up): dark/light theme implemented — `[data-theme="light"]` token overrides (warm paper surfaces, dark ink, deeper accent), toggle button (sun/moon) in header of both pages, JS persistence via localStorage + prefers-color-scheme.
- 2026-10-31 — Phase 5 build (follow-up): mobile version polished — hero padding/stats/CTA column adjustments, booking/checkout padding, conditions 1col, reduced-motion marquee pause.
- 2026-10-31 — Phase 5 build (follow-up): hero display size reduced — `clamp(2.75rem, 1.2rem + 6.5vw, 8rem)` (was `clamp(3.25rem, 1.4rem + 7.8vw, 9rem)`) per client feedback ("слишком огромный текст").
- 2026-10-31 — Preset switch (client: "не нравится цвета и шрифт и формы"): direction C — Precision / S7 Sora + Instrument Sans, light-first cool aviation palette, aviation blue #1D4E89, radius 2px; dark theme retained via `[data-theme="dark"]`; hero video band keeps theme-independent light ink; theme default now light.
- 2026-10-31 — Mobile + overlap fixes: step numbers moved from absolute overlay into flow (44px badge above title); hero h1 line-height 1.06, cropped line 1.18em; decorative hero circles removed (they painted above the video); cache-busting `styles.css?v=3` / `i18n.js?v=3`; mobile pass — compact header with phone hidden ≤620, hero padding 4rem, stats 2-col grid, full-width CTAs, 44px chips, 1-col checkout/certs, smaller ghost marquee.
- 2026-11-01 — Header/mobile nav: burger `#nav-toggle` on both pages (≤900px), slide-down panel `.site-header.open .site-nav`, phone hidden ≤620, compact ≤420; JS toggle with `aria-expanded`, close on link click / outside click / Escape / resize >900. SVG `stroke-width` attributes corrected (HTML lowercases camelCase).
- 2026-11-01 — Booking date field replaced by a shadcn-style Date Picker (Popover + Calendar) implemented in vanilla JS: outline trigger with calendar icon, `data-empty` muted state, month navigation (past months clamped), Monday-first grid, disabled past days, today ring, selected accent cell, presets Today / Tomorrow / Weekend, roving arrow-key focus, Escape/outside close, localized RU/EN/ZH month names and value format. Hidden `#field-date` keeps the price calc (`weekend = 13 500 ₽`) intact. Cache-busting bumped to `?v=4`.
- 2026-11-01 — Header wrap fix + rounding scale A (client: «текст переносит на новую строчку», «не нравятся острые углы»): `white-space: nowrap` on nav links, logo, lang trigger, phone and stat numbers; new compact breakpoint ≤1260px (nav 0.6875rem / tracking 0.06em, tighter gaps, smaller phone); burger moved to ≤1024px (was 900) because the RU nav physically needs ~1000px. Radius tokens: base 10px, card 12px, pill 999px; cards/panels 12px, buttons/chips/badges/phone/lang trigger 999px, inputs/toggles 10px, step numbers / success icon / status dots / calendar days / condition markers → circles.
- 2026-11-01 — Fix: certificates hero uses `.hero--plain` (no video) with regular ink tokens — the shared `.hero` light tokens had made its h1/lead invisible on the light background.
- 2026-11-01 — Language switcher rebuilt as a DropdownMenu pattern: trigger (globe + current code + chevron), popover with Русский / English / 中文, check icon + accent on active, `role="menu"` / `menuitemradio` + `aria-checked`, arrow/Home/End navigation, Escape/outside close; `setLang` syncs trigger label and aria state. Cache `?v=8`.
- 2026-11-01 — Certificates page rebuilt from the live site content: 12 real certificates (id 13, 60–69, 3465) with local optimized photos (`img/cert-*.jpg`, 760×570), filter chips (all / tandem / solo / kids / video / vip), per-card validity / airfield / price, working checkout (summary + validation + success panel + reset), notice block. Hero CTA reduced to a single «Выбрать сертификат» — the duplicate «Записаться на прыжок» block removed per client feedback.
- 2026-11-01 — New prices page `prices.html` from `/tseny/`: hero, sticky section sub-nav (services / weight / media / rental / rigging), 6 service cards, weight surcharge table, photo & video cards, gear rental table (11 rows), rigging table (6 rows), CTA panel. Real prices (tandem 13 000 / 13 500 ₽, «Знакомство с небом» 35 100 ₽, media 2 500 / 7 500 ₽, weight +1 000 ₽ per 10 kg from 80 kg).
- 2026-11-01 — Cross-page nav wired: `Цены` → `prices.html`, `О нас` → `index.html#conditions`, `Контакты` → `#contacts`, `aria-current="page"` on the active page; RU/EN/ZH dictionary extended for all new prices/certs UI; cache bumped to `?v=9` on all three pages. Fixes: cert media modifier (`cert-card__media--img`) so photos fill the 4:3 frame and badges anchor inside the card; featured price-card description contrast.

## VERIFY

Server: static demo served (local server, port 8123) — all assets 200 OK, including the 12 local certificate photos.
Validation (2026-11-01): HTML parse OK (index, certificates, prices), inline JS syntax OK on all three pages, `i18n.js` OK, CSS braces balanced, all three pages + styles + i18n + cert images 200 OK.
Behaviour (jsdom smoke, `smoke-all.js`): certificates — 12 cards, filters, select → summary, submit → success panel, reset, language menu + EN label, theme toggle; prices — 6 service cards, 5 weight rows, 2 media cards, 11 rental rows, 6 rigging rows, 5 sub-nav links, `aria-current`, ZH switch, theme toggle; index — nav links to prices/certs, hero video, date picker. No runtime errors.
Viewports: 1440 / 768 / 390 screenshots checked for certificates (hero, 12-card grid, steps, checkout) and prices (hero, cards, tables, CTA) — light and dark themes verified.
Motion: hero masked-line rise (CSS, prefers-reduced-motion respected), hero bg video (muted loop, scrim overlay, reduced-motion hides), ghost marquee drift, scroll reveals, theme transitions — all CSS/JS, no external libs.
Score: n/a (static demo; award scoring reserved for the production build).
Open: client review of the rebuilt certificates and prices pages.

## CLOSE

Phase 5/6 outcome (2026-10-31): BUILD COMPLETE — all planned Struq showpieces shipped in the static demo (Precision / S7 Sora + Instrument Sans, light-first aviation palette, cropped display hero, ghost marquee, header refinement, scroll reveals, theme system, mobile). VERIFY — static checks passed; visual screenshot pass blocked by tooling; awarded score not applicable to static prototype.
Hero media: background jump video integrated (`/video1.webm` + poster from live site; video = tandem jump footage, 4000 m, instructor; `.hero__scrim` gradient overlay for text legibility).
Theme: light (default) / dark (`[data-theme="dark"]`).
Gate: client feedback pending — "Veto anything? If you have a logo, photos or real numbers, send them now."
