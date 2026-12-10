# Nuvin: Astro theme

> **Free theme by [Flowmance](https://www.flowmance.com/?ref=github-nuvin).** Use it for personal and commercial sites (see [LICENSE](LICENSE)). Live demo: https://nuvin-astro.flowmance.com. More free and premium Astro themes, plus 1,000+ sections: [flowmance.com/astro-templates](https://www.flowmance.com/astro-templates?ref=github-nuvin).

A refined agency theme with a calm grey palette: a split-text hero, a logo ticker, selected work, an awards list, testimonials and project case studies. Built with Astro 7, static output, no UI framework at runtime.

- **Live demo:** https://nuvin-astro.flowmance.com
- **Made by:** Flowmance

## What's inside

- **Astro 7** (static output) with **TypeScript**.
- **GSAP 3** (ScrollTrigger, SplitText, CustomEase) plays every animation of the original design: the hero text reveal, the logo ticker, scroll reveals, image parallax, hover cursors and the menu.
- **Fonts:** Inter, Playfair Display, Caveat (self-hosted; see Credits).
- 12 pages, Lighthouse 92 to 100 in all four categories on every page type, mobile and desktop.

## Requirements

- Node.js **22.12 or newer** (LTS recommended): https://nodejs.org
- npm (comes with Node)

## Get started

1. Unzip the download and open a terminal in the `theme` folder.
2. Install the packages:
   ```
   npm install
   ```
3. Start the dev server and open http://localhost:4321:
   ```
   npm run dev
   ```

On a Mac you can instead double-click `START.command` (the first time: right-click > Open). It installs the packages if needed and starts the dev server.

| Command | What it does |
|---|---|
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves `dist/` locally to check the build |
| `npm run check` | Type-checks the project (`astro check`) |

## First things to change

1. **Your URL and name:** `src/theme.config.ts`
   - `siteUrl`: your live address, no trailing slash. Used for canonical links, Open Graph tags and `sitemap-index.xml` (and update `public/robots.txt`).
   - `siteName`: shown after each page title. `homeTitle`: the home page's browser title.
   - `description`: default meta description.
   - `smoothScroll`: Lenis smooth wheel scrolling (off, as in the original design).
   - `buyUrl`: an optional purchase or "Get started" link for your own use (empty by default; no page uses it).
2. **Contact details and social links:** the footer section of each page and the about page. The demo uses `hello@example.com`, placeholder phone numbers and root-domain social links.
3. **Logo and favicon:** The "Nuvin°" wordmark is text in the navigation and footer markup. The favicon is `public/favicon.ico` (plus `/assets/images/logo-small.jpg`), the touch icon `/assets/images/logo.png`.
4. **Forms:** The newsletter / contact form in the footer. They show the original success message without a server. To receive submissions, set the form's `action` to your form service's endpoint (Formspree, Basin, Netlify Forms or similar).


## Pages

| Page | URL | File |
|---|---|---|
| Home | `/` | `src/pages/index.astro` |
| 404 | `any unknown URL` | `src/pages/404.astro` |
| About | `/about` | `src/pages/about.astro` |
| Work | `/work` | `src/pages/work.astro` |
| Project pages (6) | `/project/<name>` | `src/pages/project/*.astro` |
| Licensing | `/template-info/licensing` | `src/pages/template-info/licensing.astro` |
| Style Guide | `/template-info/style-guide` | `src/pages/template-info/style-guide.astro` |

Each page is built from section components in `src/components/sections/<page>/` (one file per section, the original HTML inside). The navigation and footer are part of each page's sections, so change a link in each page's components (search the `src/components/` folder for the text to find every copy). 

## Editing content

### Text, links and lists
Edit the text in the section components (`src/components/sections/<page>/`). Lists (projects, posts) are plain markup inside those components: to add an entry, copy a card and its page (e.g. `src/pages/template-info/style-guide.astro`), then change the text, images and link.

### Images and videos
Files live in `public/assets/`. Large images also have lighter `-m800.webp` / `-m1600.webp` / `-m1200.webp` copies used on smaller screens; replace them together with the original, or remove the `srcset`. Videos have a WebP poster (`-poster.webp`) in `public/assets/media/`.

### Video buttons
The play buttons that opened third-party videos in the original are placeholders (`href="#"`, same button and animation). To play your own video, add `data-video="<YouTube or MP4 URL>"` to the link; the theme's lightbox opens it.

### Colours and fonts
All colours, sizes and spacing are in `src/styles/template.css` (the original stylesheet, with its CSS variables near the top); small theme helpers are in `src/styles/theme.css`. Fontsource fonts are imported in `src/layouts/Layout.astro`; uploaded fonts are in `public/assets/fonts/` and declared in `template.css`.

## Animations

- Each page's animation settings are in `src/data/ix/<page>.json` (the original design's own timing, easing and trigger points). `src/scripts/ix2.ts` and `src/scripts/ix3.ts` play them with GSAP; `src/scripts/main.ts` handles the navbar, forms, videos and the lightbox.
- Animated elements are matched by their `data-w-id` attributes and class names. Keep those when you edit a section, or the animation for that element stops.
- Elements that animate in on load stay hidden until the scripts are ready, so nothing flashes. If a script fails, they show after 4 seconds.
- Visitors who prefer reduced motion get native scrolling.

## Speed

Every page type scores 92 to 100 in all four Lighthouse categories (mobile and desktop) without changing the design: videos load only near the screen and start with a poster, images have measured `sizes`, reserved space and lazy loading, the first-screen image is preloaded, uploaded fonts are WOFF2 where the licence allows, the stylesheet is inlined and the interaction runtime loads after the first paint. Measure on a real host (HTTP/2 with compression); a plain local server scores lower on mobile.

## Deploy

Run `npm run build` and publish the `dist/` folder. Set `siteUrl` in `src/theme.config.ts` first.

- **Vercel:** import the project (framework preset "Astro"). Build command `npm run build`, output directory `dist`. Node.js 22.x.
- **Netlify:** build command `npm run build`, publish directory `dist`. Set `NODE_VERSION` to `22`.
- **Cloudflare Pages:** framework preset "Astro". Build command `npm run build`, output directory `dist`. Set `NODE_VERSION` to `22`.
- **Any static host:** upload the contents of `dist/`. The site uses folder URLs (`/about/index.html`), and `dist/404.html` is the not-found page.

## Credits and licences

- Inter: SIL Open Font License 1.1
- Playfair Display: SIL Open Font License 1.1
- Caveat: SIL Open Font License 1.1
- Photos and videos: see the Licensing page (`/template-info/licensing`). Client logos and names are invented placeholders; replace them with your own.
- Icons are inline SVG or images made for this theme or from the original design; no Icons8 or other attribution-licence icons are included.
- GSAP: free "Standard" licence (commercial use allowed), installed from npm. lottie-web and Lenis: MIT, installed from npm.
- Theme licence: see `LICENSE`.
