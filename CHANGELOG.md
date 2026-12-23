# Changelog

## 1.0.2 (2026-12-22)
- Colours: the animated headlines on Home, About and Work, and the grey letter-by-letter text on Home, now follow the colour variables `--colors--first-color` and `--colors--fourth-color`. Before, the animations had the original colours written in, so the text kept the old colour after a change.
- Colours: every colour variable is set once, in `:root` at the top of `src/styles/template.css`; the same values were repeated further down, so a change at the top did not reach every screen size.
- Node.js 24 works without a warning; Node.js 22 needs 22.23.4 or newer, as Astro 7 asks.

## 1.0.1 (2026-11-14)
- Speed, no visible change: the six Work cards on /work now carry the responsive copies (`srcset`) with the same `sizes` value the original gives its other Work cards, instead of always loading the 2400 px file; the Work page's preload uses the same set. /work on phones: Lighthouse performance 85 → 94.
- Speed, no visible change: the home page's cursor image trail (60 small tiles, about 10% of the screen wide) uses the `sizes` value the original already gives some of its tiles, so browsers pick the 500/800 px copies instead of 1200 px files. Home on desktop: Lighthouse performance 85 → 98. Every page type now scores 92 to 100 in all four categories, mobile and desktop.

## 1.0.0 (2026-11-14)
- First release: Astro 7 conversion of the Nuvin Webflow template (pages, sections, styles and interactions as in the live original).
- Pages: Home, About, Work, 6 project pages, Licensing, Style Guide and 404.
- Placeholder content: example.com email, placeholder phone, neutral names; no Webflow badge or credits.
- Speed (invisible): re-encoded videos with posters, lighter image copies, measured sizes, preloaded first-screen image, inlined CSS, deferred runtime.
