// Builds every HTML page, sitemap.xml and robots.txt from site.config.json + tools/content.mjs.
// No dependencies. Run: node tools/build.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { journey, values, services, extras, faq, guides } from './content.mjs';
const root = new URL('../', import.meta.url);
const c = JSON.parse(readFileSync(new URL('site.config.json', root), 'utf8'));
const site = (process.env.SITE_URL || c.siteUrl || '').replace(/\/?$/, '/').replace(/^\/$/, '');
const e = s => String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const digits = s => String(s || '').replace(/\D/g, '');
const wa = digits(c.whatsapp || c.phone).replace(/^0?(\d{10})$/, '91$1');
const tel = c.phone ? '+' + digits(c.phone).replace(/^0?(\d{10})$/, '91$1') : '';
const city = c.address.locality, name = c.companyName;
const today = new Date().toISOString().slice(0, 10);
const abs = p => site ? site + p : '';
const addr = [c.address.street, c.address.locality, c.address.region, c.address.postalCode].filter(Boolean).join(', ');
const socials = Object.entries(c.social).filter(([, v]) => v);
const inr = n => n.toLocaleString('en-IN');
const cap = s => ({ facebook: 'Facebook', instagram: 'Instagram', youtube: 'YouTube', linkedin: 'LinkedIn' }[s] || s);

