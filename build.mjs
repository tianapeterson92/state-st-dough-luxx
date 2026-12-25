// Turns content/*.json into the finished website in dist/. Needs only Node, no packages.
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync } from 'node:fs';

const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const s = read('./content/settings.json');
const menu = read('./content/menu.json').items || [];
const e = v => String(v ?? '').trim().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lines = v => e(v).replace(/\n+/g, '<br>');
const site = (process.env.URL || '').replace(/\/$/, '');
const has = v => String(v ?? '').trim() !== '';

// On Netlify, uploaded photos are shrunk automatically, so a big phone photo still loads fast.
const img = p => process.env.NETLIFY && p?.startsWith('/uploads/') ? `/.netlify/images?url=${encodeURIComponent(p)}&amp;w=1000&amp;q=80` : e(p);
const price = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : null; };
const money = v => { const n = price(v); return n === null ? e(v) : '$' + (Number.isInteger(n) ? n : n.toFixed(2)); };

const shown = menu.filter(i => i.show && has(i.name));
const labelled = i => has(i.ingredients) && has(i.contains);
const canOrder = shown.filter(i => !i.sold_out && labelled(i));
const open = Boolean(s.orders_open) && canOrder.length > 0;
const link = open ? '#order-form' : '#order';
const word = open ? 'Order online' : 'How to order';
const fb = /^https:\/\//.test(s.facebook || '') ? s.facebook : '';
const dv = '<img class="dv" src="/img/divider-bur.svg" alt="" width="500" height="96">';

const card = i => `<article>
<div class="arch">${has(i.photo) ? `<img src="${img(i.photo)}" alt="${e(i.name)}" loading="lazy">` : ''}</div>
<h3>${e(i.name)}</h3>
<p>${e(i.description)}</p>
${i.sold_out ? '<p class="tag">Sold out for now</p>' : (i.sizes || []).filter(z => has(z.size)).map(z => `<p class="pr"><span>${e(z.size)}</span><span>${has(z.price) ? money(z.price) : 'Ask'}</span></p>`).join('')}
</article>`;

const label = i => `<article><h3>${e(i.name)}</h3>
${labelled(i) ? `<p><b>Ingredients</b> ${lines(i.ingredients)}</p><p><b>Contains</b> ${e(i.contains)}</p>${has(i.net_weight) ? `<p><b>Net weight</b> ${e(i.net_weight)}</p>` : ''}<p>Made by ${e(s.owner)}${has(s.label_address) ? ', ' + e(s.label_address) : ''}</p>` : '<p>Full label coming soon. Please ask before you order.</p>'}
</article>`;

const stepper = (id, name) => `<div class="q"><button type="button" data-q="${id}" data-d="-1" aria-label="One fewer ${name}">−</button><input id="${id}" inputmode="numeric" value="0" aria-label="${name} quantity"><button type="button" data-q="${id}" data-d="1" aria-label="One more ${name}">+</button></div>`;
const orderRow = (i, n) => {
  const sizes = (i.sizes || []).filter(z => has(z.size));
  return `<div class="it"><img src="${img(i.photo)}" alt=""><div><h3>${e(i.name)}</h3>${sizes.length
    ? sizes.map((z, k) => `<div class="ln" data-item="${e(i.name)}" data-size="${e(z.size)}" data-price="${price(z.price) ?? ''}"><span>${e(z.size)}${has(z.price) ? ', ' + money(z.price) : ''}</span>${stepper(`q-${n}-${k}`, `${e(i.name)}, ${e(z.size)}`)}</div>`).join('')
    : `<div class="ln" data-item="${e(i.name)}" data-size="" data-price=""><input class="sz" aria-label="${e(i.name)} size or details" placeholder="Size or details">${stepper(`q-${n}-0`, e(i.name))}</div>`}</div></div>`;
};

