# Adding the social image tags, by framework

Use the project's own way of setting `<head>` tags. Image URLs must be absolute (`https://…`). Replace `https://example.com` with the production domain.

## Plain HTML / static sites

Edit each page's `<head>`:

```html
<meta property="og:title" content="Page title" />
<meta property="og:description" content="Page description" />
<meta property="og:url" content="https://example.com/docs/" />
<meta property="og:image" content="https://example.com/og/docs.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Getting started with Example" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://example.com/og/docs.png" />
```

If pages share a header include/partial, add the tags there with per-page values.

## Next.js (App Router)

Either put the PNG next to the route as `opengraph-image.png` (and `twitter-image.png`) in `app/<route>/` — Next adds the tags and sizes automatically — or set it in `metadata`:

```ts
export const metadata = {
  metadataBase: new URL('https://example.com'),
  openGraph: { images: [{ url: '/og/docs.png', width: 1200, height: 630, alt: 'Getting started with Example' }] },
  twitter: { card: 'summary_large_image', images: ['/og/docs.png'] },
};
```

`metadataBase` (usually in the root `layout.tsx`) turns relative URLs into absolute ones.

## Next.js (Pages Router)

In the page or a shared `<SEO>` component, inside `next/head`, add the HTML tags above with absolute URLs.

## Astro

In the shared layout's `<head>`, take the image as a prop:

```astro
---
const { ogImage = '/og/home.png' } = Astro.props;
const image = new URL(ogImage, Astro.site);
---

<meta property="og:image" content={image} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content={image} />
```

`site` must be set in `astro.config.*`. If the project uses an SEO component (astro-seo, a theme's `Metadata`), pass the image through it instead.

## Nuxt

```ts
useSeoMeta({
  ogImage: 'https://example.com/og/docs.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
  twitterImage: 'https://example.com/og/docs.png',
});
```

## SvelteKit

In `+page.svelte` (or the layout):

```svelte
<svelte:head>
  <meta property="og:image" content="https://example.com/og/docs.png" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
```

## Hugo

Put the PNGs in `static/og/`. Set `images = ["og/docs.png"]` in the page front matter; the built-in `opengraph` and `twitter_cards` partials (`{{ template "_internal/opengraph.html" . }}`) turn it into tags. Make sure `baseURL` is the production URL.

## Jekyll

With `jekyll-seo-tag`, set `image: /og/docs.png` in the page front matter (and `url:` in `_config.yml`).

## VitePress / Docusaurus

- VitePress: `head` in `.vitepress/config` or `transformPageData` for per-page images.
- Docusaurus: `themeConfig.image` for the default, `image:` in a doc's front matter per page.