const pic = (img, alt, up, o = {}) => `<img src="${up}assets/images/${img}-1600.webp" srcset="${up}assets/images/${img}-800.webp 800w, ${up}assets/images/${img}-1600.webp 1600w" sizes="${o.sizes || '100vw'}" width="1600" height="${o.h || 1000}" alt="${e(alt)}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
const video = (file, poster, up, label) => `<video class="loop" muted loop playsinline preload="none" poster="${up}assets/images/${poster}-1600.webp" data-src="${file}" aria-label="${e(label)}"></video>`;
// The building film plays on its own and repeats. The finished house shows behind it if the video can't play.
const film = up => `<img src="${up}assets/images/after.webp" width="1280" height="720" alt="A house being built from bare ground to a finished home" loading="lazy"><video class="loop" muted loop playsinline preload="none" data-src="${up}assets/videos/03-transformation.mp4" aria-hidden="true"></video>`;
const todo = t => `<span class="todo">${t}</span>`;

/* ---------- structured data ---------- */
const business = () => {
  const b = { '@type': 'GeneralContractor', '@id': (site || '') + '#business', name, slogan: c.tagline,
    description: `${name} is a building construction company in ${city}, ${c.address.region}, offering house, commercial, industrial and turnkey construction with architectural and structural design.`,
    address: { '@type': 'PostalAddress', ...(c.address.street && { streetAddress: c.address.street }), addressLocality: city, addressRegion: c.address.region, ...(c.address.postalCode && { postalCode: c.address.postalCode }), addressCountry: c.address.country },
    areaServed: [{ '@type': 'City', name: city }, ...c.areas.map(a => ({ '@type': 'Place', name: `${a}, ${city}` }))],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Construction services', itemListElement: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.short, ...(site && { url: abs(`services/${s.slug}.html`) }) } })) } };
  if (site) Object.assign(b, { url: site, logo: abs('assets/images/logo.png'), image: [abs('assets/images/og-image.jpg')] });
  if (tel) b.telephone = tel;
  if (c.email) b.email = c.email;
  if (c.contactPerson && tel) b.contactPoint = { '@type': 'ContactPoint', name: c.contactPerson, telephone: tel, contactType: 'sales', areaServed: 'IN', availableLanguage: ['en', 'ta'] };
  if (c.packages?.length) { const r = c.packages.flatMap(p => p.rate); b.priceRange = `₹${inr(Math.min(...r))}-₹${inr(Math.max(...r))} per sq ft`; }
  if (c.mapUrl) b.hasMap = c.mapUrl;
  if (socials.length) b.sameAs = socials.map(s => s[1]);
  if (c.openingHours.length) b.openingHours = c.openingHours;
  return b;
};
const faqLd = q => ({ '@type': 'FAQPage', mainEntity: q.map(([n, t]) => ({ '@type': 'Question', name: n, acceptedAnswer: { '@type': 'Answer', text: t } })) });
const crumbs = (...l) => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(site && { item: abs(u) }) })) });

/* ---------- shell ---------- */
// Label, line shown in the phone menu, link, icon, phone menu only
const menuItems = [
  ['Process', 'How we build, step by step', '#journey', 'M4 20h4v-5h4v-5h4V5h4'],
  ['Services', 'Homes, offices and factories', '#expertise', 'M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6'],
  ['Designs', 'Ideas for your building', 'designs.html', 'M4 4h16v16H4zM4 15l5-5 4 4 3-3 4 4M15.500 8.500h.01'],
  ['Packages', 'Clear rates per sq ft', 'packages.html', 'M7 5h10M7 9h10M7 5c7 0 7 8 0 8l7 7'],
  ['Calculator', 'Cement, steel and brick count', 'guides/construction-material-calculator.html', 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01'],
  ['About us', 'Who we are and how we work', 'about.html', 'M12 3l7 3v6c0 5-3 7.500-7 9-4-1.500-7-4-7-9V6zM9 12l2 2 4-4'],
  ['Projects', 'Completed and ongoing work', '#our-projects', 'M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6', 1],
  ['Guides', 'Answers before you build', '#guides', 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14', 1]];
const nav = (up, home) => { const h = home ? '' : up + 'index.html'; return `
<a class="skip" href="#main">Skip to content</a>
<header class="nav${home ? '' : ' solid'}">
  <a class="brand" href="${home ? '#top' : up + 'index.html'}"><img src="${up}assets/icons/logo-mark.svg" width="96" height="33" alt=""><span>${e(name)}</span></a>
  <button class="burger" aria-expanded="false" aria-controls="menu"><span class="sr">Menu</span><i></i><i></i></button>
  <nav id="menu" aria-label="Main">${menuItems.map(([t, d, to, i, only]) => `<a${only ? ' class="m-only"' : ''} href="${to.startsWith('#') ? h + to : up + to}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><span>${t}<small>${d}</small></span></a>`).join('')}<a class="btn small" href="${home ? '#contact' : up + 'contact.html'}">Start your project</a>
    <div class="m-foot m-only"><p>${e(c.tagline)}</p>${tel ? `<a href="tel:${tel}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15.500 15.500 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z"/></svg>Call</a>` : ''}${wa ? `<a class="wa" href="https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${name}, I would like to discuss a construction project.`)}" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3z"/><path d="M8.500 8.500c0 4 3 7 7 7l1-2-2.300-1.200-1 1c-1.300-.5-2-1.300-2.500-2.500l1-1L10.500 7.500z"/></svg>WhatsApp</a>` : ''}</div></nav>
</header>`; };
const footer = up => `
<footer>
  <div class="wrap foot">
    <div class="foot-brand"><img src="${up}assets/images/logo.png" width="1200" height="813" alt="${e(name)}: ${e(c.tagline)}" loading="lazy"><p>Building construction company in ${e(city)}, ${e(c.address.region)}.</p><ul>${[['About us', 'about'], ['Packages and rates', 'packages'], ['Building designs', 'designs'], ['Our projects', 'index', '#our-projects'], ['Contact us', 'contact']].map(([t, f, h = '']) => `<li><a href="${up}${f}.html${h}">${t}</a></li>`).join('')}</ul></div>
    <div><h2>Services</h2><ul>${services.map(s => `<li><a href="${up}services/${s.slug}.html">${e(s.name)}</a></li>`).join('')}</ul></div>
    <div><h2>Guides</h2><ul><li><a href="${up}${calcUrl}">Construction material calculator</a></li>${guides.map(g => `<li><a href="${up}guides/${g.slug}.html">${e(g.title.split(':')[0])}</a></li>`).join('')}</ul></div>
    <div><h2>Contact</h2><ul>
      <li>${tel ? `<a href="tel:${tel}">${e(c.phone)}</a>` : todo('Phone to be added')}</li>
      ${c.email ? `<li><a href="mailto:${e(c.email)}">${e(c.email)}</a></li>` : ''}
      <li>${e(addr)}</li>${socials.map(([k, v]) => `<li><a href="${e(v)}" rel="me noopener">${cap(k)}</a></li>`).join('')}</ul></div>
  </div>
  <p class="wrap legal">© ${new Date().getFullYear()} ${e(name)}. All rights reserved.</p>
</footer>
<nav class="quick" aria-label="Quick contact">${tel ? `<a class="call" href="tel:${tel}" aria-label="Call ${e(c.phone)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15.500 15.500 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z"/></svg></a>` : ''}${wa ? `<a class="wa" href="https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${name}, I would like to discuss a construction project.`)}" rel="noopener" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.500-1.200A9 9 0 1 0 12 3z"/><path d="M8.500 8.500c0 4 3 7 7 7l1-2-2.300-1.200-1 1c-1.300-.5-2-1.300-2.500-2.500l1-1L10.500 7.500z"/></svg></a>` : ''}</nav>`;
const calcUrl = 'guides/construction-material-calculator.html';
const page = ({ file, title, desc, body, ld, home, script }) => {
  const up = '../'.repeat(file.split('/').length - 1), url = file === 'index.html' ? '' : file;
  const T = `${title} | ${name}`.length > 68 ? title : `${title} | ${name}`; // long titles get cut in search results
  const html = `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(T)}</title>
<meta name="description" content="${e(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
${site ? `<link rel="canonical" href="${abs(url)}">\n<meta property="og:url" content="${abs(url)}">` : ''}
<meta property="og:type" content="${file.startsWith('guides') && file !== calcUrl ? 'article' : 'website'}">
<meta property="og:site_name" content="${e(name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${e(T)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="${site ? abs('assets/images/og-image.jpg') : up + 'assets/images/og-image.jpg'}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="IN-TN"><meta name="geo.placename" content="${e(city)}">
${c.googleSiteVerification ? `<meta name="google-site-verification" content="${e(c.googleSiteVerification)}">` : ''}
<meta name="theme-color" content="#0047AB">
<link rel="icon" href="${up}assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}assets/icons/icon-180.png">
<link rel="manifest" href="${up}site.webmanifest">
<link rel="preload" href="${up}assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
${home ? `<link rel="preload" as="image" href="${up}assets/images/hero-1600.webp" imagesrcset="${up}assets/images/hero-800.webp 800w, ${up}assets/images/hero-1600.webp 1600w" imagesizes="100vw">` : ''}
<link rel="stylesheet" href="${up}css/style.css">
<link rel="stylesheet" href="${up}css/animations.css">
<link rel="stylesheet" href="${up}css/responsive.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
${c.googleAnalyticsId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${e(c.googleAnalyticsId)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${e(c.googleAnalyticsId)}')</script>` : ''}
</head>
<body id="top">${nav(up, home)}
<main id="main">
${body(up)}
</main>
${footer(up)}
${c.popup?.enabled && c.packages?.length && file !== '404.html' ? offer(up, file.startsWith('guides/') ? c.popup.guideDelaySeconds : c.popup.delaySeconds) : ''}
<script src="${up}js/main.js" defer></script>
${script ? `<script src="${up}js/${script}" defer></script>` : ''}
${home ? `<script src="${up}js/scroll.js" defer></script>` : ''}
</body>
</html>
`.replace(/\n{2,}/g, '\n');
  mkdirSync(new URL(file.includes('/') ? file.replace(/[^/]+$/, '') : '.', root), { recursive: true });
  writeFileSync(new URL(file, root), html); written.push(url);
};
const written = [];
const qa = (list, up) => `<div class="qa">${list.map(([q, a, link]) => `<details><summary>${e(q)}</summary><p>${e(a)}${link ? ` <a href="${up}${link}">Read the plan approval guide</a>.` : ''}</p></details>`).join('')}</div>`;
const field = (id, label, input, wide) => `<div class="field${wide ? ' wide' : ''}"><label for="${id}">${label}</label>${input}</div>`;
const sel = (id, opts) => `<select id="${id}" name="${id}"><option value="">Choose one</option>${opts.map(o => `<option>${e(o)}</option>`).join('')}</select>`;

/* ---------- packages and estimator ---------- */
const count = ['no', 'one', 'two', 'three', 'four', 'five', 'six'][c.packages.length] || c.packages.length;
const packages = (up, full) => { const P = c.packages, pick = Math.max(0, P.findIndex(p => p.popular));
  return `
