#!/usr/bin/env node
// Audits the <head> of every HTML page in a folder (a static site, or a framework's build
// output) for the tags search engines and link previews need, and checks robots.txt and
// sitemap.xml. Prints a Markdown report; exits 1 if any page has an error.
//
// Usage: node audit-meta.mjs <site-or-build-dir> [--base https://example.com] [--json]
// Node 18+, no dependencies. Regex-based: it reads the HTML as written, it doesn't run JS.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--base');
const base = args.includes('--base') ? args[args.indexOf('--base') + 1].replace(/\/$/, '') : '';
if (!dir || !existsSync(dir)) {
  console.error('Usage: node audit-meta.mjs <site-or-build-dir> [--base https://example.com] [--json]');
  process.exit(2);
}

const SKIP = new Set(['node_modules', '.git', '.next', '.astro', '.svelte-kit', '.nuxt']);
const files = [];
(function walk(d) {
  for (const name of readdirSync(d)) {
    if (SKIP.has(name)) continue;
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) files.push(p);
  }
})(dir);

const attr = (tag, name) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? (m[2] ?? m[3] ?? m[4] ?? '').trim() : null;
};
const decode = (s) =>
  s
    ?.replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

function metas(head) {
  const out = {};
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (attr(tag, 'property') ?? attr(tag, 'name') ?? '').toLowerCase();
    if (key && !(key in out)) out[key] = decode(attr(tag, 'content'));
    if (attr(tag, 'charset')) out.charset = attr(tag, 'charset');
  }
  return out;
}
function links(head) {
  return (head.match(/<link\b[^>]*>/gi) ?? []).map((tag) => ({
    rel: (attr(tag, 'rel') ?? '').toLowerCase(),
    href: attr(tag, 'href'),
  }));
}
const isAbsolute = (u) => /^https?:\/\//i.test(u ?? '');
const urlFor = (file) => {
  let path = '/' + relative(dir, file).split(sep).join('/');
  path = path.replace(/index\.html$/, '').replace(/\.html$/, '');
  return path;
};

