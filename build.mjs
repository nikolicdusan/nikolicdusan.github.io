#!/usr/bin/env node
// Static site generator for the app portfolio. No dependencies.
//
//   node build.mjs           build into dist/
//   node build.mjs --serve   build, serve on http://localhost:4173 and rebuild on change
//
// Pages come from src/site.mjs (site-wide settings) and src/apps/<slug>/app.mjs (one per app).
// Legal and support text lives next to each app as plain HTML fragments and is copied in as is.

import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync, watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'dist');

// ---------------------------------------------------------------------------------------------
// Small helpers

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const up = (path) => '../'.repeat(path.split('/').length - 1); // from a page's path back to the site root
const when = (cond, html) => (cond ? (typeof html === 'function' ? html() : html) : '');

const STRINGS = {
  en: {
    allApps: 'All apps', support: 'Support', help: 'Help', privacy: 'Privacy', contact: 'Contact',
    features: 'Features', screenshots: 'Screenshots', moreApps: 'More apps', details: 'Details',
    supportLede: 'Questions, bugs or ideas?', email: 'Email',
    toDark: 'Switch to dark theme', toLight: 'Switch to light theme',
  },
  'sr-Latn': {
    allApps: 'Sve aplikacije', support: 'Podrška', help: 'Pomoć', privacy: 'Privatnost', contact: 'Kontakt',
    features: 'Mogućnosti', screenshots: 'Snimci ekrana', moreApps: 'Još aplikacija', details: 'Detalji',
    supportLede: 'Pitanja, greške ili ideje?', email: 'Piši na',
    toDark: 'Uključi tamnu temu', toLight: 'Uključi svetlu temu',
  },
};

async function importFresh(file) {
  return (await import(pathToFileURL(file).href + '?t=' + Date.now())).default;
}

// ---------------------------------------------------------------------------------------------
// Page shell

function themeCss(theme = {}) {
  const vars = [];
  const put = (name, pair) => { if (pair) vars.push(`--${name}:light-dark(${pair[0]},${pair[1]})`); };
  put('accent', theme.accent); put('accent-2', theme.accent2 ?? theme.accent); put('on-accent', theme.onAccent);
  put('bg', theme.bg); put('surface', theme.surface); put('glow', theme.glow);
  return vars.length ? `<style>:root{${vars.join(';')}}</style>` : '';
}

// Light/dark toggle. The choice is kept in the browser's local storage under "theme" and
// applied before the page paints; with no stored choice the page follows the system setting.
const THEME_BOOT = `<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>`;
const THEME_SCRIPT = `<script>
(function () {
  var root = document.documentElement, btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  var dark = matchMedia('(prefers-color-scheme: dark)');
  var system = function () { return dark.matches ? 'dark' : 'light'; };
  var mode = function () { return root.dataset.theme || system(); };
  function paint() {
    btn.dataset.mode = mode();
    btn.setAttribute('aria-label', mode() === 'dark' ? btn.dataset.toLight : btn.dataset.toDark);
  }
  function set(next) {
    try {
      // Choosing what the system already uses clears the override, so the page follows the system again.
      if (next === system()) { delete root.dataset.theme; localStorage.removeItem('theme'); }
      else { root.dataset.theme = next; localStorage.setItem('theme', next); }
    } catch (e) { root.dataset.theme = next; }
    paint();
  }
  btn.hidden = false;
  paint();
  btn.addEventListener('click', function () {
    var next = mode() === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { set(next); return; }
    var fade = document.startViewTransition(function () { set(next); });
    [fade.ready, fade.finished].forEach(function (p) { p.catch(function () {}); });
  });
  dark.addEventListener('change', paint);
})();
</script>`;
const themeToggle = (t) => `<button class="theme-toggle" type="button" hidden data-to-dark="${t.toDark}" data-to-light="${t.toLight}" aria-label="${t.toDark}">
      <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>
      <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    </button>`;