<section class="packages dark" id="packages" aria-labelledby="pk-h" data-pick="${pick}">
  <div class="wrap"><h2 id="pk-h">${full ? 'Choose a package' : 'Clear rates, named materials.'}</h2><p class="intro">Choose a package, enter your built-up area and see a starting figure. Open any heading below to see what is included.</p>
  <form class="est" novalidate><fieldset><legend>Package</legend>${P.map((p, i) => `<label><input type="radio" name="pkg" value="${i}"${i === pick ? ' checked' : ''}><span>${e(p.name)}</span></label>`).join('')}</fieldset>
    <div class="area"><label for="area">Built-up area in sq ft</label><input id="area" type="number" inputmode="numeric" min="100" max="50000" step="50" value="1200"></div>
    <output for="area" aria-live="polite"><b></b><span></span></output><a class="btn" href="#contact">Get a detailed quote</a></form>
  <div class="plans">${P.map((p, i) => `<article class="plan p${i}${p.popular ? ' top' : ''}">${p.popular ? '<span class="ribbon">Most Popular</span>' : ''}<h3>${e(p.name)}</h3><p class="rate">Rs. ${p.rate.join(' - ')} <span>/ Sq.Ft</span></p><ul><li>Min Area: ${inr(p.minArea)} Sq.Ft</li>${p.details ? '' : p.items.map(t => `<li>${e(t)}</li>`).join('')}</ul>${p.details ? `<div class="specs">${Object.entries(p.details).map(([k, v], n) => `<details data-k="${n}"${k === 'Structure' ? ' open' : ''}><summary>${e(k)}</summary><ul${k.includes('not included') ? ' class="no"' : ''}>${v.map(t => `<li>${e(t)}</li>`).join('')}</ul></details>`).join('')}</div>` : ''}<a class="btn" href="#contact" data-plan="${i}" aria-label="Book now: ${e(p.name)}">Book Now</a></article>`).join('')}</div>
  <p class="calc-link">${full ? '' : `<a href="${up}packages.html">Compare all ${count} packages</a> `}<a href="${up}${calcUrl}">Work out the cement, steel, bricks and sand for your house</a></p><p class="note">Starting figures for budgeting, not a quotation. The final list of materials and brands is written in your agreement.</p></div>
  <script type="application/json" class="pk-data">${JSON.stringify(P.map(p => ({ n: p.name, r: p.rate, m: p.minArea })))}</script>
</section>
`; };

/* ---------- completed and ongoing projects ---------- */
const work = up => { const W = c.siteWork, box = (k, title, text, img, alt, btn, msg) => { const list = W[k] || [];
    return `<article class="w-box ${k}"><h3>${title}</h3>${list.length ? `<ul class="w-list">${list.map(p => `<li>${p.image ? `<img src="${up}${e(p.image)}" alt="${e(p.name)}${p.place ? ', ' + e(p.place) : ''}" loading="lazy" decoding="async">` : ''}<div><b>${e(p.name)}</b><span>${[p.place, p.area && `${inr(+p.area)} sq ft`, p.status].filter(Boolean).map(e).join(', ')}</span></div></li>`).join('')}</ul>` : `<div class="frame">${pic(img, alt, up, { sizes: '(min-width:900px) 45vw, 100vw', h: img === 'interior' ? 1000 : 900 })}</div>`}<p>${text}</p><a class="btn" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" rel="noopener">${btn}</a></article>`; };
  return `
<section class="work light" id="our-projects" aria-labelledby="wk-h"><div class="wrap"><h2 id="wk-h">Our projects</h2><p class="intro">See the work for yourself before you decide.</p>
  <div class="w-grid">${box('completed', 'Completed projects', 'Ask us for photos of finished homes, or visit one with our engineer.', 'interior', 'Bright living room with a wide window and wooden table', 'Ask for finished projects', `Hello ${name}, please share details of your completed projects.`)}${box('ongoing', 'Ongoing projects', 'Visit a site where work is going on. Check the steel, concrete and brickwork with our engineer.', 'stage-structure', 'Concrete columns and slab of a house under construction', 'Visit a running site', `Hello ${name}, I would like to visit one of your ongoing sites.`)}</div></div>
</section>
`; };

/* ---------- material brand strip ---------- */
// Shows the official logo when a file named after the brand is in assets/brands (tata-tiscon.png), otherwise the name with an icon.
const brandSlug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const brandFiles = existsSync(new URL('assets/brands/', root)) ? readdirSync(new URL('assets/brands/', root)) : [];
const brandLogo = b => { if (b.logo && brandFiles.includes(b.logo)) return b.logo;
  const find = clean => brandFiles.find(f => /\.(svg|png|webp|jpe?g)$/i.test(f) && clean(brandSlug(f.replace(/\.[^.]+$/, ''))) === brandSlug(b.name));
  return find(s => s) || find(s => s.replace(/-logo$/, '')); };
