// Builds the static site into public/. No packages needed: run `node build.mjs`.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { person, site } from './content/person.mjs';
import { projects } from './content/projects.mjs';

const OUT = 'public';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const ext = 'target="_blank" rel="noopener"';
const path = (p) => `/work/${p.slug}`;
const read = (file) => readFile(file, 'utf8');

if (person.email && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(person.email)) throw new Error('CONTACT_EMAIL is not a valid address');
const mail = (kind) => (person.email ? ` <a class="btn ${kind}" href="mailto:${person.email}">Email me</a>` : '');

// ---------- assets: the address changes only when the files change ----------
const sources = ['styles/main.css', 'styles/page.css', 'scripts/vendor.js', 'scripts/keyvisual.js', 'scripts/helpers.js', 'scripts/scenes.js', 'scripts/home.js', 'scripts/project.js'];
const files = Object.fromEntries(await Promise.all(sources.map(async (f) => [f, await read(`site/${f}`)])));
const version = createHash('sha256').update(Object.values(files).join('')).digest('hex').slice(0, 10);
const asset = (f) => `/assets/${version}/${f}`;

// ---------- structured data ----------
const personId = `${site.url}/#person`;
const personData = {
  '@type': 'Person', '@id': personId, name: person.name, url: `${site.url}/`, image: `${site.url}/media/og.jpg`,
  jobTitle: person.role, address: { '@type': 'PostalAddress', addressLocality: person.city, addressCountry: person.country },
  worksFor: { '@type': 'Organization', name: person.studio.name, url: person.studio.url, founder: { '@id': personId } },
  knowsAbout: ['Web applications', 'Android apps', 'AI voice agents', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'WebRTC'],
  sameAs: person.social.map(([, url]) => url),
};
const siteData = { '@type': 'WebSite', '@id': `${site.url}/#site`, url: `${site.url}/`, name: person.name, inLanguage: 'en', publisher: { '@id': personId } };
const graph = (...items) => json({ '@context': 'https://schema.org', '@graph': items });
const crumbs = (name, url) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` }, { '@type': 'ListItem', position: 2, name, item: url }] });
const isCreative = (p) => p.type === 'CreativeWork' || p.type === 'WebSite';
const projectData = (p) => ({
  '@type': p.type, '@id': `${site.url}${path(p)}#project`, name: p.name, description: p.description, url: p.url || `${site.url}${path(p)}`,
  image: `${site.url}/media/og/${p.slug}.jpg`, [isCreative(p) ? 'creator' : 'author']: { '@id': personId },
  ...(p.os && { operatingSystem: p.os }), ...(p.category && { applicationCategory: p.category }),
});

