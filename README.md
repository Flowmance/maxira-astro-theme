# Maxira: Astro theme

> **Free theme by [Flowmance](https://www.flowmance.com/?ref=github-maxira).** Use it for personal and commercial sites (see [LICENSE](LICENSE)). Live demo: https://maxira-astro.flowmance.com. More free and premium Astro themes, plus 1,000+ sections: [flowmance.com/astro-templates](https://www.flowmance.com/astro-templates?ref=github-maxira).

A bold creative-agency theme with an italic serif accent, a mono label face, case studies, pricing and rich scroll motion. Built with Astro 7, static output, no UI framework at runtime.

- **Live demo:** https://maxira-astro.flowmance.com
- **Made by:** Flowmance

## What's inside

- **Astro 7** (static output) with **TypeScript** and content collections (posts, projects).
- **GSAP 3** (with CustomEase) plays every animation from the design's own settings: load intros, scroll reveals, scroll-linked movement, hovers, dropdowns and the mobile menu.
- 19 pages: home, about, work, 6 case studies, blog with 4 posts, contact, style guide, licensing, changelog and 404.
- A full-screen menu, parallax project images, pricing cards, FAQ accordions and testimonial sliders.
- **Instrument Sans**, **Playfair Display**, **Geist Mono**, self-hosted through `@fontsource-variable/instrument-sans`, `@fontsource-variable/playfair-display`, `@fontsource-variable/geist-mono`.
- Lighthouse 95+ in all four categories on every page type, on phones and desktops.

## Requirements

- Node.js **22** (LTS): https://nodejs.org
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
| `npm run dev` | Starts the dev server at http://localhost:4321 |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves `dist/` locally to check the build |
| `npm run check` | Type-checks the project (`astro check`) |

## First things to change

1. **Your URL and name:** `src/theme.config.ts`
   - `siteUrl`: your live address, no trailing slash. Used for canonical links, Open Graph tags, `sitemap-index.xml` and `robots.txt`.
   - `siteName`: shown after each page title.
   - `description`: default meta description.
   - `buyUrl`: an optional purchase link for a demo; leave it empty for your own site.
2. **Navigation, footer and contact details:** `src/components/shared/` (`Nav.astro`, `Footer.astro`). The demo uses `hello@example.com`, placeholder phone numbers and root-domain social links.
3. **Logo and favicon:** the logo images are in `public/assets/images/` and used in the shared components; the favicon and touch icon are set in `src/data/site.json`.
4. **Forms:** forms show the design's success message without a server. To receive submissions, set the form's `action` to your form service's endpoint (Formspree, Basin, Netlify Forms or similar); the script posts the form there.

## Pages

| Page | URL | File |
|---|---|---|
| Home | `/` | `src/pages/index.astro` |
| Page not found | `/404` | `src/pages/404.astro` |
| About | `/about` | `src/pages/about.astro` |
| Blog | `/blog` | `src/pages/blog.astro` |
| Contact | `/contact` | `src/pages/contact.astro` |
| Changelog | `/template-info/changelog` | `src/pages/template-info/changelog.astro` |
| Licensing | `/template-info/licensing` | `src/pages/template-info/licensing.astro` |
| Style Guide | `/template-info/style-guide` | `src/pages/template-info/style-guide.astro` |
| Work | `/work` | `src/pages/work.astro` |
| Posts (one page per entry) | `/post/<file name>` | `src/pages/post/[slug].astro` + `src/content/posts/` |
| Projects (one page per entry) | `/project/<file name>` | `src/pages/project/[slug].astro` + `src/content/projects/` |

Delete the pages you don't need and remove their links from the shared navigation and footer.

## Editing content

### Posts
One Markdown file per entry in `src/content/posts/`. The file name is the URL (`5-proven-strategies-to-boost-your-online-presence-and-drive-real-results.md` → `/post/5-proven-strategies-to-boost-your-online-presence-and-drive-real-results`).

- Front matter: `title`, `order` (lower comes first in lists), `dataText`, `dataText2`, `image`. The Markdown body is the article.
- Images are objects with `src`, `srcset`, `sizes` and `alt` (paths in `public/`).
- `cards` holds the crop each list shows, `cardText` short texts a list shows (for example a date in another format), `related` the entries listed on the page (file names; empty = the next ones in order).
- To add an entry, copy a file, rename it and change the values. Set `draft: true` to hide one.

### Projects
One Markdown file per entry in `src/content/projects/`. The file name is the URL (`bold-moves.md` → `/project/bold-moves`).

- Front matter: `title`, `order` (lower comes first in lists), `image`, `p`, `p2`, `image2`, `image3`. The Markdown body is the article.
- Images are objects with `src`, `srcset`, `sizes` and `alt` (paths in `public/`).
- `cards` holds the crop each list shows, `cardText` short texts a list shows (for example a date in another format), `related` the entries listed on the page (file names; empty = the next ones in order).
- To add an entry, copy a file, rename it and change the values. Set `draft: true` to hide one.

### Page text
Each page is built from section components in `src/components/sections/<page>/` (one file per section, plain HTML inside). Edit the text there. Lists of entries are in `src/components/cms/` (the markup of one card, repeated for each entry).

### Images
Files live in `public/assets/`. Images come in several widths (`-500`, `-800`, `-1080`, `-1600`, `-2000`); replace each width with the same file name, or change the `src` and `srcset` in the component.

### Colours and fonts
All colours, sizes and spacing are in `src/styles/template.css` (the design's own stylesheet); theme additions are in `src/styles/theme.css`. Fonts are set in `src/styles/fonts.ts`.

## Animations

- Each page's animation settings are in `src/data/ix/<page>.json`. `src/scripts/ix2.ts` play them with GSAP; `src/scripts/wf-ui.ts` runs the navigation bar, dropdowns, slider; `src/scripts/main.ts` starts everything after the first paint.
- Animated elements are matched by their `data-w-id` attributes and class names. Keep those when you edit a section, or the animation for that element stops.
- Elements that animate in on load stay hidden until the scripts are ready, so nothing flashes. If a script fails, they show after 4 seconds.

## Speed

The theme scores 95+ in all four Lighthouse categories on every page type (mobile and desktop) without changing the design: measured image `sizes`, lazy loading below the first screen, preloaded fonts, inlined CSS, and each page carries only its own animation data. If you add a page with a big first-screen image, pass it to `Layout` as `preloadImages`. Measure on a real host (HTTP/2 with compression); a plain local server scores lower on mobile.

## Deploy

Run `npm run build` and publish the `dist/` folder. Set `siteUrl` in `src/theme.config.ts` first.

- **Vercel:** import the project (framework preset "Astro"). Build command `npm run build`, output directory `dist`. Node.js 22.x.
- **Netlify:** new site from Git. Build command `npm run build`, publish directory `dist`. Set the `NODE_VERSION` environment variable to `22`.
- **Cloudflare Pages:** framework preset "Astro". Build command `npm run build`, output directory `dist`. Set the `NODE_VERSION` environment variable to `22`.
- **Any static host:** upload the contents of `dist/`. The site uses folder URLs (`/about/index.html`), and `dist/404.html` is the not-found page.

## Credits and licences

- Instrument Sans, Playfair Display, Geist Mono: SIL Open Font License 1.1, self-hosted through Fontsource.
- GSAP: free "Standard" licence (commercial use allowed), installed from npm.
- Check, pause and play icons: our own SVGs (replace the design's Icons8 files; check and play pixel-checked, pause identical at full size).
- Client logos are placeholders: replace them with your own.
- Photos: see the Licensing page of the theme for the sources.
- Theme licence: see `LICENSE`.
