# Where head tags live, by framework

| Framework            | Shared tags                                                                               | Per-page title / description                           | Sitemap                                               |
| -------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------- |
| Plain HTML           | each page's `<head>` (or a shared include)                                                | the page itself                                        | hand-written `sitemap.xml` + `robots.txt`             |
| Astro                | the layout's `<head>` (often `src/layouts/*.astro` or an SEO component)                   | props or frontmatter passed to the layout              | `@astrojs/sitemap` (needs `site` in `astro.config.*`) |
| Next.js App Router   | `app/layout.tsx` `metadata` (with `metadataBase`)                                         | `export const metadata` / `generateMetadata` per route | `app/sitemap.ts`, `app/robots.ts`                     |
| Next.js Pages Router | `pages/_document.tsx` / `_app.tsx` / a `<SEO>` component with `next/head`                 | `next/head` in each page                               | `next-sitemap` or a generated file in `public/`       |
| Nuxt                 | `app.head` in `nuxt.config` / `useHead` in `app.vue`                                      | `useSeoMeta` in each page                              | `@nuxtjs/sitemap`                                     |
| SvelteKit            | `src/app.html` and the root `+layout.svelte`                                              | `<svelte:head>` in each `+page.svelte`                 | a `sitemap.xml/+server.ts` route                      |
| Hugo                 | `layouts/partials/head.html` (`_internal/opengraph.html`, `_internal/twitter_cards.html`) | front matter `title`, `description`                    | built in (`baseURL` must be set)                      |
| Jekyll               | `_includes/head.html`, `jekyll-seo-tag`                                                   | front matter                                           | `jekyll-sitemap`                                      |
| Eleventy             | the base layout                                                                           | front matter / data files                              | a `sitemap.njk` template                              |
| VitePress            | `head` in `.vitepress/config`                                                             | frontmatter `title`, `description`                     | `sitemap.hostname` in config                          |
| Docusaurus           | `themeConfig.metadata`, `themeConfig.image`                                               | front matter `title`, `description`, `image`           | `@docusaurus/plugin-sitemap` (in the classic preset)  |

Minimal set for every public page:

```html
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Page title · Site</title>
    <meta name="description" content="One or two sentences about this page." />
    <link rel="canonical" href="https://example.com/page/" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://example.com/page/" />
    <meta property="og:title" content="Page title · Site" />
    <meta property="og:description" content="One or two sentences about this page." />
    <meta property="og:image" content="https://example.com/og/page.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
  </head>
</html>
```

`robots.txt` for a public site:

```
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```