const form = open ? `<section class="of" id="ofv" aria-labelledby="oft"><div class="w"><div class="p">
<h2 id="oft" tabindex="-1">Order form</h2>${dv}
<form id="f" name="order" method="POST" action="/" data-netlify="true" netlify-honeypot="website" novalidate>
<input type="hidden" name="form-name" value="order"><input type="hidden" name="subject" data-remove-prefix value="New bakery order"><input type="hidden" name="order"><input type="hidden" name="estimated total">
<p hidden><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
<noscript><p class="c">This form needs JavaScript. You can email your order to ${e(s.email)} instead.</p></noscript>
<fieldset><legend>What would you like?</legend>${canOrder.map(orderRow).join('')}</fieldset>
<p id="tot" aria-live="polite"></p>
<fieldset><legend>Your details</legend><div class="g2">
<label>Name<input id="nm" name="name" autocomplete="name"></label>
<label>Phone<input id="ph" name="phone" type="tel" autocomplete="tel"></label>
<label>Email<input id="em" name="email" type="email" autocomplete="email"></label>
<label>Date needed<input id="dt" name="date needed" type="date" data-notice="${Math.max(0, parseInt(s.days_notice, 10) || 0)}"></label>
<label class="a">Allergies or sensitivities<input name="allergies"></label>
<label class="a">Notes or questions<textarea name="notes"></textarea></label></div></fieldset>
<p id="err" role="alert" hidden></p>
<div class="go"><button class="b" id="send">Send my order</button><a class="b o" href="#top">Back to the bakery</a></div>
<p class="c sm">This sends a request. Your order is set once I reply to confirm it.</p></form>
<div id="done" hidden><p class="c">Thank you! I have your order request. I’ll reply to confirm it, with your total and pickup time.</p><p id="sum"></p><div class="go"><a class="b" href="#top">Back to the bakery</a></div></div>
<div id="fail" hidden><p class="c">Your order didn’t go through. Please copy it and email it to<br><a href="mailto:${e(s.email)}">${e(s.email)}</a></p><p id="sum2"></p><div class="go"><button class="b" type="button" id="cp">Copy my order</button><button class="b o" type="button" id="again">Try again</button></div></div>
</div></div></section>` : '';

const title = 'State St Dough Luxx | Home bakery in Princeton, Indiana';
const desc = `${s.intro || ''} Princeton, Indiana.`.trim();
const ld = { '@context': 'https://schema.org', '@type': 'Bakery', name: 'State St Dough Luxx', description: s.intro, email: s.email, ...(has(s.phone) && { telephone: s.phone }), ...(site && { url: site, image: site + '/img/share.jpg' }), ...(fb && { sameAs: [fb] }), address: { '@type': 'PostalAddress', addressLocality: 'Princeton', addressRegion: 'IN', addressCountry: 'US' } };
const headTags = (t, d, extra = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(t)}</title><meta name="description" content="${e(d)}">
<link rel="icon" href="/img/icon.png"><link rel="apple-touch-icon" href="/img/icon-180.png"><meta name="theme-color" content="#E1EEDA">
<link rel="preload" href="/img/baskerville.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="/style.css">${extra}</head>`;