function shell(site, page) {
  const root = page.root ?? up(page.path);
  const canonical = site.baseUrl + '/' + page.path;
  return `<!doctype html>
<html lang="${page.lang ?? 'en'}"${when(page.font, ` data-font="${page.font}"`)}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
${when(page.description, `<meta name="description" content="${esc(page.description)}">`)}
<link rel="canonical" href="${canonical}">
<link rel="icon" href="${root}${page.icon ?? 'favicon.svg'}">
${when(page.icon, `<link rel="apple-touch-icon" href="${root}${page.icon}">`)}
<meta property="og:title" content="${esc(page.ogTitle ?? page.title)}">
${when(page.description, `<meta property="og:description" content="${esc(page.ogDescription ?? page.description)}">`)}
<meta property="og:url" content="${canonical}">
${when(page.icon, `<meta property="og:image" content="${site.baseUrl}/${page.icon}">`)}
<meta name="twitter:card" content="summary">
${page.head ?? ''}
${THEME_BOOT}
<link rel="stylesheet" href="${root}styles.css">
${themeCss(page.theme)}
</head>
<body class="${page.bodyClass ?? ''}">
${page.body}
${THEME_SCRIPT}
</body>
</html>
`;
}

// ---------------------------------------------------------------------------------------------
// Shared pieces

const STATUS = {
  live: 'On the App Store',
  soon: 'Coming soon',
  dev: 'In development',
};

const statusPill = (app, label) => `<span class="pill pill-${app.status}">${esc(label ?? app.statusLabel ?? STATUS[app.status])}</span>`;

const storeBadge = (app) => `<a class="store" href="${app.appStoreUrl}"><img src="${app.appStoreBadge}" alt="Download on the App Store" width="180" height="60"></a>`;

const cardVars = (app) => `--a:${app.theme.accent[0]};--a-dark:${app.theme.accent[1]}`;

function appFooter(site, app, loc, t, appRoot, root) {
  const links = [
    ...loc.legal.filter((l) => !l.draft).map((l) => `<a href="${appRoot}${loc.path}${l.path}">${esc(l.linkLabel ?? l.title)}</a>`),
    ...(app.footerLinks ?? []).map((l) => `<a href="${l.href}">${esc(l.label)}</a>`),
    `<a href="mailto:${app.email ?? site.email}">${t.contact}</a>`,
  ];
  return `<footer class="foot">
  <nav>${links.join('')}</nav>
  ${when(app.footnote, () => `<p>${app.footnote}</p>`)}
  <p>© ${site.year} ${esc(app.name)} · <a href="${root}">${t.moreApps}</a></p>
</footer>`;
}

function appBar(app, loc, t, appRoot, root, current) {
  const others = Object.values(app.locales).filter((l) => l !== loc);
  const here = current ? current.path : '';
  const legalLinks = loc.legal.filter((l) => !l.draft && l !== current)
    .map((l) => `<a href="${appRoot}${loc.path}${l.path}">${esc(l.navLabel ?? l.title)}</a>`);
  return `<header class="bar">
  <a class="back" href="${root}"><span aria-hidden="true">←</span> ${t.allApps}</a>
  <nav>
    ${when(current, `<a href="${appRoot}${loc.path}">${esc(app.name)}</a>`)}
    ${when(!current, `<a href="#support">${loc.supportNav ?? t.support}</a>`)}
    ${legalLinks.join('')}
    ${others.map((l) => `<a href="${appRoot}${l.path}${l.legal.find((x) => x.path === here && !x.draft) ? here : ''}" lang="${l.lang}">${esc(l.langName)}</a>`).join('')}
    ${themeToggle(t)}
  </nav>
</header>`;
}

// ---------------------------------------------------------------------------------------------
// App page

async function fragment(site, app, file) {
  let html = await readFile(join(SRC, 'apps', app.slug, file), 'utf8');
  html = html.replaceAll('{{CONTACT_EMAIL}}', app.email ?? site.email);
  const left = html.match(/\{\{[A-Z_]+\}\}/);
  if (left) throw new Error(`${app.slug}/${file}: unfilled placeholder ${left[0]}`);
  return html.trim();
}

