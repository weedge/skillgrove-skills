---
name: og-image
description: Create Open Graph social preview images (1200x630 PNG) for a website's pages in the site's own brand, and add the og:image / twitter:image meta tags. Use when the user asks for an OG image, social card, link preview image, share image, Twitter/X card, or why their links show no picture when shared.
---

# OG Image

Make the picture that appears when a page's link is shared (Slack, X, LinkedIn, iMessage, Discord…): one 1200x630 PNG per important page, rendered from HTML in the site's brand, plus the meta tags that point to it.

## 1. Collect what you need (look before you ask)

- **Pages**: which pages get an image. Default: the home page plus each top-level page type (docs, blog post, pricing). If there are many similar pages (blog posts), make one per page only if the user asks; otherwise one image per section.
- **Text per image**: the page's `<title>` (without the " — Site name" suffix) and its meta description, or frontmatter `title` / `description`. Shorten to a title of at most ~60 characters and a description of at most ~110. Never invent claims, numbers or features that the page doesn't state.
- **Brand**: the logo file (prefer SVG, else a PNG at least 128 px tall), the main brand colour (CSS variables, Tailwind config, theme file, or the logo's colour), light or dark look of the site, and local font files if the site self-hosts its fonts.
- **Domain**: the production domain to print in the image and to build absolute URLs (`og:image` must be an absolute `https://` URL). Look in the config, `package.json` `homepage`, `CNAME`, or README.

Ask the user once, in a single short message, only for what you couldn't find (usually the production domain).

## 2. Pick a template

Copy one of these into an `og-src/` working folder at the project root, one HTML file per image (`og-src/home.html`, `og-src/docs.html`…):

| Template                  | Use for                                                      |
| ------------------------- | ------------------------------------------------------------ |
| `templates/classic.html`  | Default. Docs, blog posts, most pages. Dark or light         |
| `templates/centered.html` | Home page or a short slogan                                  |
| `templates/split.html`    | Only when there is a **real** product screenshot in the repo |

Use one template (and the same colours) for the whole site so the images read as a set; at most two.

Fill in the copy:

- Replace every `{{…}}` placeholder. `{{LOGO_PATH}}` and `{{SCREENSHOT_PATH}}` are paths **relative to the HTML file** (e.g. `../public/logo.svg`).
- Set `--bg`, `--fg`, `--muted`, `--accent` to the brand. Check contrast: title on background at least 4.5:1. A dark background with the brand colour as accent is the safest choice; if the site is light, a light template with dark text works too.
- Fonts: only system fonts or font files that exist locally (`@font-face { src: url('../fonts/Inter.woff2') }`). Never link to Google Fonts or any URL: rendering runs offline.
- Don't add stock photos, fake UI, badges like "#1 on…" or user counts.

## 3. Render

From the project root, for each file:

```bash
bash <skill-dir>/scripts/render-html.sh og-src/home.html public/og/home.png 1200 630
```

`<skill-dir>` is the folder this SKILL.md is in. Put the PNGs in the folder the site serves as static files (`public/`, `static/`, the site root…) under `og/`. The script finds Chrome, Edge, Brave or Chromium and prints the pixel size; it must say `1200 x 630`. If no browser is found, tell the user what to install and stop.

## 4. Check every image

Open each PNG and look at it (if you can view images). Fix and re-render until all of these hold:

- [ ] No red outline. A red outline means the text didn't fit: shorten the text, don't shrink it further.
- [ ] Title readable at thumbnail size (~400 px wide): at least ~48 px tall letters in the 1200 px image, at most 3 lines.
- [ ] Nothing important within 60 px of the edges (some apps crop the sides).
- [ ] The logo loaded (no empty space where it should be) and isn't stretched.
- [ ] Colours match the site; text contrast is clearly sufficient.
- [ ] File size under 1 MB (ideally under 300 KB). Large files usually mean a photo or heavy gradient; simplify the background.

## 5. Add the meta tags

Every page that has an image needs, in its `<head>` (absolute URLs):

```html
<meta property="og:image" content="https://example.com/og/home.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Short description of what the image shows" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://example.com/og/home.png" />
```

Also make sure `og:title`, `og:description` and `og:url` exist. Use the project's existing mechanism instead of hand-editing generated HTML: see `reference/frameworks.md` for Next.js, Astro, Nuxt, SvelteKit, Hugo, Jekyll and plain HTML. Change only the tags; don't restructure the head.

## 6. Hand over

Tell the user:

- which images you made (paths) and which pages use them;
- that `og-src/` holds the editable sources (re-render with the same command after edits), and whether to keep or delete it;
- how to check after deploying: open the page URL in a link preview checker or paste it into a private chat; social apps cache previews for days, so a changed image may need the platform's "refresh" or a new file name (e.g. `home-v2.png`).