const pages = files.map((file) => {
  const html = readFileSync(file, 'utf8');
  const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? html;
  const m = metas(head);
  const l = links(head);
  const title = decode((/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(head) ?? [])[1]);
  const h1s = (html.match(/<h1\b/gi) ?? []).length;
  const lang = attr((/<html\b[^>]*>/i.exec(html) ?? [''])[0], 'lang');
  const canonical = l.find((x) => x.rel === 'canonical')?.href ?? null;
  const noindex = /noindex/i.test(m.robots ?? '');
  const redirect = /http-equiv\s*=\s*["']?refresh/i.test(head);
  // Error pages (404, 500) only need a title and a language.
  const errorPage = /(^|\/)(404|500)(\.html|\/index\.html)$/.test(relative(dir, file).split(sep).join('/'));
  const issues = [];
  const err = (msg) => issues.push({ level: 'error', msg });
  const warn = (msg) => issues.push({ level: 'warn', msg });

  if (errorPage) {
    if (!title) err('missing <title>');
    if (!lang) err('missing <html lang>');
  } else if (!redirect) {
    if (!title) err('missing <title>');
    else if (title.length > 60) warn(`<title> is ${title.length} chars (aim for at most 60)`);
    else if (title.length < 10) warn(`<title> is only ${title.length} chars`);
    if (!m.description) err('missing meta description');
    else if (m.description.length > 160) warn(`meta description is ${m.description.length} chars (aim for 50-160)`);
    else if (m.description.length < 50) warn(`meta description is only ${m.description.length} chars (aim for 50-160)`);
    if (!lang) err('missing <html lang>');
    if (!m.viewport) err('missing meta viewport');
    if (!m.charset && !/http-equiv\s*=\s*["']?content-type/i.test(head)) warn('missing <meta charset>');
    if (!canonical) warn('missing <link rel="canonical">');
    else if (!isAbsolute(canonical)) err(`canonical is not an absolute URL: ${canonical}`);
    else if (base && !canonical.startsWith(base)) warn(`canonical points to another site: ${canonical}`);
    if (h1s === 0) warn('no <h1>');
    if (h1s > 1) warn(`${h1s} <h1> elements (use one)`);
    if (!m['og:title']) warn('missing og:title');
    if (!m['og:description']) warn('missing og:description');
    if (!m['og:image']) warn('missing og:image (no picture when shared)');
    else if (!isAbsolute(m['og:image'])) err(`og:image must be an absolute URL: ${m['og:image']}`);
    if (m['og:url'] && !isAbsolute(m['og:url'])) err(`og:url must be an absolute URL: ${m['og:url']}`);
    if (!m['twitter:card']) warn('missing twitter:card');
    if (!l.some((x) => x.rel.split(/\s+/).includes('icon'))) warn('no <link rel="icon">');
    if (noindex) warn('page is set to noindex (fine for private pages, wrong for public ones)');
  }
  return {
    file: relative(dir, file).split(sep).join('/'),
    url: urlFor(file),
    title,
    description: m.description,
    noindex,
    errorPage,
    issues,
  };
});

// Duplicates across pages are a site-level problem search engines dislike.
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const p of pages) if (p[key] && !p.errorPage) seen.set(p[key], [...(seen.get(p[key]) ?? []), p]);
  for (const [, group] of seen)
    if (group.length > 1)
      for (const p of group)
        p.issues.push({
          level: 'warn',
          msg: `same ${key} as ${group
            .filter((g) => g !== p)
            .map((g) => g.url)
            .join(', ')}`,
        });
}

const site = [];
const robots = join(dir, 'robots.txt');
if (!existsSync(robots)) site.push({ level: 'warn', msg: 'no robots.txt' });
else {
  const txt = readFileSync(robots, 'utf8');
  if (/^\s*disallow:\s*\/\s*$/im.test(txt))
    site.push({ level: 'error', msg: 'robots.txt disallows the whole site (Disallow: /)' });
  if (!/^\s*sitemap:/im.test(txt)) site.push({ level: 'warn', msg: 'robots.txt has no Sitemap: line' });
}
const sitemaps = readdirSync(dir).filter((n) => /^sitemap.*\.xml$/.test(n));
if (!sitemaps.length) site.push({ level: 'warn', msg: 'no sitemap.xml' });
else {
  const xml = sitemaps.map((n) => readFileSync(join(dir, n), 'utf8')).join('\n');
  // Compare paths with and without a trailing slash: sites differ in which they use.
  const listed = (url) => {
    const path = url.replace(/\/$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(path ? `${path}\\/?</loc>` : `://[^/<]+\\/?</loc>`).test(xml);
  };
  for (const p of pages.filter((p) => !p.noindex && !p.errorPage))
    if (!listed(p.url)) p.issues.push({ level: 'warn', msg: 'not listed in the sitemap' });
}

if (args.includes('--json')) {
  console.log(JSON.stringify({ site, pages }, null, 2));
} else {
  const errors =
    pages.reduce((n, p) => n + p.issues.filter((i) => i.level === 'error').length, 0) +
    site.filter((i) => i.level === 'error').length;
  const warns =
    pages.reduce((n, p) => n + p.issues.filter((i) => i.level === 'warn').length, 0) +
    site.filter((i) => i.level === 'warn').length;
  console.log(`# Meta tags audit: ${pages.length} pages, ${errors} errors, ${warns} warnings\n`);
  if (site.length) {
    console.log('## Site');
    for (const i of site) console.log(`- ${i.level === 'error' ? '❌' : '⚠️'} ${i.msg}`);
    console.log();
  }
  for (const p of pages) {
    console.log(`## ${p.url}  (${p.file})`);
    if (!p.issues.length) console.log('- ✅ all checks pass');
    for (const i of p.issues) console.log(`- ${i.level === 'error' ? '❌' : '⚠️'} ${i.msg}`);
    console.log();
  }
  process.exitCode = errors ? 1 : 0;
}