async function appPage(site, app, loc) {
  const t = STRINGS[loc.lang];
  const path = `${app.slug}/${loc.path}`;
  const root = up(path), appRoot = up(loc.path);
  const email = app.email ?? site.email;

  const cta = app.status === 'live'
    ? storeBadge(app)
    : statusPill(app, loc.statusLong ?? app.statusLong);
  const facts = loc.facts ?? [];

  const hero = `<section class="hero">
  <img class="icon" src="${appRoot}icon-256.png" width="128" height="128" alt="${esc(loc.iconAlt ?? app.iconAlt)}" style="view-transition-name:icon-${app.slug}">
  <h1>${esc(app.name)}</h1>
  <p class="tagline">${esc(loc.tagline)}</p>
  <p class="lede">${esc(loc.lede)}</p>
  <div class="cta">${cta}${when(loc.mailCta, () => `<a class="button" href="mailto:${email}">${esc(loc.mailCta)}</a>`)}</div>
  ${when(loc.note, () => `<p class="note">${loc.note}</p>`)}
  ${when(facts.length, () => `<dl class="facts" aria-label="${t.details}">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`)}
</section>`;

  const shots = when(loc.shots?.length, () => `<section class="shots" aria-label="${t.screenshots}">
  <ul class="strip" tabindex="0">
    ${loc.shots.map((s, i) => `<li><img src="${appRoot}${s.src}" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}"${i > 2 ? ' loading="lazy"' : ''}></li>`).join('\n    ')}
  </ul>
</section>`);

  const features = when(loc.features?.length, () => `<section class="features" aria-label="${t.features}">
  ${loc.features.map((f) => `<article class="feature">${when(f.emoji, `<div class="emoji" aria-hidden="true">${f.emoji}</div>`)}<h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></article>`).join('\n  ')}
</section>`);

  const extra = when(loc.extra, () => `<section class="prose extra">${loc.extra}</section>`);

  const support = loc.support
    ? `<section id="support" class="prose support" aria-labelledby="support-title">\n${await fragment(site, app, loc.support)}\n</section>`
    : loc.help
      ? `<section id="support" class="prose help">\n${await fragment(site, app, loc.help)}\n</section>`
      : `<section id="support" class="prose support" aria-labelledby="support-title">
  <h2 id="support-title">${t.support}</h2>
  <div class="contact"><p>${esc(loc.supportLede ?? t.supportLede)} ${t.email} <a href="mailto:${email}">${email}</a>.</p></div>
</section>`;

  const body = `${appBar(app, loc, t, appRoot, root, null)}
<main class="app">
${hero}
${shots}
${features}
${extra}
${support}
</main>
${appFooter(site, app, loc, t, appRoot, root)}`;

  return shell(site, {
    path, lang: loc.lang, font: app.font, theme: app.theme, icon: `${app.slug}/icon.png`,
    title: loc.title ?? `${app.name}: ${loc.tagline[0].toLowerCase()}${loc.tagline.slice(1).replace(/\.$/, '')}`,
    ogTitle: loc.title, description: loc.description, ogDescription: loc.ogDescription,
    head: when(app.status === 'live' && app.appStoreId, `<meta name="apple-itunes-app" content="app-id=${app.appStoreId}">`),
    bodyClass: `page-app${app.listed ? '' : ' unlisted'}`,
    body,
  });
}

async function legalPage(site, app, loc, doc) {
  const t = STRINGS[loc.lang];
  const path = `${app.slug}/${loc.path}${doc.path}`;
  const root = up(path), appRoot = up(loc.path + doc.path);
  const body = `${appBar(app, loc, t, appRoot, root, doc)}
<main class="legal">
  <header class="legal-head">
    <a class="chip" href="${appRoot}${loc.path}"><img src="${appRoot}icon-256.png" width="36" height="36" alt="" style="view-transition-name:icon-${app.slug}">${esc(app.name)}</a>
    <h1>${esc(doc.title)}</h1>
    <p class="updated">${esc(doc.dateLabel)}</p>
  </header>
  <div class="prose">
${await fragment(site, app, doc.file)}
  </div>
</main>
${appFooter(site, app, loc, t, appRoot, root)}`;
  return shell(site, {
    path, lang: loc.lang, font: app.font, theme: app.theme, icon: `${app.slug}/icon.png`,
    title: doc.pageTitle ?? `${app.name} ${doc.title}`, description: doc.description,
    bodyClass: 'page-legal', body,
  });
}

// ---------------------------------------------------------------------------------------------
// Home page

function homePage(site, apps) {
  const listed = apps.filter((a) => a.listed);
  const featured = listed.filter((a) => a.featured);
  const groups = site.groups.map((g) => ({ ...g, apps: listed.filter((a) => !a.featured && g.statuses.includes(a.status)) })).filter((g) => g.apps.length);

  const feature = (app) => `<a class="feature-card" href="${app.slug}/" style="${cardVars(app)}">
  <div class="feature-text">
    <img class="icon" src="${app.slug}/icon-256.png" width="96" height="96" alt="" style="view-transition-name:icon-${app.slug}">
    ${statusPill(app)}
    <h3>${esc(app.name)}</h3>
    <p class="tagline">${esc(app.tagline)}</p>
    <p>${esc(app.summary)}</p>
    <span class="more">${esc(app.name)} <span aria-hidden="true">→</span></span>
  </div>
  ${when((app.cardShots ?? app.shots)?.length, () => `<div class="feature-shots" aria-hidden="true">${(app.cardShots ?? app.shots).slice(0, 3).map((s) => `<img src="${app.slug}/${s.src}" width="${s.w}" height="${s.h}" alt="">`).join('')}</div>`)}
</a>`;

  const card = (app) => `<li><a class="card" href="${app.slug}/" style="${cardVars(app)}">
  <img class="icon" src="${app.slug}/icon-256.png" width="76" height="76" alt="" style="view-transition-name:icon-${app.slug}">
  <h3>${esc(app.name)}</h3>
  <p class="tagline">${esc(app.tagline)}</p>
  <p>${esc(app.summary)}</p>
  ${statusPill(app)}
</a></li>`;

  const body = `<header class="bar">
  <a class="wordmark" href="./"><img src="favicon.svg" width="22" height="22" alt="">${esc(site.name)}</a>
  <nav><a href="mailto:${site.email}">Contact</a>${themeToggle(STRINGS.en)}</nav>
</header>
<main class="home">
  <section class="intro">
    <h1>${site.headline}</h1>
    <p>${site.intro}</p>
  </section>
  <section id="apps" aria-label="Apps">
    <div class="featured">
    ${featured.map(feature).join('\n')}
    </div>
    ${groups.map((g) => `<h2>${esc(g.title)}</h2>\n<ul class="cards">\n${g.apps.map(card).join('\n')}\n</ul>`).join('\n')}
  </section>
</main>
<footer class="foot">
  <nav><a href="mailto:${site.email}">${site.email}</a></nav>
</footer>`;

  return shell(site, { path: '', title: site.title, description: site.description, bodyClass: 'page-home', body });
}

const redirectPage = (site, from, to) => {
  const target = up(from) + to;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<link rel="canonical" href="${site.baseUrl}/${to}">
<meta http-equiv="refresh" content="0; url=${target}">
<meta name="robots" content="noindex">
</head>
<body><p>This page has moved to <a href="${target}">${site.baseUrl}/${to}</a>.</p></body>
</html>
`;
};