const brandIcon = { Wires: 'M13 3L6 13.500h5L10.500 21 18 10h-5.500z', Steel: 'M4 7h16M4 12h16M4 17h16M7 5v4M12 5v4M17 5v4M7 15v4M12 15v4M17 15v4', Cement: 'M7 4h10l1.500 3v13H5.500V7zM5.500 7h13M9 12h6M9 15.500h6', Electrical: 'M13 3L6 13.500h5L10.500 21 18 10h-5.500z', Pipes: 'M3 8h9a5 5 0 0 1 5 5v7M3 14h7a1 1 0 0 1 1 1v5M3 6v10M9 20h10' };
const strip = up => { const list = c.brands.items.filter(b => !c.brands.onlyWithLogo || brandLogo(b)).map(b => { const has = brandLogo(b);
    return `<li class="m-${brandSlug(b.type)}">${has ? `<img src="${up}assets/brands/${e(encodeURIComponent(has))}" alt="${e(b.name)}" height="60" decoding="async">` : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${brandIcon[b.type] || brandIcon.Pipes}"/></svg><b>${e(b.name)}</b>`}<span>${e(b.type)}</span></li>`; }).join('');
  return `
<section class="brands" aria-labelledby="br-h"><h2 id="br-h">${e(c.brands.title)}</h2>
  <div class="belt"><ul>${list}</ul><ul aria-hidden="true">${list.replace(/alt="[^"]*"/g, 'alt=""')}</ul></div>
</section>
`; };

/* ---------- offer pop-up ---------- */
const offer = (up, delay) => { const o = c.popup, low = c.packages.reduce((a, b) => Math.min(...b.rate) < Math.min(...a.rate) ? b : a), price = +String(o.startingPrice).replace(/\D/g, '') || Math.min(...low.rate);
  return `
<dialog class="offer" data-wa="${wa}" data-company="${e(name)}" data-delay="${Number.isFinite(+delay) ? +delay : 2}" data-repeat="${+o.repeatMinutes || 0}" data-once="${!!o.oncePerVisit}" data-again="${e(o.repeatHeadline)}" aria-labelledby="of-h"><button type="button" class="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
  <div class="o-pic"><img src="${up}assets/images/residential-800.webp" srcset="${up}assets/images/residential-800.webp 800w, ${up}assets/images/residential-1600.webp 1600w" sizes="(min-width:621px) 760px, 100vw" width="800" height="500" alt="White two-storey villa with a brick stair tower"><p class="badge"><span>Starts from</span><b>₹${inr(price)}*</b><span>per sq ft</span></p><p class="o-tag">${e(c.tagline)}<small>${e(c.contactPerson)}</small></p></div>
  <div class="o-main"><h2 id="of-h" tabindex="-1">${e(o.headline)}</h2><p class="o-text">${e(o.text)}</p>
    <ul>${o.points.map(s => `<li>${e(s)}</li>`).join('')}</ul>
    <form class="o-form" novalidate><div><label for="of-name">Your name</label><input id="of-name" name="name" autocomplete="name"></div><div><label for="of-phone">Phone number</label><input id="of-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel"></div>
      <button class="btn" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 8.5c0 4 3 7 7 7l1-2-2.3-1.2-1 1c-1.3-.5-2-1.300-2.500-2.500l1-1L10.500 7.500z"/></svg> Get my free quote</button><p class="o-status" role="status"></p></form>
    <small>We also save your details so that we can call you back.</small>
    ${tel ? `<a class="btn ghost call-now" href="tel:${tel}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15.500 15.500 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z"/></svg> Call ${e(c.phone)}</a>` : ''}
    <small>*${o.startingPrice ? 'Conditions apply. Call us for details.' : `${e(low.name)} package, from ${inr(low.minArea)} sq ft.`}</small></div>
</dialog>`; };

/* ---------- contact section ---------- */
const contact = (up, h = 'h2', head = 'Let’s Build Something Extraordinary.') => `
<section class="contact dark" id="contact" aria-labelledby="k-h">
  <div class="wrap k-grid"><div><${h} id="k-h">${e(head)}</${h}><p class="intro">Tell us about your plot and plans. Your message opens in ${wa || !c.email ? 'WhatsApp' : 'your email app'}, ready to send.</p>
    <dl>${c.contactPerson ? `<div><dt>Contact</dt><dd>${e(c.contactPerson)}</dd></div>` : ''}<div><dt>Phone</dt><dd>${tel ? `<a href="tel:${tel}">${e(c.phone)}</a>` : todo('Phone number to be added')}</dd></div>
    <div><dt>WhatsApp</dt><dd>${wa ? `<a href="https://wa.me/${wa}" rel="noopener">Chat with us</a>` : todo('WhatsApp number to be added')}</dd></div>
    ${c.email ? `<div><dt>Email</dt><dd><a href="mailto:${e(c.email)}">${e(c.email)}</a></dd></div>` : ''}
    <div><dt>Office</dt><dd>${c.address.street ? e(addr) : `${todo('Street address to be added')}<br>${e(addr)}`}${c.mapUrl ? `<br><a href="${e(c.mapUrl)}" rel="noopener">Get directions</a>` : ''}</dd></div>
    <div><dt>Follow us</dt><dd>${socials.length ? socials.map(([k, v]) => `<a href="${e(v)}" rel="me noopener">${cap(k)}</a>`).join(', ') : todo('Social media links to be added')}</dd></div></dl></div>
  <form id="enquiry" data-wa="${wa}" data-email="${e(c.email)}" data-company="${e(name)}" novalidate>
    ${field('name', 'Name', '<input id="name" name="name" autocomplete="name" required>')}
    ${field('phone', 'Phone', '<input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required>')}
    ${field('email', 'Email <small>(optional)</small>', '<input id="email" name="email" type="email" autocomplete="email">')}
    ${field('type', 'Project type', sel('type', [...services.map(s => s.name), 'Renovation or extension', 'Not sure yet']))}
    ${field('location', 'Project location', '<input id="location" name="location" placeholder="Area or village">')}
    ${field('budget', 'Estimated budget', sel('budget', ['Below ₹25 lakh', '₹25 to 50 lakh', '₹50 lakh to ₹1 crore', '₹1 to 3 crore', 'Above ₹3 crore', 'Not decided']))}
    ${field('details', 'Project description', '<textarea id="details" name="details" rows="4" placeholder="Plot size, number of floors, when you want to start"></textarea>', 1)}
    <div class="field wide"><button class="btn" type="submit">${wa || !c.email ? 'Send on WhatsApp' : 'Send by email'}</button><p class="status" role="status"></p><small>We also save your details so that we can call you back.</small></div>
  </form></div>
</section>`;

/* ---------- home ---------- */
page({ file: 'index.html', home: true, title: `Construction Company in ${city}`,
  desc: `${name} builds houses, commercial and industrial buildings in ${city}. Architectural design, structural engineering and turnkey construction under one team.`,
  ld: [business(), { '@type': 'WebSite', name, ...(site && { url: site }), inLanguage: 'en-IN' }, faqLd(faq)],
  body: up => `
<section class="hero" aria-labelledby="h1">
  <div class="media">${pic('hero', 'Brick house under construction with scaffolding and a tower crane at golden hour, Western Ghats behind', up, { eager: 1, h: 900 })}${video(up + 'assets/videos/01-construction-site.mp4', 'hero', up, 'House under construction at golden hour')}</div>
  <div class="wrap hero-text">
    <p class="kicker">BUILDING TOMORROW</p>
    <h1 id="h1"><span class="line"><span>We Build More</span></span> <span class="line"><span>Than Structures.</span></span> <span class="line"><span>We Build Legacies.</span></span></h1>
    <p class="lede">From architectural vision to structural excellence, we transform ideas into exceptional spaces built for generations.</p>
    <div class="cta"><a class="btn" href="#projects">Explore Our Designs</a><a class="btn ghost" href="#contact">Start Your Project</a></div>
  </div>
  <div class="wrap hero-foot"><p>${e(c.tagline)} in ${e(city)}</p></div>
</section>
${c.brands?.items?.length ? strip(up) : ''}
<section class="journey light" id="journey" aria-labelledby="j-h">
  <div class="wrap j-grid">
    <div class="j-left"><h2 id="j-h">Every Great Structure Begins With a Vision.</h2><p class="intro">Six stages take you from an empty plot to a front door key. You approve each one before the next begins.</p>
      <div class="film" data-film>${film(up)}</div></div>
    <ol class="j-steps">${journey.map((s, i) => `<li data-a="${s.a}"><span class="num">${i + 1}</span><div><h3>${e(s.t)}</h3><p>${e(s.d)}</p></div></li>`).join('')}</ol>
  </div>
</section>

<section class="expertise dark" id="expertise" aria-labelledby="e-h">
  <div class="wrap"><h2 id="e-h">Engineering Excellence. Exceptional Execution.</h2><p class="intro">Take one service or the whole job. The same team of designers, engineers and site supervisors stands behind each.</p>
  <div class="services">${services.map(s => `<article><a href="${up}services/${s.slug}.html"><div class="frame">${pic(s.img, s.alt, up, { sizes: '(min-width:900px) 55vw, 100vw' })}</div><h3>${e(s.name)}</h3><p>${e(s.short)}</p><span class="more">Explore service</span></a></article>`).join('')}</div>
  <h3 class="x-h">Also handled by our team</h3><ul class="extras">${extras.map(([t, d]) => `<li><b>${e(t)}</b><span>${e(d)}</span></li>`).join('')}</ul></div>
</section>

<section class="projects light" id="projects" aria-labelledby="p-h">
  <div class="wrap p-head"><div><h2 id="p-h">Structures That Speak for Themselves.</h2><p class="intro">Design ideas for homes, apartments, offices, factories and shops. Pick one you like and we will plan it for your plot and budget.</p></div>
</div>
  <div class="rail" tabindex="0" role="region" aria-label="Building designs">${c.projects.map((p, i) => `<article><div class="frame">${pic(p.image, p.alt, up, { sizes: '(min-width:900px) 60vw, 86vw' })}</div><div class="p-text"><div><h3>${e(p.name)}</h3><p class="meta">${[p.category, p.location].filter(Boolean).map(e).join('<br>')}</p></div><div><p>${e(p.text)}</p><button type="button" class="more" data-project="${i}" aria-haspopup="dialog">View design</button></div></div></article>`).join('')}</div>
  ${c.projects.map((p, i) => `<dialog id="project-${i}" aria-labelledby="pd-${i}"><button type="button" class="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>${pic(p.image, p.alt, up)}<div class="d-text"><h3 id="pd-${i}">${e(p.name)}</h3><p class="meta">${[p.category, p.location].filter(Boolean).map(e).join('<br>')}</p><ul>${p.detail.map(d => `<li>${e(d)}</li>`).join('')}</ul><a class="btn" href="#contact" data-close>Plan a building like this</a></div></dialog>`).join('')}
</section>

${c.siteWork ? work(up) : ''}
<section class="transform" id="transformation" aria-labelledby="t-h" data-film>
  ${film(up)}<div class="t-shade"></div>
  <div class="wrap t-title"><h2 id="t-h">From Ground to Greatness.</h2><p>Every foundation represents a commitment. Every structure reflects precision, planning, and engineering excellence.</p></div>
  <div class="level" aria-hidden="true"><div class="level-rail"><i></i></div><p><b>+0.00 m</b><span>Ground</span></p></div>
</section>
<section class="compare dark" aria-labelledby="c-h"><div class="wrap"><h2 id="c-h">Same view, two moments.</h2><p class="intro">Drag the handle to move between brickwork and handover.</p>
  <div class="ba" style="--x:50%"><img src="${up}assets/images/after.webp" width="1280" height="720" alt="The finished house with garden, driveway and palms" loading="lazy"><img class="before" src="${up}assets/images/before.webp" width="1280" height="720" alt="The same house as bare brickwork inside scaffolding" loading="lazy"><span class="tag l">Before</span><span class="tag r">After</span><i class="handle" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></i><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div></div>
</section>

<section class="why light" id="why" aria-labelledby="w-h">
  <div class="wrap why-grid"><div class="why-left"><h2 id="w-h">Built on Trust. Driven by Excellence.</h2><figure>${pic('structural', 'Two workers in helmets and reflective vests on a reinforced concrete slab', up, { sizes: '(min-width:900px) 40vw, 100vw' })}<video class="loop" muted loop playsinline preload="none" data-src="https://videos.pexels.com/video-files/38588318/16389223_1280_720_25fps.mp4" aria-hidden="true"></video></figure></div>
  <ul>${values.map(([t, d, i]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><h3>${t}</h3><p>${e(d)}</p></li>`).join('')}</ul></div>
</section>

${c.packages?.length ? packages(up) : ''}
<section class="questions" id="questions" aria-labelledby="q-h">
  <div class="wrap q-grid"><div><h2 id="q-h">Building in ${e(city)}: common questions</h2>
    <h3>Areas we serve</h3><p class="areas">${c.areas.map(e).join(', ')} and nearby.</p>
    <h3 id="guides">Free guides</h3><ul class="g-links"><li><a href="${up}${calcUrl}">Construction material calculator</a></li>${guides.map(g => `<li><a href="${up}guides/${g.slug}.html">${e(g.title)}</a></li>`).join('')}</ul></div>
  ${qa(faq, up)}</div>
</section>

<section class="reveal-s" aria-labelledby="r-h">
  <div class="media">${pic('reveal', 'Completed white and brick villa with lawn, driveway and two palms at golden hour', up, { h: 900 })}${video(up + 'assets/videos/04-completed-reveal.mp4', 'reveal', up, 'Camera moving around the completed villa')}</div>
  <div class="wrap"><h2 id="r-h">Your Vision. Our Engineering. One Extraordinary Result.</h2><p class="lede">Let’s create spaces that inspire, perform, and stand the test of time.</p><a class="btn" href="#contact">Start Your Construction Journey</a></div>
</section>

${contact(up)}` });

/* ---------- service pages ---------- */
for (const s of services) page({ file: `services/${s.slug}.html`, title: s.title, desc: s.desc,
  ld: [business(), { '@type': 'Service', name: s.title, serviceType: s.name, description: s.desc, provider: { '@id': (site || '') + '#business' }, areaServed: { '@type': 'City', name: city } }, faqLd(s.faq), crumbs(['Home', ''], [s.name, `services/${s.slug}.html`])],
  body: up => `
<section class="p-hero dark"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="${up}index.html">Home</a> / <a href="${up}index.html#expertise">Services</a> / <span aria-current="page">${e(s.name)}</span></nav><h1>${e(s.title)}</h1><p class="intro">${e(s.intro)}</p><a class="btn" href="${up}index.html#contact">Start your project</a></div><div class="p-img">${pic(s.img, s.alt, up, { eager: 1 })}</div></section>
<section class="light body"><div class="wrap two"><div><h2>What we take care of</h2><ul class="ticks">${s.inc.map(i => `<li>${e(i)}</li>`).join('')}</ul></div><div><h2>How we approach it</h2><p>${e(s.how)}</p></div></div></section>
<section class="body plain"><div class="wrap two"><h2>Questions we hear often</h2>${qa(s.faq, up)}</div></section>
<section class="light body others"><div class="wrap"><h2>Other services</h2><ul>${services.filter(o => o !== s).map(o => `<li><a href="${o.slug}.html">${e(o.name)}</a><span>${e(o.short)}</span></li>`).join('')}</ul></div></section>` });

/* ---------- guides ---------- */
const table = v => `<div class="t-scroll" tabindex="0" role="region" aria-label="Table"><table class="sizes"><thead><tr>${v[0].map(h => h ? `<th scope="col">${e(h)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${v.slice(1).map(r => `<tr>${r.map((x, i) => i ? `<td>${e(x)}</td>` : `<th scope="row">${e(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const lakh = v => `₹${(v / 1e5).toFixed(2).replace(/\.?0+$/, '')} lakh`;
const costs = () => table([['Built-up area', ...c.packages.map(p => p.name)], ['Rate per sq ft', ...c.packages.map(p => '₹' + p.rate.map(inr).join(' to ₹'))], ...[1000, 1200, 1500, 2000, 2500].map(a => [`${inr(a)} sq ft`, ...c.packages.map(p => a < p.minArea ? `From ${inr(p.minArea)} sq ft` : p.rate.map(r => lakh(r * a)).join(' to '))])]);
const block = ([k, v], up) => ({ h: () => `<h2>${e(v)}</h2>`, p: () => `<p>${e(v)}</p>`, ul: () => `<ul class="ticks">${v.map(i => `<li>${e(i)}</li>`).join('')}</ul>`, table: () => table(v), costs, link: () => `<p><a href="${up}${v[1]}">${e(v[0])}</a></p>`,
  links: () => `<h2>Official links</h2><ul class="g-links">${v.map(([t, u]) => `<li><a href="${e(u)}" rel="noopener">${e(t)}</a></li>`).join('')}</ul>` })[k]();
const low = Math.min(...c.packages.flatMap(p => p.rate)), high = Math.max(...c.packages.flatMap(p => p.rate));
for (const g of guides) { const answer = g.answer || (g.slug.startsWith('house-construction-cost') && `Our rates run from ₹${inr(low)} to ₹${inr(high)} per sq ft. A 1,200 sq ft house costs about ${lakh(low * 1200)} to ${lakh(high * 1200)}, depending on the package.`);
  page({ file: `guides/${g.slug}.html`, title: g.title, desc: g.desc,
  ld: [business(), { '@type': 'Article', headline: g.title, description: g.desc, dateModified: today, author: { '@type': 'Organization', name }, publisher: { '@id': (site || '') + '#business' } }, ...(g.faq ? [faqLd(g.faq)] : []), crumbs(['Home', ''], [g.title, `guides/${g.slug}.html`])],
  body: up => `<article class="guide light"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="${up}index.html">Home</a> / <span aria-current="page">Guide</span></nav><h1>${e(g.title)}</h1><p class="intro">${e(g.lead)}</p>${answer ? `<p class="answer"><b>Short answer:</b> ${e(answer)}</p>` : ''}${g.body.map(b => block(b, up)).join('')}${g.faq ? `<h2>Common questions</h2>${qa(g.faq, up)}` : ''}<p><a class="btn" href="${up}index.html#contact">Talk to us about your plot</a></p><h2>More guides</h2><ul class="g-links">${guides.filter(o => o !== g).map(o => `<li><a href="${o.slug}.html">${e(o.title)}</a></li>`).join('')}</ul></div></article>` }); }

/* ---------- material calculator ---------- */
const K = c.calculator, extra = 1 + K.wallsPercent / 100;
const range = (m, a) => { const r = v => Math.round(v * a / m.round) * m.round; return `${inr(r(m.min))} to ${inr(r(m.max))}`; };
const rooms = [['Hall', 16, 12], ['Kitchen', 10, 10], ['Bedroom 1', 12, 12], ['Bedroom 2', 12, 10], ['Bathroom 1', 8, 5], ['Bathroom 2', 7, 4]];
const per = n => K.perSqFt.find(m => m.name.startsWith(n));
const calcFaq = [
  ['How many bags of cement are needed for a 1,000 sq ft house?', `About ${range(per('Cement'), 1000)} bags of 50 kg for a normal concrete-framed house. That covers concrete, brickwork, plaster and flooring. Deep foundations or thicker slabs need more.`],
  ['How much steel is needed per square foot?', `Plan for ${per('Steel').min} to ${per('Steel').max} kg for each square foot of built-up area. A 1,000 sq ft house needs roughly ${range(per('Steel'), 1000)} kg. The structural design gives the exact weight and bar sizes.`],
  ['How do I find built-up area from room sizes?', `Multiply length by width for each room and add them up. Then add about ${K.wallsPercent}% for walls, passages and stairs. The calculator does this for you.`],
  ['Can I order materials from these figures?', 'No. They are planning figures. Order from the quantities in your structural drawings, because soil, spans and the number of floors change the result.']];
page({ file: calcUrl, script: 'calculator.js', title: 'Construction Material Calculator: Cement, Steel, Bricks', desc: `Free house construction calculator. Enter room sizes or built-up area to get cement bags, steel, bricks, sand and aggregate, plus building cost in ${city}.`,
  ld: [business(), { '@type': 'WebApplication', name: 'House construction material calculator', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' }, provider: { '@id': (site || '') + '#business' }, ...(site && { url: abs(calcUrl) }) }, faqLd(calcFaq), crumbs(['Home', ''], ['Construction material calculator', calcUrl])],
  body: up => `
<section class="calc dark" aria-labelledby="calc-h"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="${up}index.html">Home</a> / <span aria-current="page">Material calculator</span></nav>
  <h1 id="calc-h">Construction material calculator</h1><p class="intro">Enter your room sizes or built-up area. See how much cement, steel, brick, sand and aggregate your house needs, and what it may cost to build in ${e(city)}.</p>
  <form class="calc-grid" novalidate>
    <div class="calc-in">
      <fieldset class="tabs"><legend>Calculate from</legend><label><input type="radio" name="mode" value="rooms" checked><span>Room sizes</span></label><label><input type="radio" name="mode" value="area"><span>Built-up area</span></label></fieldset>
      <div class="by-rooms"><p class="hint">Length and width in feet. Change these sample rooms to match your plan.</p>
        <div class="r-head" aria-hidden="true"><span>Room</span><span>Length</span><span>Width</span><span></span></div>
        <ol class="rooms">${rooms.map(r => `<li><input name="room" aria-label="Room name" value="${r[0]}"><input name="len" type="number" inputmode="decimal" min="1" max="200" step="any" aria-label="Length in feet" value="${r[1]}"><input name="wid" type="number" inputmode="decimal" min="1" max="200" step="any" aria-label="Width in feet" value="${r[2]}"><button type="button" class="del" aria-label="Remove ${r[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`).join('')}</ol>
        <button type="button" class="add">Add a room</button></div>
      <div class="by-area" hidden><label for="sqft">Built-up area of one floor, in sq ft</label><input id="sqft" type="number" inputmode="numeric" min="100" max="20000" value="1000"></div>
      <div class="pair"><div><label for="floors">Floors like this</label><select id="floors"><option value="1">1 (ground only)</option><option value="2">2 (G + 1)</option><option value="3">3 (G + 2)</option><option value="4">4 (G + 3)</option></select></div>
      <div><label for="pack">Package for the cost</label><select id="pack">${c.packages.map((p, i) => `<option value="${i}"${p.popular ? ' selected' : ''}>${e(p.name)}</option>`).join('')}</select></div></div>
    </div>
    <div class="calc-out" role="region" aria-label="Your result"><div aria-live="polite"><p class="sum"><span>Total built-up area</span><b class="total">-</b><small class="how"></small></p></div>
      <table><caption class="sr">Material quantities</caption><tbody>${K.perSqFt.map(m => `<tr><th scope="row">${e(m.name)}<small>${e(m.note)}</small></th><td><b>-</b> ${e(m.unit)}</td></tr>`).join('')}</tbody></table>
      <p class="cost"><span>Estimated building cost</span><b>-</b><small></small></p>
      <button class="btn" type="submit">Send this to LPK on WhatsApp</button><p class="status" role="status"></p></div>
  </form>
  <p class="note">Planning figures for a normal concrete-framed house, not a quotation or a structural design. The cost includes labour and materials at our package rates.</p></div>
  <script type="application/json" class="calc-data">${JSON.stringify({ walls: K.wallsPercent, mats: K.perSqFt.map(({ name, unit, min, max, round }) => ({ name, unit, min, max, round })), packs: c.packages.map(p => ({ n: p.name, r: p.rate, m: p.minArea })), wa, company: name }).replace(/</g, '\\u003c')}</script>
</section>
<section class="light body"><div class="wrap"><h2>Material needed for common house sizes</h2><p class="intro">Total built-up area across all floors.</p>
  <div class="t-scroll" tabindex="0" role="region" aria-label="Material table"><table class="sizes"><thead><tr><th scope="col">Built-up area</th>${K.perSqFt.map(m => `<th scope="col">${e(m.name.split(' (')[0])}<small>${e(m.unit)}</small></th>`).join('')}</tr></thead><tbody>${[600, 800, 1000, 1200, 1500, 2000].map(a => `<tr><th scope="row">${inr(a)} sq ft</th>${K.perSqFt.map(m => `<td>${range(m, a)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="body plain"><div class="wrap two"><div><h2>How the calculation works</h2><p>Room areas are added together, then increased by ${K.wallsPercent}% for walls, passages and stairs. That gives the built-up area of one floor. We multiply it by the number of floors, then by the usual quantity of each material per square foot.</p><ul class="ticks">${K.perSqFt.map(m => `<li>${e(m.name)}: ${m.min} to ${m.max} ${e(m.unit)} per sq ft</li>`).join('')}</ul><p>Your soil, column spacing and number of floors change the real figure. <a href="${up}services/structural-engineering-coimbatore.html">A structural design</a> gives exact quantities.</p></div><div><h2>Common questions</h2>${qa(calcFaq, up)}</div></div></section>
<section class="light body"><div class="wrap"><h2>Want exact quantities for your plot?</h2><p class="intro">Send us your plan or plot size. We will prepare a detailed estimate.</p><p><a class="btn" href="${up}index.html#contact">Get a detailed quote</a></p></div></section>` });

/* ---------- about, packages, designs, contact ---------- */
const crumb = (up, t) => `<nav class="crumb" aria-label="Breadcrumb"><a href="${up}index.html">Home</a> / <span aria-current="page">${t}</span></nav>`;
page({ file: 'about.html', title: 'About Us', desc: `About ${name}: a building contractor in ${city} led by ${c.contactPerson}. How we design, build and hand over homes and commercial buildings.`,
  ld: [business(), { '@type': 'AboutPage', name: `About ${name}`, about: { '@id': (site || '') + '#business' } }, crumbs(['Home', ''], ['About us', 'about.html'])],
  body: up => `
<section class="p-hero dark"><div class="wrap">${crumb(up, 'About us')}<h1>About ${e(name)}</h1><p class="intro">We are a building construction company in ${e(city)}, led by ${e(c.contactPerson)}. One team handles your design, structure, approvals and site work, so you have one person to call.</p><a class="btn" href="contact.html">Talk to us</a></div><div class="p-img">${pic('structural', 'Two workers in helmets and reflective vests on a reinforced concrete slab', up, { eager: 1 })}</div></section>
<section class="light body"><div class="wrap two"><div><h2>What we build</h2><ul class="ticks">${services.slice(0, 3).map(s => `<li><a href="services/${s.slug}.html">${e(s.name)}</a>: ${e(s.short)}</li>`).join('')}</ul></div><div><h2>What we also do</h2><ul class="ticks">${services.slice(3).map(s => `<li><a href="services/${s.slug}.html">${e(s.name)}</a>: ${e(s.short)}</li>`).join('')}</ul></div></div></section>
<section class="why body plain"><div class="wrap"><h2>What you can expect from us</h2><ul class="v-grid">${values.map(([t, d, i]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><h3>${t}</h3><p>${e(d)}</p></li>`).join('')}</ul></div></section>
<section class="light body"><div class="wrap two"><div><h2>Where we work</h2><p>${c.areas.map(e).join(', ')} and nearby places around ${e(city)}.</p></div><div><h2>Our office</h2><p>${e(addr)}</p><p>${tel ? `<a href="tel:${tel}">${e(c.phone)}</a>` : ''}${c.mapUrl ? `<br><a href="${e(c.mapUrl)}" rel="noopener">Get directions</a>` : ''}</p></div></div></section>` });

const rowNames = ['Steel', 'Cement', 'Pipes', 'Electrical', 'Elevation'];
const pkFaq = [
  ['What is built-up area?', 'The total area of all floors, including walls, stairs and covered balconies. The package rate is multiplied by this area.'],
  ['Can I change a brand or finish?', 'Yes. Tell us what you prefer before work starts and we will revise the rate and write it into the agreement.'],
  ['What if my house is smaller than the minimum area?', 'Call us. Small houses can still be built, but the rate per square foot is worked out separately.']];
page({ file: 'packages.html', title: `House Construction Packages and Rates in ${city}`, desc: `House construction packages in ${city} from ₹${inr(low)} per sq ft. Compare steel, cement, pipe and electrical brands in each package and estimate your cost.`,
  ld: [business(), faqLd(pkFaq), crumbs(['Home', ''], ['Packages', 'packages.html'])],
  body: up => `
<section class="p-hero dark slim"><div class="wrap">${crumb(up, 'Packages')}<h1>House construction packages and rates</h1><p class="intro">${count[0].toUpperCase() + count.slice(1)} packages from ₹${inr(low)} to ₹${inr(high)} per sq ft. Every package names the brands we use, so you know what you are paying for.</p></div></section>
${packages(up, 1)}
<section class="light body"><div class="wrap"><h2>Compare the packages</h2>${table([['', ...c.packages.map(p => p.name)], ['Rate per sq ft', ...c.packages.map(p => '₹' + p.rate.map(inr).join(' to ₹'))], ['Minimum area', ...c.packages.map(p => `${inr(p.minArea)} sq ft`)], ...rowNames.map(r => [r, ...c.packages.map(p => (p.items.find(t => t.startsWith(r + ':')) || ': -').split(': ')[1])])])}<p class="calc-link"><a href="guides/house-construction-cost-coimbatore.html">See the total cost for common house sizes</a> <a href="guides/compare-construction-quotes-coimbatore.html">How to compare quotes</a></p></div></section>
<section class="body plain"><div class="wrap two"><h2>Questions about packages</h2>${qa(pkFaq, up)}</div></section>
${contact(up, 'h2', 'Get a quote for your plot')}` });

page({ file: 'designs.html', title: 'House and Building Designs', desc: `Design ideas for villas, apartments, offices, factories and shops from ${name}, ${city}. Pick a design and we will plan it for your plot and budget.`,
  ld: [business(), { '@type': 'CollectionPage', name: 'Building designs', about: { '@id': (site || '') + '#business' } }, crumbs(['Home', ''], ['Designs', 'designs.html'])],
  body: up => `
<section class="p-hero dark slim"><div class="wrap">${crumb(up, 'Designs')}<h1>House and building designs</h1><p class="intro">Design ideas for homes, apartments, offices, factories and shops. Pick one you like and we will plan it for your plot and budget.</p></div></section>
<section class="light body"><div class="wrap d-list">${c.projects.map((p, i) => `<article>${pic(p.image, p.alt, up, { sizes: '(min-width:900px) 50vw, 100vw', eager: i === 0 })}<div><p class="meta">${e(p.category)}</p><h2>${e(p.name)}</h2><p>${e(p.text)}</p><ul class="ticks">${p.detail.map(d => `<li>${e(d)}</li>`).join('')}</ul><a class="btn" href="contact.html">Plan a building like this</a></div></article>`).join('')}</div></section>
<section class="body plain"><div class="wrap"><h2>Want a design of your own?</h2><p class="intro">We draw plans and 3D elevations for your plot, and can follow your vastu preference.</p><p class="calc-link"><a href="services/architectural-design-coimbatore.html">See our design service</a></p></div></section>` });

page({ file: 'contact.html', title: 'Contact Us', desc: `Contact ${name} in ${city}. Call or WhatsApp ${c.phone} for a house plan, a site visit or a construction quote.`,
  ld: [business(), { '@type': 'ContactPage', name: `Contact ${name}`, about: { '@id': (site || '') + '#business' } }, crumbs(['Home', ''], ['Contact us', 'contact.html'])],
  body: up => `<div class="k-page">${contact(up, 'h1', `Contact ${name}`)}</div>` });

/* ---------- 404, sitemap, robots, manifest ---------- */
page({ file: '404.html', title: 'Page not found', desc: 'This page does not exist.', ld: [business()], body: () => `<section class="p-hero dark nf"><div class="wrap"><h1>This page isn’t on the drawing.</h1><p class="intro">The address may have changed. Start again from the home page.</p><a class="btn" href="${site || './'}">Go to the home page</a></div></section>` });
if (site) { const f = new URL('404.html', root); writeFileSync(f, readFileSync(f, 'utf8').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="${site}">`).replace('index, follow, max-image-preview:large', 'noindex')); }
const pages = written.filter(p => p !== '404.html');
if (site) writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
else if (existsSync(new URL('sitemap.xml', root))) rmSync(new URL('sitemap.xml', root));
writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${abs('sitemap.xml')}\n` : ''}`);
writeFileSync(new URL('site.webmanifest', root), JSON.stringify({ name, short_name: 'LPK', start_url: './', display: 'browser', background_color: '#ffffff', theme_color: '#0047AB', icons: [192, 512].map(s => ({ src: `assets/icons/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }, null, 2));
const missing = [!tel && 'phone', !wa && 'whatsapp', !c.address.street && 'address.street'].filter(Boolean);
console.log(`Built ${written.length} pages${site ? ' for ' + site : ' (no siteUrl: canonical links and sitemap skipped)'}.${missing.length ? ' Still empty in site.config.json: ' + missing.join(', ') : ''}`);