// ---------- shared pieces ----------
const COVER_ALT = 'ABDULLAH, full stack developer. An anime character and a white cat look out over a summer sky.';
function head({ title, description, url, image = '/media/og.jpg', imageAlt = COVER_ALT, css, data = '', index = true }) {
  const t = esc(title), d = esc(description), full = `${site.url}${url}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t}</title>
<meta name="description" content="${d}">
${index ? `<link rel="canonical" href="${full}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${full}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${person.name}">
<meta property="og:image" content="${site.url}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="${person.name}">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/media/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
${css.map((f) => `<link rel="stylesheet" href="${asset(f)}">`).join('\n')}
${data}
`;
}
const button = (href, text, kind) => `<a class="btn ${kind}" href="${href}" ${ext}>${text}</a>`;
const footer = `<div class="foot-row"><nav class="foot-links" aria-label="Projects">${projects.map((p) => `<a href="${path(p)}">${p.name}</a>`).join('')}<a href="/about">About me</a></nav></div>
  <div class="foot-row"><span>${person.name}, full stack and AI developer in ${person.city}</span>${person.email ? `<span><a href="mailto:${person.email}">${person.email}</a></span>` : ''}<span class="foot-links">${person.social.map(([n, u]) => `<a href="${u}" ${ext}>${n}</a>`).join('')}</span></div>`;
const scene = (p) => `<div class="scene"><canvas data-scene="${p.scene}" data-loop="${p.loop}" role="img" aria-label="${esc(p.alt)}"></canvas><button type="button" data-toggle-scene>Pause</button></div>`;
const contact = (title) => `<section class="next"><h2>${title}</h2><p class="body-lg">Tell me the problem in 15 minutes. You get a plan before anything is built.</p><p class="acts">${button(person.booking, 'Book a 15 minute call', 'btn-white')}${mail('btn-yellow')}</p></section>`;
const others = (slug) => `<nav class="more" aria-label="More projects">${projects.filter((p) => p.slug !== slug).map((p) => `<a href="${path(p)}">${p.name}</a>`).join('')}</nav>`;

function shell(meta, main) {
  return `${head({ ...meta, css: ['styles/main.css', 'styles/page.css'] })}<script type="module" src="${asset('scripts/project.js')}"></script>
</head>
<body class="page">
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><a class="logo" href="/" aria-label="${person.name}, home"><i></i>ABDULLAH</a><nav aria-label="Primary"><a href="/#services">Work</a><a class="keep" href="/about">About</a>${button(person.booking, 'Book a call', 'btn-yellow')}</nav></header>
<main id="main" class="wrap">
${main}
</main>
<footer class="foot">
  ${footer}
</footer>
</body>
</html>
`;
}

// ---------- pages ----------
const icons = (await read('site/partials/play-icons.html')).trim();
const reel = projects.map((p) => `<article class="cut" data-scene="${p.scene}" data-loop="${p.loop}">
        <div class="cut-media" role="img" aria-label="${esc(p.alt)}"><canvas></canvas><span class="cut-tc">00:00:00</span><button class="cut-play" aria-label="Pause">${icons}</button><span class="cut-bar"><i></i></span></div>
        <div><h3><a href="${path(p)}">${p.name}</a></h3><p>${esc(p.reel)}</p></div>
      </article>`).join('\n      ');
const sketch = (p) => `<svg class="boil" viewBox="0 0 160 90" aria-hidden="true">${p.sketch.map((d) => `<path class="d" pathLength="1" d="${d}"/>`).join('')}</svg>`;
const board = projects.map((p, i) => `<div class="sb-row"><span class="sb-cut">C-00${i + 1}</span><div class="sb-pic">${sketch(p)}</div><div class="sb-act"><h3><a href="${path(p)}">${p.name}</a></h3><p>${esc(p.board)}</p><a class="sb-more" href="${path(p)}" aria-label="More about ${p.name}">More about it</a></div><span class="sb-time">${p.status}</span></div>`).join('\n      ');

async function home() {
  const slots = { reel, board, footer, booking: person.booking, studio: person.studio.url, emailButton: mail('btn-ink') };
  const body = (await read('site/index.html')).replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in slots)) throw new Error(`No content for {{${k}}}`); return slots[k]; });
  const scripts = ['scripts/vendor.js', 'scripts/keyvisual.js'].map((f) => `<script defer src="${asset(f)}"></script>`).join('\n');
  return `${head({
    title: 'Abdullah Nadeem | Full Stack and AI Developer, Lahore',
    description: 'Abdullah Nadeem builds web apps, Android apps and AI voice agents from Lahore, Pakistan. See Nazar, Berry, PakTechJobs and client work, then book a call.',
    url: '/', css: ['styles/main.css'], data: graph(personData, siteData),
  })}<noscript><style>.loader{display:none}.nav{opacity:1;transform:none}.pu>*{opacity:1;transform:none}.sky{display:none}</style></noscript>
${scripts}
<script type="module" src="${asset('scripts/home.js')}"></script>
</head>
<body>
${body}</body>
</html>
`;
}

function projectPage(p) {
  const url = path(p);
  return shell({ title: p.title, description: p.description, url, image: `/media/og/${p.slug}.jpg`, imageAlt: p.alt, data: graph(projectData(p), crumbs(p.name, `${site.url}${url}`), personData) }, `<p class="crumbs"><a href="/">Abdullah Nadeem</a> / ${p.name}</p>
<section class="top"><span class="tag">${p.statusLong}</span><h1>${p.name}<small>${esc(p.headline)}</small></h1><p class="acts">${p.url ? button(p.url, esc(p.cta), 'btn-ink') : ''} ${button(person.booking, 'Build something like it', p.url ? 'btn-line' : 'btn-ink')}</p></section>
${scene(p)}
<section class="list"><h2>What it does</h2><dl>${p.does.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>
<div class="cols"><section class="prose"><h2>Why it exists</h2><p>${esc(p.intro)}</p></section>
<section class="prose"><h2>How I built it</h2><p>${esc(p.built)}</p><ul class="stack" aria-label="Tools used">${p.stack.map((s) => `<li>${s}</li>`).join('')}</ul></section></div>
${contact('Have a problem like this?')}
${others(p.slug)}`);
}

function about() {
  const url = '/about', link = (slug) => { const p = projects.find((x) => x.slug === slug); return `<a href="${path(p)}">${p.name}</a>`; };
  const cast = [
    ['niko', 'Niko plays me', 'Yellow hoodie, late nights, usually asleep on the next idea.', 'Niko, in a yellow hoodie, holding up a pencil'],
    ['koma', 'Koma plays you', 'The person I build for. If it confuses Koma, it goes back to the desk.', 'Koma, in a blue shirt and round glasses'],
    ['twos', 'Twos checks the work', 'A cat. Hard to please, which helps.', 'Twos, a white cat'],
  ];
  const pipe = { scene: 'pipe', loop: 6, alt: 'One tap travels through five lit boxes: screen, API, database, AI, shipped' };
  return shell({
    title: 'About Abdullah Nadeem, developer and founder of AB Studios', url,
    description: 'Abdullah Nadeem is a full stack and AI developer in Lahore, Pakistan, and runs AB Studios. He made Nazar, Berry and PakTechJobs and builds for clients.',
    data: graph({ '@type': 'ProfilePage', '@id': `${site.url}${url}`, url: `${site.url}${url}`, mainEntity: { '@id': personId } }, personData, crumbs('About', `${site.url}${url}`)),
  }, `<p class="crumbs"><a href="/">Home</a> / About</p>
<section class="top"><span class="tag">Taking on client work</span><h1>Abdullah Nadeem<small>I find a problem, build the answer and ship it.</small></h1><p class="acts">${button(person.booking, 'Book a 15 minute call', 'btn-ink')}</p></section>
<div class="cols"><section class="prose"><h2>Who I am</h2><p>I am a full stack and AI developer in Lahore, Pakistan. I build web apps, Android apps, Windows apps and AI products, and I do the whole job: the screens, the backend, the AI and the launch.</p><p>I also run <a href="${person.studio.url}" ${ext}>AB Studios</a>, my software studio, which builds web products, motion and AI voice agents that answer calls.</p></section>
<section class="prose"><h2>What I make for myself</h2><p>My own products start with a problem I can see. I lost track of my AI apps, so I built ${link('nazar')}. I wanted a voice assistant that works without internet, so I built ${link('berry')}. ${link('paktechjobs')} puts tech jobs in Pakistan in one place.</p><p>Trying them tells you more about my work than a list of skills.</p></section></div>
${scene(pipe)}
<section class="list"><h2>How I work</h2><dl><div><dt>Plan first</dt><dd>We agree on the screens, the data and the scope while changes are still cheap. Nothing gets built until you approve it.</dd></div><div><dt>Show early</dt><dd>You click through working versions as they are built, so there are no surprises at the end.</dd></div><div><dt>Finish the boring parts</dt><dd>Empty states, slow networks, double clicks and security. That is where a product earns trust.</dd></div></dl></section>
<section class="list"><h2>Who is in the cartoons</h2><div class="cast">${cast.map(([img, t, d, alt]) => `<article class="cc"><img src="/media/img/${img}.jpg" alt="${alt}" width="640" height="360" loading="lazy"><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div></section>
${contact('What problem can I solve?')}
${others()}`);
}
const missing = () => shell({ title: 'Page not found | Abdullah Nadeem', description: 'This page does not exist.', url: '/404', index: false }, `<section class="top"><h1>Lost page<small>Twos looked everywhere. This page does not exist.</small></h1><p class="acts"><a class="btn btn-ink" href="/">Back to the start</a></p></section>
${others()}`);

// ---------- write ----------
const write = async (file, text) => { const f = `${OUT}/${file}`; await mkdir(f.slice(0, f.lastIndexOf('/')), { recursive: true }); await writeFile(f, text); };
await rm(OUT, { recursive: true, force: true });
await cp('site/media', `${OUT}/media`, { recursive: true });
for (const [f, text] of Object.entries(files)) await write(`assets/${version}/${f}`, text);
await write('index.html', await home());
await write('about.html', about());
await write('404.html', missing());
for (const p of projects) await write(`work/${p.slug}.html`, projectPage(p));
const urls = ['/', '/about', ...projects.map(path)];
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}${u}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
await write('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8"/><circle cx="16" cy="16" r="8" fill="#ffe14a"/></svg>\n');
console.log(`Built ${urls.length} pages, assets ${version}${person.email ? '' : ' (no CONTACT_EMAIL set, so no email links)'}`);