const notFound = (site) => shell(site, {
  path: '404.html', root: '/', title: 'Page not found', bodyClass: 'page-home',
  head: '<meta name="robots" content="noindex">',
  body: `<main class="home"><section class="intro"><h1>Page not found.</h1><p>That page doesn't exist. <a href="/">See all apps</a>.</p></section></main>`,
});

// ---------------------------------------------------------------------------------------------
// Build

function normalise(app) {
  const base = {
    lang: 'en', langName: 'English', path: '', legal: [],
    tagline: app.tagline, lede: app.lede, title: app.title, description: app.description, ogDescription: app.ogDescription,
    facts: app.facts, features: app.features, shots: app.shots, extra: app.extra, note: app.note,
    support: app.support, help: app.help, supportNav: app.supportNav, supportLede: app.supportLede, mailCta: app.mailCta,
  };
  const locales = { en: { ...base, legal: app.legal ?? [] } };
  for (const [key, over] of Object.entries(app.locales ?? {})) {
    locales[key] = { ...base, features: undefined, shots: undefined, extra: undefined, facts: undefined, note: undefined, title: undefined, description: undefined, ogDescription: undefined, legal: [], ...over };
  }
  return { listed: true, footerLinks: [], ...app, locales };
}

export async function build() {
  const started = Date.now();
  const site = await importFresh(join(SRC, 'site.mjs'));
  site.year = new Date().getFullYear();

  const slugs = (await readdir(join(SRC, 'apps'), { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
  const apps = [];
  for (const slug of slugs) {
    const app = normalise(await importFresh(join(SRC, 'apps', slug, 'app.mjs')));
    if (app.slug !== slug) throw new Error(`${slug}/app.mjs: slug must be "${slug}"`);
    apps.push(app);
  }
  apps.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  const pages = [], skipped = [];
  const emit = async (path, html) => {
    const file = join(OUT, path.endsWith('/') || path === '' ? path + 'index.html' : path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
    pages.push('/' + path);
  };

  await emit('', homePage(site, apps));
  await emit('404.html', notFound(site));
  for (const app of apps) {
    // Images and other static files: everything in the app folder that is not a source file.
    await cp(join(SRC, 'apps', app.slug), join(OUT, app.slug), {
      recursive: true, filter: (f) => !['.mjs', '.html', '.md'].includes(extname(f)) && !f.endsWith('.DS_Store'),
    });
    for (const loc of Object.values(app.locales)) {
      await emit(`${app.slug}/${loc.path}`, await appPage(site, app, loc));
      for (const doc of loc.legal) {
        if (doc.draft) { skipped.push(`${app.slug}/${loc.path}${doc.path} (draft: ${doc.file})`); continue; }
        await emit(`${app.slug}/${loc.path}${doc.path}`, await legalPage(site, app, loc, doc));
      }
    }
    for (const [from, to] of Object.entries(app.redirects ?? {})) await emit(from, redirectPage(site, from, to));
  }
  await cp(join(SRC, 'styles.css'), join(OUT, 'styles.css'));
  await cp(join(SRC, 'favicon.svg'), join(OUT, 'favicon.svg'));
  await writeFile(join(OUT, '.nojekyll'), '');

  console.log(`Built ${pages.length} pages in ${Date.now() - started} ms`);
  for (const p of pages) console.log('  ' + p);
  for (const s of skipped) console.log('  skipped ' + s);
  return pages;
}

// ---------------------------------------------------------------------------------------------
// Local preview

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

function serve(port) {
  createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.includes('..')) { res.writeHead(400).end(); return; }
    let file = join(OUT, path);
    if (path.endsWith('/')) file = join(file, 'index.html');
    else if (!extname(path) && existsSync(join(file, 'index.html'))) { res.writeHead(301, { Location: path + '/' }).end(); return; }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
    } catch {
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(await readFile(join(OUT, '404.html')).catch(() => 'Not found'));
    }
  }).listen(port, () => console.log(`Serving dist/ on http://localhost:${port}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build();
  if (process.argv.includes('--serve')) {
    serve(Number(process.env.PORT) || 4173);
    // Rebuild in a fresh process, so edits to this file's templates are picked up too.
    const self = fileURLToPath(import.meta.url);
    let timer;
    const rebuild = () => {
      clearTimeout(timer);
      timer = setTimeout(() => spawn(process.execPath, [self], { stdio: 'inherit' }), 100);
    };
    watch(SRC, { recursive: true }, rebuild);
    watch(self, rebuild);
  }
}