const page = `${headTags(title, desc, `
<meta property="og:type" content="website"><meta property="og:title" content="State St Dough Luxx"><meta property="og:description" content="${e(desc)}">${site ? `<link rel="canonical" href="${site}/"><meta property="og:url" content="${site}/"><meta property="og:image" content="${site}/img/share.jpg"><meta name="twitter:card" content="summary_large_image">` : ''}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`)}
<body>
<a class="skip" href="#menu">Skip to the menu</a>
${has(s.announcement) ? `<p class="ann">${e(s.announcement)}</p>` : ''}
<header class="nav"><div class="w"><a href="#top" aria-label="State St Dough Luxx home"><img src="/img/words.webp" alt="State St Dough Luxx" width="640" height="236"></a><nav aria-label="Main"><a href="#menu">Menu</a><a href="#story">Story</a><a class="h" href="#ingredients">Ingredients</a><a href="${link}">Order</a></nav></div></header>
${form}
<main>
<section class="hero" id="top"><div>${['left:14px;top:14px', 'right:14px;top:14px;transform:scaleX(-1)', 'left:14px;bottom:14px;transform:scaleY(-1)', 'right:14px;bottom:14px;transform:scale(-1)'].map(p => `<img class="c" style="${p}" src="/img/corner-bur.svg" alt="">`).join('')}
<img class="d" src="/img/door.webp" alt="Pink door under an arch of roses"><h1>${e(s.headline)}</h1><p>${lines(s.intro)}</p><div class="x"><a class="b" href="#menu">See the menu</a><a class="b o" href="${link}">${word}</a></div></div><img src="/img/hero.jpg" alt="Blueberry sourdough in a pink State St Dough Luxx bag"></section>
<section class="menu" id="menu"><div class="w"><h2>The menu</h2>${dv}<div class="cards">${shown.map(card).join('')}</div><p><a class="b" href="${link}">${word}</a></p></div></section>
<section class="story" id="story"><div class="w"><div class="f"><h2>${e(s.story_heading)}</h2><img class="dv" src="/img/divider-gold.svg" alt="" width="500" height="96"><p>${lines(s.story)}</p><p>${e(s.owner)}${has(s.credentials) ? '<br>' + e(s.credentials) : ''}</p><img class="g" src="/img/gold.webp" alt=""></div></div></section>
<section class="lab" id="ingredients"><div class="w"><h2>Ingredients and allergens</h2>${dv}<p>Have an allergy? Read the label for any bake before you order it. Everything is made in the same home kitchen.</p><div class="lbs">${shown.map(label).join('')}</div><p class="sm">These products are home produced and processed, and the production area has not been inspected by the Indiana Department of Health. NOT FOR RESALE.</p></div></section>
<section class="order" id="order"><div class="w"><h2>How to order</h2>${dv}${open ? `<ol class="steps"><li><h3>Pick your bakes</h3><p>Choose from the menu, and check the ingredients if you have an allergy.</p></li><li><h3>Fill in the order form</h3><p>Include the day you need it and any allergies.</p></li><li><h3>Pick it up</h3><p>${lines(s.pickup)}</p></li></ol>${has(s.payment) ? `<p class="pay">Payment: ${e(s.payment)}</p>` : ''}<p class="pay"><a class="b" href="#order-form">Open the order form</a></p><p>Or contact me at</p>` : `<p class="pay">${e(s.closed_message)}</p>`}
<p class="m"><a href="mailto:${e(s.email)}">${e(s.email)}</a></p>${has(s.phone) ? `<p class="m"><a href="tel:${e(s.phone).replace(/[^+0-9]/g, '')}">${e(s.phone)}</a></p>` : ''}</div></section>
</main>
<footer><img src="/img/words.webp" alt="State St Dough Luxx" width="640" height="236"><p>A little peace, baked in.</p><p><a href="mailto:${e(s.email)}">${e(s.email)}</a></p>${fb ? `<p><a href="${e(fb)}">Find me on Facebook</a></p>` : ''}<p class="sm">Princeton, Indiana. Website by bytianacreative.</p></footer>
<script src="/site.js"></script>
</body></html>`;

rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
cpSync('public', 'dist', { recursive: true });
writeFileSync('dist/index.html', page);
writeFileSync('dist/404.html', `${headTags('Page not found | State St Dough Luxx', 'This page is not here.')}<body class="nf"><img src="/img/door.webp" alt=""><h1>Wrong door.</h1><p>This page isn’t here, but the bakery is.</p><p><a class="b" href="/">Go to the bakery</a></p></body></html>`);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
if (site) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}/</loc></url></urlset>`);
console.log(`Built ${shown.length} bakes. Online orders ${open ? 'on for ' + canOrder.length : 'off'}.`);
if (s.orders_open && !open) console.log('Orders are switched on, but no bake has its ingredients and allergens filled in yet.');
