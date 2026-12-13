---
name: meta-tags-audit
description: Audit every page of a website for the head tags search engines and link previews need (title, meta description, canonical, Open Graph, Twitter card, lang, viewport, favicon) plus robots.txt and sitemap.xml, then fix the problems in the project's source. Use when the user asks for an SEO check, a meta tags audit, why a page looks wrong in search results or when shared, or to prepare a site for launch.
---

# Meta Tags Audit

Find what is missing or wrong in every page's `<head>`, fix it where the project actually generates it, and prove the fix by re-running the audit.

## 1. Get HTML to audit

The audit reads finished HTML, so point it at what the browser receives:

- **Static site** (plain `.html` files): the folder that holds them.
- **Framework** (Astro, Next.js static export, Nuxt generate, SvelteKit static, Hugo, Jekyll, Eleventy, VitePress, Docusaurus…): run the project's build first and audit the output folder (`dist/`, `out/`, `build/`, `public/`, `_site/`, `.output/public/`). If the build fails or needs secrets, tell the user and audit the source templates by reading them instead.
- Pages rendered only on the server at request time (SSR) don't appear in a static build: read their layout code.

Find the production URL (config `site` / `baseURL` / `metadataBase`, `CNAME`, README, `package.json` `homepage`). Ask the user only if it's nowhere.

## 2. Run the audit

```bash
node <skill-dir>/scripts/audit-meta.mjs <output-folder> --base https://example.com
```

`<skill-dir>` is the folder this SKILL.md is in (Node 18+, no install). It prints a report per page: ❌ errors (broken for search or sharing) and ⚠️ warnings. Add `--json` for machine-readable output. It checks:

- `<title>` (present, 10-60 characters, unique) and meta description (present, 50-160 characters, unique)
- `<html lang>`, meta viewport and charset
- canonical (present, absolute, on this site)
- `og:title`, `og:description`, `og:image` (absolute URL), `og:url`, `twitter:card`
- one `<h1>` per page, a favicon link, accidental `noindex`
- `robots.txt` (not blocking everything, has a `Sitemap:` line) and every public page listed in `sitemap.xml`

Error pages (404/500) are only checked for a title and language.

## 3. Fix in the source, not in the output

Find where each tag comes from and change it there; editing generated HTML is undone by the next build.

- **Shared layout / head component**: most tags (lang, viewport, charset, canonical, OG, Twitter, favicon) belong in one place, with per-page values passed in.
- **Per-page values**: titles and descriptions come from each page's frontmatter, `metadata` export, `useSeoMeta`, or props. Write them for the reader:
  - title: what the page is, then the site name if it fits ("Getting started · tidy-env"), at most 60 characters;
  - description: one or two sentences, 50-160 characters, specific to that page, no keyword stuffing;
  - never invent features or claims the page doesn't make.
- **Canonical and og:url**: absolute URL of the page itself, built from the production base URL and the page path (with the site's trailing-slash style).
- **og:image**: if the site has no share images, point every page at one existing site-wide image (logo on a background is better than nothing) and tell the user; don't create images unless asked.
- **robots.txt / sitemap.xml**: use the framework's sitemap integration if it has one (`@astrojs/sitemap`, `next-sitemap` or `app/sitemap.ts`, `@nuxtjs/sitemap`, Hugo/Jekyll built-ins); for a plain static site write `sitemap.xml` and `robots.txt` by hand with the public pages.
- **Fix only what the audit flags** (and anything clearly broken you notice). Don't restructure layouts, rename routes or rewrite page content.

`reference/frameworks.md` shows where these live in common frameworks.

## 4. Re-run until clean

Rebuild if needed and run the audit again. Repeat until there are **no errors**; remaining warnings must each have a reason (for example, a deliberately `noindex` admin page, or a title that can't be shorter without losing meaning).

## 5. Hand over

Give the user a short before/after summary: the error and warning counts before and after, what you changed and where (files), and any warnings you left with the reason. Mention that search engines pick up changes on their next crawl, and link previews may be cached for days.
