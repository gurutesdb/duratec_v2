#!/usr/bin/env node
/* =============================================================================
   Builds the Duratec multipage site from shared parts. No dependencies.
   Run from the project folder:   node tools/build-pages.js
   Edit the DATA section or a page function below, then run it again: every page
   (header, menu, footer, icons) is rewritten so they always stay consistent.
   ============================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const part = f => fs.readFileSync(path.join(__dirname, 'partials', f), 'utf8').trim();

/* ---------------------------------------------------------------- DATA ---- */
const SITE = {
  name: 'Duratec Carbide Co., Ltd.',
  email: 'export@durateccarbide.com',
  wechat: 'MURTAZA5111',
  factory: 'No #1721, Block 12, Kongio, Seijun, Tanyan District, Zhuzhou, China.',
  rnd: 'Osaka-Shi, Osaka, Japan.',
  markets: ['Russia', 'Turkey', 'UAE', 'Germany', 'India', 'Vietnam'],
};
const P = 'assets/images/products/';

// The five product families and their items (from the original site). `img` = a real Duratec photo of that item.
const FAMILIES = [
  { key: 'turning', no: '01', name: 'Turning', title: 'Turning Solutions', product: 'Turning Inserts', icon: 'i-turn', tag: 'Shape the profile.',
    text: 'Indexable inserts for turning, with the tool holders and boring bars that carry them.', img: 'turning-family.jpg', banner: 'turning-lathe',
    items: [
      { id: 'turning-inserts', name: 'Inserts Range', desc: 'Indexable carbide inserts for turning.', img: 'turning-inserts.jpg' },
      { id: 'turning-tool-holder', name: 'Tool Holder', desc: 'Holders that clamp and position turning inserts.' },
      { id: 'turning-boring-bar', name: 'Boring Bar', desc: 'Boring bars for internal turning.' },
      { id: 'turning-carbide-boring-bar', name: 'Carbide Boring Bar', desc: 'Boring bars with a carbide shank.' },
      { id: 'turning-micro-boring-bar', name: 'Micro Boring Bar', desc: 'Compact boring bars for small bores.' } ] },
  { key: 'milling', no: '02', name: 'Milling', title: 'Milling Solutions', product: 'Milling Inserts', icon: 'i-mill', tag: 'Cut the surface.',
    text: 'Milling inserts, the CT600 series and indexable cutters.', img: 'milling-family.jpg', banner: 'face-milling',
    items: [
      { id: 'milling-inserts', name: 'Inserts', desc: 'Indexable carbide inserts for milling cutters.', img: 'milling-inserts.jpg' },
      { id: 'milling-ct600', name: 'CT600', desc: 'The CT600 milling series.' },
      { id: 'milling-indexable-cutter', name: 'Indexable Cutter', desc: 'Cutter bodies that carry indexable milling inserts.' } ] },
  { key: 'drilling', no: '03', name: 'Drilling', title: 'Drilling Solutions', product: 'U-Drilling Inserts', icon: 'i-drill', tag: 'Open the hole.',
    text: 'U-drilling inserts, SPWC and H13 U-drills, and crown drills.', img: 'drilling-family.jpg', banner: 'drill-sparks',
    items: [
      { id: 'drilling-inserts', name: 'Inserts', desc: 'Indexable carbide inserts for U-drilling.', img: 'grades/t60-wcmx-zy.webp' },
      { id: 'drilling-spwc-udrill', name: 'SPWC Udrill', desc: 'The SPWC U-drill series.' },
      { id: 'drilling-h13-udrill', name: 'H13 Udrill', desc: 'The H13 U-drill series.' },
      { id: 'drilling-crown-drill', name: 'Crown Drill', desc: 'Crown drills with carbide cutting teeth.' } ] },
  { key: 'threading', no: '04', name: 'Threading', title: 'Threading Solutions', product: 'Threading Inserts', icon: 'i-thread', tag: 'Form the thread.',
    text: 'Threading inserts with matching tool holders and boring bars.', img: 'threading-family.jpg', banner: 'lathe-turret',
    items: [
      { id: 'threading-inserts', name: 'Inserts', desc: 'Indexable carbide inserts for threading.', img: 'threading-inserts.jpg' },
      { id: 'threading-tool-holder', name: 'Tool Holder', desc: 'Holders for threading inserts.' },
      { id: 'threading-boring-bar', name: 'Boring Bar', desc: 'Boring bars for internal threading.' } ] },
  { key: 'grooving', no: '05', name: 'Grooving', title: 'Grooving Solutions', product: 'Parting & Grooving Inserts', icon: 'i-groove', tag: 'Part. Groove. Finish.',
    text: 'Parting and grooving inserts with holders, boring bars, parting blades and parting holders.', img: 'grooving-family.jpg', banner: 'turning-lathe',
    items: [
      { id: 'grooving-inserts', name: 'Inserts', desc: 'Indexable carbide inserts for parting and grooving.', img: 'grooving-inserts.jpg' },
      { id: 'grooving-tool-holder', name: 'Tool Holder', desc: 'Holders for grooving inserts.' },
      { id: 'grooving-boring-bar', name: 'Boring Bar', desc: 'Boring bars for internal grooving.' },
      { id: 'grooving-parting-blade', name: 'Parting Blade', desc: 'Blades for parting off.' },
      { id: 'grooving-parting-holder', name: 'Parting Holder', desc: 'Holders that clamp parting blades.' } ] },
];
const ITEM_COUNT = FAMILIES.reduce((n, f) => n + f.items.length, 0);

const INDUSTRIES = [
  ['i-auto', 'Automotive', 'Engine, transmission and chassis components'],
  ['i-aero', 'Aerospace', 'Structural, engine and landing-gear parts'],
  ['i-oil', 'Oil &amp; Gas', 'Valves, couplings and pipe components'],
  ['i-power', 'Power Generation', 'Turbine, generator and pump components'],
  ['i-wind', 'Wind Energy', 'Shafts, hubs and gearbox components'],
  ['i-crane', 'Construction Machinery', 'Hydraulic, frame and drivetrain parts'],
  ['i-mould', 'Mould &amp; Die', 'Cavities, cores and plates'],
  ['i-gear', 'General Engineering', 'Shafts, flanges and fittings'],
];
const ISO = [['P', '#2c6fd6'], ['M', '#e6c229'], ['K', '#e03a3f'], ['N', '#2fa863'], ['S', '#f08a24'], ['H', '#9aa6b8']];

// Context photographs (Unsplash licence, see assets/images/photos/CREDITS.md). Never presented as Duratec products.
const PHOTOS = {
  'milling-spindle': { r: 1478 / 2400, alt: 'CNC milling spindle cutting an aluminium part' },
  'turning-lathe': { r: 1200 / 1800, alt: 'Indexable insert turning a steel bar on a lathe' },
  'face-milling': { r: 1013 / 1800, alt: 'Face milling cutter machining a metal part' },
  'milling-coolant': { r: 1202 / 1800, alt: 'Milling operation with coolant on a machining centre' },
  'factory-line': { r: 1334 / 2000, alt: 'Bright modern manufacturing hall' },
  'lathe-turret': { r: 1067 / 1600, alt: 'Lathe turret with tooling in a machining cell' },
  'drill-sparks': { r: 1960 / 1400, alt: 'Drill cutting metal with sparks' },
};

/* ------------------------------------------------------------- HELPERS ---- */
const ico = (id, cls) => `<svg class="${!cls ? 'ico' : /^ico\b/.test(cls) ? cls : 'ico ' + cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = s => String(s).replace(/&(?![a-z#0-9]+;)/g, '&amp;').replace(/"/g, '&quot;');
const plain = s => s.replace(/&amp;/g, '&');
const enquire = (fam, item) => `contact.html?product=${encodeURIComponent(fam.name + ' — ' + (item ? item.name : ''))}`.replace(/%E2%80%94%20$/, '');
function photo(name, o) {
  o = o || {}; const p = PHOTOS[name]; const w = 1400, h = Math.round(w * p.r);
  return `<img class="${o.cls || ''}" src="assets/images/photos/${name}-1400.webp" srcset="assets/images/photos/${name}-800.webp 800w, assets/images/photos/${name}-1400.webp 1400w, assets/images/photos/${name}-2200.webp 2200w" sizes="${o.sizes || '100vw'}" alt="${o.alt === undefined ? p.alt : o.alt}" width="${w}" height="${h}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.style ? ` style="${o.style}"` : ''}>`;
}
const prod = (file, alt, cls, lazy) => `<img${cls ? ` class="${cls}"` : ''} src="${P}${file}" alt="${esc(alt)}"${lazy === false ? '' : ' loading="lazy"'} decoding="async">`;
const reveal = d => `data-reveal${d ? ` style="--d:${d}s"` : ''}`;

// ---- Duratec grades, from the Duratec catalogue (m.s.r.pdf), pages 23–25 ----
const G = P + 'grades/';
const ISO_C = { P: '#2c6fd6', M: '#e6c229', K: '#e03a3f', N: '#2fa863', S: '#f08a24', H: '#9aa6b8' };
const ISO_N = { P: 'Steel', M: 'Stainless steel', K: 'Cast iron', N: 'Non-ferrous', S: 'Super alloys', H: 'Hardened steel' };
const isoChips = (iso, cls) => `<span class="iso-chips${cls ? ' ' + cls : ''}">${iso.map(k => `<span style="--c:${ISO_C[k]}" title="ISO ${k}: ${ISO_N[k]}">${k}</span>`).join('')}</span>`;

// Featured grades (home hero + product cards). Hero pieces: x = centre, w = width, r = tilt.
const GRADES = [
  { code: 'M60', short: 'Stainless steel', key: 'm60', use: 'Threading &amp; U-drill grade', iso: ['M'], material: 'Stainless steel', tag: 'Stainless<br><em>steel.</em>', img: 'm60-thread-er', href: 'threading.html#grade-m60',
    text: 'HH-series threading inserts and U-drill inserts for stainless steel.',
    hero: [{ src: 'm60-thread-er', x: '30%', w: '19%' }, { src: 'm60-880-c', x: '52%', w: '14%', r: '-6deg' }, { src: 'm60-wcmx-zy', x: '72%', w: '15%', r: '6deg' }] },
  { code: 'NZ3308', short: 'Steel &amp; stainless', key: 'nz3308', use: 'Threading grade · SL series', iso: ['P', 'M'], material: 'Steel &amp; stainless steel', tag: 'Steel &amp;<br><em>stainless.</em>', img: 'nz3308-er', href: 'threading.html#grade-nz3308',
    text: 'SL-series external and internal threading inserts, universal for steel and stainless steel.',
    hero: [{ src: 'nz3308-er', x: '38%', w: '21%', r: '-4deg' }, { src: 'nz3308-ir', x: '62%', w: '21%', r: '4deg' }] },
  { code: 'T60', short: 'Mould, hardened &amp; stainless', key: 't60', use: 'U-drill grade', iso: ['P', 'H', 'M'], material: 'Mould steel, hardened steel &amp; stainless steel', tag: 'Mould · hardened<br><em>stainless.</em>', img: 't60-wcmx-zy', href: 'drilling.html#grade-t60',
    text: 'Inserts for fast drills, single-edge U-drills and deep-hole drills, in mould steel, hardened steel and stainless steel.',
    hero: [{ src: 't60-spmt-pd', x: '24%', w: '14%', r: '-5deg' }, { src: 't60-wcmx-zy', x: '42%', w: '15%' }, { src: 't60-xomt-pd', x: '60%', w: '13%', r: '5deg' }, { src: 't60-tpmx-rb', x: '77%', w: '12%', r: '-4deg' }] },
  { code: 'NZ6130', short: 'Steel &amp; stainless', key: 'nz6130', use: 'Threading grade · HH series', iso: ['P', 'M'], material: 'Steel &amp; stainless steel', tag: 'Steel &amp;<br><em>stainless.</em>', img: 'nz6130-er', href: 'threading.html#grade-nz6130',
    text: 'HH-series external and internal threading inserts for steel and stainless steel.',
    hero: [{ src: 'nz6130-er', x: '38%', w: '20%', r: '-4deg' }, { src: 'nz6130-nr', x: '62%', w: '20%', r: '4deg' }] },
  { code: 'T50', short: 'Mould steel', key: 't50', use: 'U-drill grade', iso: ['P'], material: 'Mould steel', tag: 'Mould<br><em>steel.</em>', img: 't50-somt-dp', href: 'drilling.html#grade-t50',
    text: 'U-drill inserts for mould steel.',
    hero: [{ src: 't50-somt-dp', x: '34%', w: '17%', r: '-5deg' }, { src: 't50-spmt-hd', x: '55%', w: '16%', r: '4deg' }, { src: 't50-wcmt-gm', x: '74%', w: '12%' }] },
  { code: 'NZ6530', short: 'Mould, hardened &amp; stainless', key: 'nz6530', use: 'Deep-hole thread milling grade', iso: ['P', 'H', 'M'], material: 'Mould steel, hardened steel &amp; stainless steel', tag: 'Mould · hardened<br><em>stainless.</em>', img: 'nz6530-a', href: 'threading.html#grade-nz6530',
    text: 'Deep-hole thread milling inserts, universal for mould steel, hardened steel and stainless steel.',
    hero: [{ src: 'nz6530-a', x: '40%', w: '15%', r: '-6deg' }, { src: 'nz6530-b', x: '60%', w: '15%', r: '6deg' }] },
];
const grade = k => GRADES.find(g => g.key === k);

// Threading insert tables (catalogue pages 23–24)
const isoRows = (pfx, pitches) => pitches.map(p => [`${pfx} ${p} ISO`, `ISO metric, full profile · pitch ${p} mm`]);
const hhRows = pfx => [...isoRows(pfx, ['1.0', '1.5', '2.0', '2.5', '3.0']),
  [`${pfx} AG60`, 'Partial profile 60° · pitch 0.5–3.0 mm'], [`${pfx} AG55`, 'Partial profile 55° · pitch 0.5–3.0 mm'],
  [`${pfx} 11W`, 'Whitworth · 11 TPI'], [`${pfx} 14W`, 'Whitworth · 14 TPI']];
const slRows = pfx => [...isoRows(pfx, ['1.0', '1.25', '1.5', '1.75', '2.0', '2.5', '3.0']),
  [`${pfx} A55`, 'Partial profile 55° · pitch 0.5–1.5 mm'], [`${pfx} G55`, 'Partial profile 55° · pitch 1.17–3.0 mm'], [`${pfx} AG55`, 'Partial profile 55° · pitch 0.5–3.0 mm'],
  [`${pfx} A60`, 'Partial profile 60° · pitch 0.5–1.5 mm'], [`${pfx} G60`, 'Partial profile 60° · pitch 1.17–3.0 mm'], [`${pfx} AG60`, 'Partial profile 60° · pitch 0.5–3.0 mm']];
const THREAD_TABLES = [
  { key: 'nz6130', title: 'NZ6130 threading inserts', sub: 'HH series · steel and stainless steel', imgs: ['nz6130-er', 'nz6130-nr'],
    cols: [{ h: 'External · 16ER', rows: hhRows('16ER') }, { h: 'Internal · 16NR', rows: [...hhRows('16NR'), ['08NR A60', 'Partial profile 60° · small bores']] }] },
  { key: 'm60', title: 'M60 threading inserts', sub: 'HH series · stainless steel', imgs: ['m60-thread-er', 'm60-thread-nr'],
    cols: [{ h: 'External · 16ER', rows: hhRows('16ER') }, { h: 'Internal · 16NR', rows: hhRows('16NR') }] },
  { key: 'nz3308', title: 'NZ3308 threading inserts', sub: 'SL series · universal for steel and stainless steel', imgs: ['nz3308-er', 'nz3308-ir'],
    cols: [{ h: 'External · 16ER', rows: slRows('16ER') }, { h: 'Internal · 16IR', rows: [...slRows('16IR'), ['08IRM A60', 'Partial profile 60° · pitch 0.5–1.5 mm'], ['11IRM A60', 'Partial profile 60° · pitch 0.5–1.5 mm']] }] },
  { key: 'nz6530', title: 'NZ6530 deep-hole thread milling inserts', sub: 'Universal for mould steel, hardened steel and stainless steel', imgs: ['nz6530-a', 'nz6530-b'],
    cols: [{ h: '55° profile', rows: [['11UIDB55', 'Pitch 1.5–2.0 mm'], ['11UIDL55', '11–7 TPI'], ['16UIDH55', 'Pitch 4.0–6.0 mm'], ['16UIDL55', '11–7 TPI']] },
      { h: '60° profile', rows: [['11UIDC60', 'Pitch 2.5–4.0 mm'], ['11UIDD60', 'Pitch 2.0–2.5 mm'], ['11UIDM60', 'Pitch 2.5 mm'], ['16UIDE60', 'Pitch 2.5–3.5 mm'], ['16UIDH60', 'Pitch 4.0–6.0 mm']] }] },
];

// Drilling insert tables (catalogue page 25)
const DRILL_TABLES = [
  { key: 't50', title: 'T50 holemaking inserts', sub: 'Mould steel', groups: [
    { img: 't50-somt-dp', note: 'U-drill inserts', codes: ['SOMT050204-DP', 'SOMT060204-DP', 'SOMT070306-DP', 'SOMT08T306-DP', 'SOMT09T308-DP', 'SOMT11T308-DP', 'SOMT130408-DP', 'SOMT150510-DP'] },
    { img: 't50-wcmt-gm', note: 'U-drill insert', codes: ['WCMT06T308-GM'] },
    { img: 't50-spmt-hd', note: 'U-drill inserts', codes: ['SPMT030104-HD', 'SPMT040204-HD'] }] },
  { key: 't60', title: 'T60 holemaking inserts', sub: 'Mould steel, hardened steel and stainless steel', groups: [
    { img: 't60-spmt-pd', note: 'Fast-drill inserts · used together with XOMT-PD', codes: ['SPMT050204-PD', 'SPMT060205-PD', 'SPMT07T208-PD', 'SPMT090308-PD', 'SPMT11T308-PD', 'SPMT130410-PD'] },
    { img: 't60-xomt-pd', note: 'Fast-drill inserts · used together with SPMT-PD', codes: ['XOMT050204-PD', 'XOMT060204-PD', 'XOMT07T205-PD', 'XOMT090305-PD', 'XOMT11T306-PD', 'XOMT130406-PD'] },
    { img: 't60-qcmt-cm', note: 'Single-edge U-drill inserts', codes: ['QCMT050204-CM', 'QCMT060204-CM', 'QCMT070304-CM', 'QCMT080204-CM', 'QCMT10T304-CM'] },
    { img: 't60-wcmx-zy', note: 'U-drill inserts', codes: ['WCMT020104-ZY', 'WCMX030208-ZY', 'WCMX040208-ZY', 'WCMX050308-ZY', 'WCMX06T308-ZY', 'WCMX080412-ZY'] },
    { img: 't60-spmt-hd', note: 'U-drill inserts', codes: ['SPMT030104-HD', 'SPMT040204-HD'] },
    { img: 't60-spmg-dg', note: 'U-drill inserts', codes: ['SPMG050204-DG', 'SPMG060204-DG', 'SPMG070308-DG', 'SPMG090408-DG', 'SPMG110408-DG', 'SPMG140512-DG'] },
    { img: 't60-tpmx-rb', note: 'Deep-hole drill inserts', codes: ['TPMX0902RB', 'TPMX1403RB', 'TPMX1704RB', 'TPMX2204RB', 'TPMX240504RB', 'TPMX2807RB'] }] },
  { key: 'm60', title: 'M60 holemaking inserts', sub: 'Stainless steel', groups: [
    { img: 'm60-880-c', note: 'Centre inserts (C) · used together with the peripheral (P) inserts', codes: ['880-030305H-C-GM', '880-040305H-C-GM', '880-050305H-C-GM', '880-060406H-C-GM', '880-070406H-C-GM', '880-080508H-C-GR', '880-090608H-C-GR'] },
    { img: 'm60-880-p', note: 'Peripheral inserts (P) · used together with the centre (C) inserts', codes: ['880-0303W05H-P-GM', '880-0403W05H-P-GM', '880-0503W05H-P-GM', '880-0604W06H-P-GM', '880-0704W06H-P-GM', '880-0805W12H-P-GR', '880-0906W12H-P-GR'] },
    { img: 'm60-wcmx-zy', note: 'U-drill inserts', codes: ['WCMX030208-ZY', 'WCMX040208-ZY', 'WCMX050308-ZY', 'WCMX06T308-ZY', 'WCMX080412-ZY'] }] },
];

const gimg = (src, alt, cls) => `<img${cls ? ` class="${cls}"` : ''} src="${G}${src}.webp" alt="${alt}" loading="lazy" decoding="async">`;
const enquireGrade = (fam, code) => `contact.html?product=${encodeURIComponent(fam + ' — Inserts')}&ref=${encodeURIComponent(code)}`;
const gradeCard = g => `<a class="gcard" href="${g.href}" ${reveal()}>
  <div class="gcard__media">${gimg(g.img, `Duratec ${g.code} insert`)}</div>
  <div class="gcard__body"><div class="gcard__top"><span class="gcard__code">${g.code}</span>${isoChips(g.iso)}</div>
    <p class="gcard__use">${g.use}</p><p class="gcard__for">Engineered for <strong>${g.material}</strong></p></div>
</a>`;
const threadTable = t => { const g = grade(t.key); return `<article class="gtable" id="grade-${t.key}">
  <header class="gtable__head">
    <div class="gtable__imgs">${t.imgs.map(s => gimg(s, '')).join('')}</div>
    <div class="gtable__title"><p class="eyebrow">Grade ${g.code}</p><h3>${t.title}</h3><p>${t.sub}</p>${isoChips(g.iso)}</div>
    <a class="btn btn--outline btn--sm" href="${enquireGrade('Threading', g.code)}">Enquire about ${g.code} ${ico('i-arrow')}</a>
  </header>
  <div class="gtable__cols">${t.cols.map(c => `<table class="spec"><thead><tr><th scope="col">${c.h}</th><th scope="col">Thread / pitch</th></tr></thead><tbody>${c.rows.map(([d, n]) => `<tr><td>${d}</td><td>${n}</td></tr>`).join('')}</tbody></table>`).join('')}</div>
</article>`; };
const drillTable = t => { const g = grade(t.key); return `<article class="gtable" id="grade-${t.key}">
  <header class="gtable__head">
    <div class="gtable__title"><p class="eyebrow">Grade ${g.code}</p><h3>${t.title}</h3><p>${t.sub}</p>${isoChips(g.iso)}</div>
    <a class="btn btn--outline btn--sm" href="${enquireGrade('Drilling', g.code)}">Enquire about ${g.code} ${ico('i-arrow')}</a>
  </header>
  <div class="dgroups">${t.groups.map(gr => `<div class="dgroup"><div class="dgroup__img">${gimg(gr.img, `${g.code} ${gr.codes[0].split(/\d/)[0]} insert`)}</div><div><p class="dgroup__note">${gr.note}</p><ul class="dgroup__codes">${gr.codes.map(c => `<li>${c}</li>`).join('')}</ul></div></div>`).join('')}</div>
</article>`; };

/* -------------------------------------------------------------- SPRITE ---- */
const SYMBOLS = {
  'i-arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>', 'i-chev': '<path d="m6 9 6 6 6-6"/>', 'i-chev-r': '<path d="m9 6 6 6-6 6"/>', 'i-chev-l': '<path d="m15 6-6 6 6 6"/>',
  'i-close': '<path d="M6 6l12 12M18 6 6 18"/>', 'i-menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
  'i-mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  'i-wechat': '<path d="M9.5 4C5.9 4 3 6.4 3 9.4c0 1.7.9 3.2 2.4 4.2L5 16l2.6-1.3c.6.2 1.3.3 1.9.3.2 0 .4 0 .6 0-.1-.4-.1-.8-.1-1.2 0-2.6 2.5-4.7 5.6-4.7h.4C15.4 6 12.8 4 9.5 4Z"/><path d="M21 13.5c0-2.2-2.2-4-5-4s-5 1.8-5 4 2.2 4 5 4c.5 0 1 0 1.4-.2L19 18l-.5-1.9c1.5-.7 2.5-2 2.5-2.6Z"/>',
  'i-pin': '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  'i-factory': '<path d="M3 20V9l6 4V9l6 4V5h3v15Z"/><path d="M7 20v-3M12 20v-3M17 20v-3"/>',
  'i-lab': '<path d="M9 3h6M10 3v6l-5.5 9.5A1.5 1.5 0 0 0 5.8 21h12.4a1.5 1.5 0 0 0 1.3-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  'i-up': '<path d="M12 19V5M6 11l6-6 6 6"/>', 'i-copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  'i-grid': '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  'i-check': '<path d="m5 12.5 4.5 4.5L19 7"/>', 'i-pause': '<path d="M8 5v14M16 5v14"/>', 'i-play': '<path d="M8 5l11 7-11 7Z"/>',
  'i-auto': '<path d="M4 17v-4.5l2.2-5.5h11.6l2.2 5.5V17M4 17h16M4 17v2.5M20 17v2.5M4 12.5h16"/><circle cx="7.5" cy="15" r=".9"/><circle cx="16.5" cy="15" r=".9"/>',
  'i-aero': '<path d="M12 2c1 0 1.6 1 1.6 2.4V9l8 5v2.2l-8-2.2v4.2l2.2 1.6V22L12 21l-3.8 1v-1.8l2.2-1.6V14l-8 2.2V14l8-5V4.4C10.4 3 11 2 12 2Z"/>',
  'i-oil': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  'i-power': '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>', 'i-wind': '<path d="M12 12V22M12 12V3M12 12l7.8 4.5M12 12 4.2 16.5"/><circle cx="12" cy="12" r="1.6"/>',
  'i-crane': '<path d="M4 21h16M7 21V8l10-4v4M7 8h13M17 8v6"/><path d="M17 14v3"/><circle cx="17" cy="18.5" r="1.3"/>',
  'i-mould': '<rect x="4" y="4.5" width="16" height="6.5" rx="1"/><rect x="4" y="13" width="16" height="6.5" rx="1"/><path d="M10 11v2M14 11v2"/>',
  'i-gear': '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  'i-globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 9"/>',
  'i-shield': '<path d="M12 3 5 6v5.5c0 4.4 3 7.9 7 9.5 4-1.6 7-5.1 7-9.5V6Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  'i-bulb': '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
  'i-headset': '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-1.8 2.5-5 2.5"/>',
  'i-handshake': '<path d="m2 10 4-4 4 1.5L13 6l4 1 5 3"/><path d="m2 10 7 7c.8.8 2 .8 2.8 0"/><path d="m22 10-7.2 7.2c-.8.8-2 .8-2.8 0"/><path d="m11 8.5-2.6 2.6c-.6.6-.6 1.6 0 2.1.6.6 1.5.6 2.1 0L13 10.8l4 3.7"/>',
  'i-layers': '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  'i-turn': '<path d="M12 3 21 12 12 21 3 12Z"/><circle cx="12" cy="12" r="2.4"/>',
  'i-mill': '<rect x="5" y="5" width="14" height="14" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M5 9l4-4"/>',
  'i-drill': '<path d="M9 2.5h6v4H9Z"/><path d="M10 6.5h4V14l-2 7.5-2-7.5Z"/><path d="m10 9.5 4 1.6M10 12.5l4 1.6"/>',
  'i-thread': '<path d="M12 4 21.5 19.5h-19Z"/><circle cx="12" cy="14" r="2.2"/>',
  'i-groove': '<path d="M2.5 9h13l6 3-6 3h-13Z"/><circle cx="8" cy="12" r="1.6"/>',
};
const sprite = `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  ${part('sprite-defs.html')}
${Object.entries(SYMBOLS).map(([id, d]) => `  <symbol id="${id}" viewBox="0 0 24 24">${d}</symbol>`).join('\n')}
</svg>`;

/* ------------------------------------------------------ SHARED LAYOUT ---- */
const logo = (white, attrs, both) => `<a class="logo" href="index.html"${attrs || ''} aria-label="Duratec Carbide Co., Ltd. home"><img class="logo__mark" src="assets/images/brand/logo-lockup-mark.png" alt="" width="53" height="42">${both
  ? '<img class="logo__wordmark logo__wordmark--dark" src="assets/images/brand/logo-wordmark.png" alt="" width="202" height="42"><img class="logo__wordmark logo__wordmark--light" src="assets/images/brand/logo-wordmark-white.png" alt="" width="202" height="42">'
  : `<img class="logo__wordmark" src="assets/images/brand/logo-wordmark${white ? '-white' : ''}.png" alt="" width="202" height="42">`}</a>`;

function header(active) {
  const link = (href, label, key) => `<li><a class="nav-link" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a></li>`;
  const ops = FAMILIES.map((f, i) => `<li><button type="button" class="mega__op${i ? '' : ' is-active'}" data-op="${f.key}" data-title="${f.title}" data-img="${P}${f.img}" data-sub="${f.tag}" aria-controls="mega-items-${f.key}"><span class="mega__no">${f.no}</span><span>${f.name}</span>${ico('i-chev-r', 'ico ico--sm')}</button></li>`).join('');
  const lists = FAMILIES.map((f, i) => `<ul class="mega__items${i ? '' : ' is-active'}" id="mega-items-${f.key}" data-items="${f.key}">${f.items.map(it => `<li><a href="${f.key}.html#${it.id}"${it.img ? ` data-img="${P}${it.img}" data-title="${f.name} · ${esc(it.name)}" data-sub="${esc(it.desc)}"` : ''}>${it.name}${ico('i-arrow', 'ico ico--sm')}</a></li>`).join('')}<li class="mega__all"><a href="${f.key}.html">All ${f.name.toLowerCase()} solutions${ico('i-arrow', 'ico ico--sm')}</a></li></ul>`).join('');
  const isProd = active === 'products' || FAMILIES.some(f => f.key === active);
  return `<header class="site-header" data-header>
  <div class="container header__inner">
    ${logo(false)}
    <nav class="primary-nav" aria-label="Primary">
      <ul class="nav-list">
        ${link('index.html', 'Home', 'home')}
        ${link('about.html', 'About', 'about')}
        <li class="has-mega${isProd ? ' is-current' : ''}" data-mega>
          <button type="button" class="nav-link nav-trigger" aria-expanded="false" aria-controls="mega-products" aria-haspopup="true">Products ${ico('i-chev')}</button>
          <div class="mega" id="mega-products">
            <div class="container mega__grid">
              <div class="mega__col mega__col--ops">
                <h3 class="mega__title">${ico('i-grid', 'ico ico--sm')} Operations</h3>
                <ul class="mega__ops">${ops}</ul>
              </div>
              <div class="mega__col mega__col--items">
                <h3 class="mega__title mega__title--muted">Products</h3>
                ${lists}
              </div>
              <div class="mega__col mega__col--preview" aria-hidden="true">
                <figure class="mega__pv"><div class="pv__art"><img src="${P}${FAMILIES[0].img}" alt="" data-pv-img></div><figcaption><span class="pv__title" data-pv-title>${FAMILIES[0].title}</span><small data-pv-sub>${FAMILIES[0].tag}</small></figcaption></figure>
              </div>
            </div>
          </div>
        </li>
        ${link('industries.html', 'Industries', 'industries')}
        ${link('global.html', 'Global Presence', 'global')}
        ${link('contact.html', 'Contact', 'contact')}
      </ul>
    </nav>
    <div class="header__actions">
      <a class="btn btn--gold btn--sm" href="contact.html">Get a Quote ${ico('i-chev-r')}</a>
      <button type="button" class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-drawer-open>${ico('i-menu')}</button>
    </div>
  </div>
</header>`;
}

function drawer(active) {
  const a = (href, label, key) => `<a class="drawer__link" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  const fams = FAMILIES.map(f => `<details class="acc acc--l2"><summary class="drawer__sub">${f.name}${ico('i-chev')}</summary><ul class="drawer__items">${f.items.map(it => `<li><a href="${f.key}.html#${it.id}" data-drawer-close>${it.name}</a></li>`).join('')}<li><a class="drawer__all" href="${f.key}.html" data-drawer-close>All ${f.name.toLowerCase()} solutions</a></li></ul></details>`).join('');
  return `<div class="drawer-scrim" data-drawer-close hidden></div>
<aside class="drawer" id="drawer" aria-label="Mobile navigation" aria-hidden="true" tabindex="-1">
  <div class="drawer__head">
    ${logo(false, ' data-drawer-close')}
    <button type="button" class="drawer__close" aria-label="Close menu" data-drawer-close>${ico('i-close')}</button>
  </div>
  <nav class="drawer__nav" aria-label="Mobile">
    ${a('index.html', 'Home', 'home')}
    ${a('about.html', 'About', 'about')}
    <details class="acc acc--l1">
      <summary class="drawer__link">Products ${ico('i-chev')}</summary>
      <div class="acc__body"><a class="drawer__sub" href="products.html">All products &amp; catalog</a>${fams}</div>
    </details>
    ${a('industries.html', 'Industries', 'industries')}
    ${a('global.html', 'Global Presence', 'global')}
    ${a('contact.html', 'Contact', 'contact')}
  </nav>
  <div class="drawer__foot">
    <a class="btn btn--gold btn--block" href="contact.html">Get a Quote ${ico('i-chev-r')}</a>
    <a class="drawer__mail" href="mailto:${SITE.email}">${ico('i-mail')} ${SITE.email}</a>
    <p class="drawer__wechat">${ico('i-wechat')} WeChat: ${SITE.wechat}</p>
  </div>
</aside>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="container footer__grid">
    <div class="footer__brand">
      ${logo(true)}
      <p>Carbide cutting tools for turning, milling, drilling, threading and grooving. Developed in Osaka, made in Zhuzhou.</p>
    </div>
    <nav class="footer__col" aria-label="Products">
      <h3>Products</h3>
      <ul class="footer__list">${FAMILIES.map(f => `<li><a href="${f.key}.html">${f.name}</a></li>`).join('')}</ul>
    </nav>
    <nav class="footer__col" aria-label="Company">
      <h3>Company</h3>
      <ul class="footer__list">
        <li><a href="about.html">About Us</a></li>
        <li><a href="products.html#catalog">Catalog</a></li>
        <li><a href="industries.html">Industries</a></li>
        <li><a href="global.html">Global Presence</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </nav>
    <div class="footer__col">
      <h3>Contact</h3>
      <ul class="footer__list footer__contact-list">
        <li><a href="mailto:${SITE.email}">${ico('i-mail', 'ico ico--sm')} ${SITE.email}</a></li>
        <li>${ico('i-wechat', 'ico ico--sm')} WeChat: ${SITE.wechat}</li>
        <li>${ico('i-factory', 'ico ico--sm')} Factory: Zhuzhou, China</li>
        <li>${ico('i-lab', 'ico ico--sm')} R&amp;D Centre: Osaka, Japan</li>
      </ul>
    </div>
  </div>
  <div class="footer__bar">
    <div class="container footer__bar-inner">
      <span>&copy; <span data-year>2026</span> ${SITE.name} All rights reserved.</span>
      <span class="footer__tools"><a href="index.html?intro=1">Replay intro</a><a href="#top" data-to-top-link>Back to top</a></span>
    </div>
  </div>
</footer>`;
}

const widgets = `<div class="wechat" data-wechat>
  <button type="button" class="wechat__btn" aria-expanded="false" aria-controls="wechat-pop" aria-label="Contact Duratec: WeChat, email or quote">${ico('i-headset')}</button>
  <div class="wechat__pop" id="wechat-pop" role="dialog" aria-labelledby="wechat-title" hidden>
    <button type="button" class="wechat__close" aria-label="Close" data-wechat-close>${ico('i-close', 'ico ico--sm')}</button>
    <p class="wechat__title" id="wechat-title">Your challenge, our solution</p>
    <p class="wechat__sub">Talk to our export desk.</p>
    <button type="button" class="cc-btn cc-btn--solid" data-copy="${SITE.wechat}">${ico('i-wechat')}<span>WeChat ${SITE.wechat}</span></button>
    <a class="cc-btn cc-btn--ghost" href="mailto:${SITE.email}">${ico('i-mail')}<span>${SITE.email}</span></a>
    <a class="cc-link" href="contact.html">Request a quote ${ico('i-arrow', 'ico ico--sm')}</a>
  </div>
</div>
<button type="button" class="to-top" aria-label="Back to top" data-to-top>${ico('i-up')}</button>
<div class="toast" role="status" aria-live="polite" data-toast></div>`;

function page({ file, title, desc, active, body, intro, theme = 'swiss', scripts = [] }) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${theme ? '#ffffff' : '#343f48'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<link rel="icon" href="assets/images/brand/logo-mark.png" type="image/png">
<link rel="apple-touch-icon" href="assets/images/brand/logo-mark.png">
<script>
${intro ? `/* Decide before first paint whether to show the intro (once per browser session; ?intro=1 forces it). */
(function(){var d=document.documentElement;d.classList.add('js');
try{if(/[?&]intro=1/.test(location.search)||!sessionStorage.getItem('duratec-intro')){d.classList.add('intro-active');}}
catch(e){d.classList.add('intro-active');}})();` : `document.documentElement.classList.add('js');`}
</script>
<link rel="stylesheet" href="assets/css/style.css">${theme ? `\n<link rel="stylesheet" href="assets/css/${theme}.css">` : ''}
</head>
<body id="top"${theme ? ` class="theme-${theme}"` : ''}>
<a class="skip-link" href="#main">Skip to main content</a>
${sprite}
${intro ? part('preloader.html') + '\n' : ''}${header(active)}
${drawer(active)}
<main id="main">
${body.trim()}
</main>
${footer()}
${widgets}
<script src="assets/js/main.js" defer></script>${scripts.map(src => `\n<script src="${src}" defer></script>`).join('')}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log('wrote', file, Math.round(html.length / 1024) + ' KB');
}

/* ------------------------------------------------------- SHARED BLOCKS ---- */
const pageHero = ({ crumbs, title, lead, img, actions, pos }) => `<section class="page-hero">
  ${photo(img, { cls: 'page-hero__bg', alt: '', eager: true, style: pos ? `object-position:${pos}` : '' })}
  <div class="container">
    <ol class="crumbs" aria-label="Breadcrumb">${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li aria-current="page">${c[0]}</li>` : `<li><a href="${c[1]}">${c[0]}</a></li>`).join('')}</ol>
    <h1>${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${actions ? `<div class="page-hero__actions">${actions}</div>` : ''}
  </div>
</section>`;

const pcard = f => `<a class="pcard" href="${f.key}.html" ${reveal()}>
  <div class="pcard__media">${prod(f.img, f.product + ' by Duratec')}</div>
  <div class="pcard__body">${ico(f.icon, 'pcard__ico')}<div><h3>${f.product.replace('&', '&amp;')}</h3><p>${f.tag}</p></div><span class="pcard__go">${ico('i-arrow')}</span></div>
</a>`;

const statsStrip = (navy) => `<section class="stats${navy ? ' stats--navy' : ''}" aria-label="Company highlights">
  <div class="container stats__grid">
    <div class="stat" ${reveal()}>${ico('i-layers', 'stat__ico')}<div><span class="stat__num"><b data-count="5">5</b></span><span class="stat__label">Product families</span></div></div>
    <div class="stat" ${reveal(.07)}>${ico('i-grid', 'stat__ico')}<div><span class="stat__num"><b data-count="${ITEM_COUNT}">${ITEM_COUNT}</b></span><span class="stat__label">Product categories</span></div></div>
    <div class="stat" ${reveal(.14)}>${ico('i-globe', 'stat__ico')}<div><span class="stat__num"><b data-count="6">6</b></span><span class="stat__label">Distributor markets</span></div></div>
    <div class="stat" ${reveal(.21)}>${ico('i-factory', 'stat__ico')}<div><span class="stat__num"><b data-count="2">2</b></span><span class="stat__label">Sites: Zhuzhou &amp; Osaka</span></div></div>
  </div>
</section>`;

const ctaBand = (title, text, img) => `<section class="cta-band">
  ${photo(img || 'face-milling', { cls: 'cta-band__bg', alt: '' })}
  <div class="container cta-band__inner">
    <p class="eyebrow eyebrow--light" ${reveal()}>Talk to our export desk</p>
    <h2 class="title title--light" ${reveal(.05)}>${title}</h2>
    <p class="lead lead--light" ${reveal(.1)}>${text}</p>
    <div class="cta-band__actions" ${reveal(.15)}>
      <a class="btn btn--gold" href="contact.html">Request a Quote ${ico('i-arrow')}</a>
      <a class="btn btn--outline-light" href="mailto:${SITE.email}">${ico('i-mail')} ${SITE.email}</a>
    </div>
  </div>
</section>`;

const catItem = (f, it) => `<li class="cat-item" id="${it.id}">
  <div class="cat-item__media" data-slot="${it.id}">${it.img ? prod(it.img, `Duratec ${f.name.toLowerCase()} ${it.name.toLowerCase()}`, 'cat-item__art') : `<div class="cat-ph" role="img" aria-label="Photo coming soon"><img class="logo-ph" src="assets/images/brand/logo-mark.png" alt="" loading="lazy"><span>Photo coming soon</span></div>`}</div>
  <div class="cat-item__body"><h4>${it.name}</h4><p>${it.desc}</p><a class="cat-item__cta" href="${enquire(f, it)}">Enquire ${ico('i-arrow', 'ico ico--sm')}</a></div>
</li>`;

const indList = () => `<div class="industries__grid">
    <div class="industries__head">
      <p class="eyebrow" ${reveal()}>Industries we serve</p>
      <h2 class="title" ${reveal(.05)}>Wherever metal gets <span class="gold">cut.</span></h2>
      <p class="lead" ${reveal(.1)}>Typical application sectors for carbide cutting tools. Tell us what you machine and our team will help you find the right insert.</p>
      <div class="industries__preview" aria-hidden="true" data-ind-preview><svg viewBox="0 0 24 24"><use href="#i-auto" data-ind-use/></svg></div>
    </div>
    <ul class="ind-list" data-ind-list>
      ${INDUSTRIES.map(([icon, name, d], i) => `<li class="ind" data-icon="${icon}"><span class="ind__no">0${i + 1}</span><span class="ind__name">${name}</span><span class="ind__desc">${d}</span>${ico(icon, 'ind__ico')}</li>`).join('\n      ')}
    </ul>
  </div>`;

/* ================================================================ PAGES ==== */
// TURNING INSERT SHOWCASE: from the Duratec SS GRADE and STEEL GRADE posters.
// One large insert on the right; every insert style of the series is a thumbnail, and clicking one shows it large.
const TG = P + 'turning-grades/';
const TURN_SERIES = [
  { key: 'ss', short: 'Stainless steel', label: 'Inserts for processing stainless steel', iso: ['M', 'S'],
    hero: ['ss-hero', 'SS grade', 1081],
    grades: [
      ['DTM 8125', 'M20–M25', 'Mainly for stainless steel and general steel, in medium roughing and intermittent turning.'],
      ['DTM 8115', 'M10–M20', 'For medium and high cutting speeds in stainless steel, in finishing operations.'],
      ['DTS 7135', 'S30–S40', 'Specific grade for semi-finishing and roughing of austenitic stainless steel and HRSA.'] ],
    items: [['ss-a35', 'A35', 165], ['ss-a41', 'A41', 177], ['ss-gs', 'GS', 300], ['ss-ma', 'MA', 300], ['ss-ms', 'MS', 300], ['ss-ha', 'HA', 300], ['ss-hs', 'HS', 300],
      ['ss-sl-ccmt', 'SL-CCMT', 480], ['ss-sl-tcmt', 'SL-TCMT', 413], ['ss-sl-dcmt', 'SL-DCMT', 475], ['ss-sl-vbmt', 'SL-VBMT', 431]] },
  { key: 'steel', short: 'Steel', label: 'Inserts for processing steel', iso: ['P'],
    hero: ['steel-hero', 'Steel grade', 1024],
    grades: [
      ['DTP 9125', 'P15–P25', 'Improved toughness and wear resistance. First choice for steel, from finishing and medium cutting to roughing.'],
      ['DTP 9115', 'P10–P20', 'High wear-resistant substrate with multiple TiCN layers and a thick Al₂O₃ coating, for finishing steel at high speed.'] ],
    items: [['st-ccmt', 'CCMT', 343], ['st-tcmt', 'TCMT', 382], ['st-dcmt', 'DCMT', 658], ['st-hq', 'HQ', 158], ['st-mt', 'MT', 139], ['st-cq', 'CQ', 97]] },
];
// 3D model data per insert photo: ISO shape letter, face colour, flank colour, positive (1) / negative (0), PVD rainbow (1)
const SPEC3D = {
  'ss-hero': 'W #5e4352 #4d3644 0 0', 'ss-a35': 'S #c98f68 #b97e58 0 0', 'ss-a41': 'T #cf9873 #bf8862 0 0', 'ss-gs': 'C #3b4148 #30353b 0 0',
  'ss-ma': 'C #5c5862 #4a4650 0 0', 'ss-ms': 'T #2f2735 #261f2b 0 0', 'ss-ha': 'W #594351 #47343f 0 0', 'ss-hs': 'T #3b303b #2e252e 0 0',
  'ss-sl-ccmt': 'C #8e97a6 #8e97a6 1 1', 'ss-sl-tcmt': 'T #8e97a6 #8e97a6 1 1', 'ss-sl-dcmt': 'D #8e97a6 #8e97a6 1 1', 'ss-sl-vbmt': 'V #8e97a6 #8e97a6 1 1',
  'steel-hero': 'W #4b5157 #c9a23c 0 0', 'steel-cnmg': 'C #9aa0a6 #c9a23c 0 0', 'st-ccmt': 'C #c9a23c #c9a23c 1 0', 'st-tcmt': 'T #c9a23c #c9a23c 1 0', 'st-dcmt': 'D #c9a23c #c9a23c 1 0',
  'st-hq': 'C #4b5157 #c9a23c 0 0', 'st-mt': 'C #4b5157 #c9a23c 0 0', 'st-cq': 'C #c9a23c #c9a23c 0 0',
};
const spec3d = src => { const [shape, coat, side, pos, irid] = (SPEC3D[src] || 'C #666 #666 0 0').split(' '); return ` data-shape="${shape}" data-coat="${coat}" data-side="${side}" data-pos="${pos}" data-irid="${irid}"`; };
// a small source is never blown up past ~2.6x, so it stays sharp
const spotMax = w => Math.round(Math.min(620, w * 1.7));
const spotEnquire = (code) => `contact.html?product=${encodeURIComponent('Turning — Inserts Range')}&ref=${encodeURIComponent(code)}`;
const spotThumb = (s, [src, name, w], first, maxFn = spotMax) => `<li><button type="button" class="tspot__thumb${first ? ' is-active' : ''}" aria-pressed="${first ? 'true' : 'false'}"
          data-src="${TG}${src}.webp" data-name="${name}" data-series="${s.key}" data-series-name="${s.short}"${spec3d(src)} data-max="${maxFn(w)}" aria-label="Show ${name}, ${s.short.toLowerCase()} series">
          <img src="${TG}${src}.webp" alt="" loading="lazy" decoding="async"><span>${name}</span></button></li>`;
const turnSpot = (id = 'turning-inserts-showcase', kicker = 'Duratec grades') => {
  const s0 = TURN_SERIES[0];
  return `<section class="tspot" id="${id}" aria-labelledby="${id}-title" data-spot>
  <div class="container tspot__grid">
    <div class="tspot__side">
      <p class="sx-num" ${reveal()}>${kicker}</p>
      <h2 class="tspot__title" id="${id}-title" ${reveal(.05)}>Turning inserts</h2>
      <p class="tspot__intro" ${reveal(.1)}>Select an insert to see it up close.</p>
      ${TURN_SERIES.map(s => `<div class="tspot__series" ${reveal(.12)}>
        <p class="tspot__label">${s.label} ${isoChips(s.iso, 'iso-chips--sm')}</p>
        <ul class="tspot__thumbs">
          ${spotThumb(s, s.hero, s === s0)}
          ${s.items.map(it => spotThumb(s, it, false)).join('\n          ')}
        </ul>
      </div>`).join('\n      ')}
    </div>
    <div class="tspot__stage" ${reveal(.1)}>
      <figure class="tspot__fig">
        <img class="tspot__img" data-spot-img src="${TG}${s0.hero[0]}.webp" alt="Duratec ${s0.hero[1]} turning insert" style="max-width:${spotMax(s0.hero[2])}px" decoding="async">
        <img class="tspot__refl" data-spot-refl src="${TG}${s0.hero[0]}.webp" alt="" aria-hidden="true" style="max-width:${spotMax(s0.hero[2])}px">
      </figure>
      <div class="tspot__info" aria-live="polite">
        <p class="tspot__series-name" data-spot-series>${s0.short} series</p>
        <h3 class="tspot__name" data-spot-name>${s0.hero[1]}</h3>
        ${TURN_SERIES.map(s => `<table class="tspot__grades" data-spot-grades="${s.key}"${s === s0 ? '' : ' hidden'}>
          <caption class="visually-hidden">${s.short} grades</caption>
          <tbody>${s.grades.map(([g, r, t]) => `<tr><th scope="row">${g}</th><td class="tspot__iso">${r}</td><td>${t}</td></tr>`).join('')}</tbody>
        </table>`).join('\n        ')}
        <a class="btn btn--red btn--sm" data-spot-cta href="${spotEnquire(s0.short + ' series')}">Enquire about this insert ${ico('i-arrow')}</a>
      </div>
    </div>
  </div>
</section>`;
};


// HOMEPAGE HERO: premium product stage. A large insert with photographic depth (CSS 3D), switched by thumbnails.
// Only high-resolution photos are featured here, so the large view stays sharp.
// a bright spark that revolves around an ellipse, with a fading comet tail (SVG animateMotion)
const hxSpark = (cx, cy, rx, ry, rot, dur, dir = 1, begin = 0, size = 1) => {
  const sweep = dir > 0 ? 1 : 0;
  const path = `M${cx - rx},${cy} a${rx},${ry} 0 1,${sweep} ${2 * rx},0 a${rx},${ry} 0 1,${sweep} ${-2 * rx},0`;
  const TAIL = 30;
  const dots = Array.from({ length: TAIL }, (_, i) => {
    const k = 1 - i / TAIL, r = (i ? 0.8 + 4.2 * k : 7.5) * size, op = i ? (0.95 * k * k).toFixed(3) : 1;
    return `<circle r="${r.toFixed(2)}" fill="${i ? '#ffe9b0' : '#fff'}" opacity="${op}"><animateMotion dur="${dur}s" begin="${(begin - i * 0.014).toFixed(3)}s" repeatCount="indefinite" rotate="auto" path="${path}"/></circle>`;
  }).join('');
  return `<g class="hx__spark" transform="rotate(${rot} ${cx} ${cy})" filter="url(#hxSparkGlow)">${dots}</g>`;
};
// SS and Steel picks for the 3D viewer data (read by tools/build-insert3d-data.py).
const HERO_PICKS = { ss: ['ss-hero', 'ss-sl-ccmt', 'ss-sl-tcmt', 'ss-sl-dcmt', 'ss-ha', 'ss-gs'], steel: ['steel-cnmg', 'st-ccmt', 'st-tcmt', 'st-dcmt'] };

// HERO CAROUSEL product slides: from the product catalogue (pdf/NATO 1.pdf, section pages 8, 26, 39, 56, 64, 66).
// Photos are made by tools/build-hero-slides.py into assets/images/products/catalog/<key>/.
// Each item: img = photo file, big = larger photo for the stage (optional), codes = [code, value] exactly as printed in the catalogue tables.
const CAT = P + 'catalog/';
const HERO_SLIDES = [
  { key: 'turning', name: 'Turning Inserts', href: 'turning.html', iso: ['P', 'M'], spec: 'Re',
    sub: 'Inserts for processing stainless steel · Inserts for processing steel',
    points: ['Reliable, giving problem-free machining', 'Cutting resistance small, metal surface treatment, good wear resistance'],
    items: [
      { img: 'wnmg-sf', codes: [['WNMG080404-SF', '0.4'], ['WNMG080408-SF', '0.8']], lead: true },
      { img: 'cnmg-sf', codes: [['CNMG120404-SF', '0.4'], ['CNMG120408-SF', '0.8']] },
      { img: 'cnmg-sm', codes: [['CNMG120404-SM', '0.4'], ['CNMG120408-SM', '0.8'], ['CNMG120412-SM', '1.2']] },
      { img: 'ccmt-em', codes: [['CCMT09T304M-EM', '0.4'], ['CCMT09T308M-EM', '0.8']] },
      { img: 'dnmg-sf', codes: [['DNMG150604-SF', '0.4'], ['DNMG150608-SF', '0.8']] },
      { img: 'cnmg-pf', codes: [['CNMG120404-PF', '0.4'], ['CNMG120408-PF', '0.8']] },
      { img: 'wnmg-43', codes: [['WNMG080404-43', '0.4'], ['WNMG080408-43', '0.8'], ['WNMG080412-43', '1.2']] },
      { img: 'wnmg-pm', codes: [['WNMG080404-PM', '0.4'], ['WNMG080408-PM', '0.8'], ['WNMG080412-PM', '1.2']] },
      { img: 'tnmg-tc', codes: [['TNMG160404-TC', '0.4'], ['TNMG160408-TC', '0.8'], ['TNMG160412-TC', '1.2']] } ] },
  { key: 'cermet', name: 'Cermet', href: 'turning.html', iso: ['P'], spec: 'Re',
    sub: 'Coated cermet inserts for finishing steel',
    points: ['Cutting resistance small', 'Metal surface treatment, good wear resistance'],
    items: [
      { img: 'tngg-s', big: 'tngg-s-lead', codes: [['TNGG160402R-S', '0.2'], ['TNGG160402L-S', '0.2'], ['TNGG160404R-S', '0.4'], ['TNGG160404L-S', '0.4']], lead: true },
      { img: 'ccgt-f', codes: [['CCGT060202R-F', '0.2'], ['CCGT060204R-F', '0.4'], ['CCGT09T302R-F', '0.2'], ['CCGT09T304R-F', '0.4']] },
      { img: 'dcgt-u', codes: [['DCGT070202ER-U', '0.2'], ['DCGT070204ER-U', '0.4'], ['DCGT11T302ER-U', '0.2'], ['DCGT11T304ER-U', '0.4']] },
      { img: 'wnmg-hq', codes: [['WNMG080404-HQ', '0.4'], ['WNMG080408-HQ', '0.8']] },
      { img: 'tnmg-hq', codes: [['TNMG160404-HQ', '0.4'], ['TNMG160408-HQ', '0.8']] },
      { img: 'dcmt-hq', codes: [['DCMT070204-HQ', '0.4'], ['DCMT11T304-HQ', '0.4'], ['DCMT11T308-HQ', '0.8']] } ] },
  { key: 'milling', name: 'Milling Inserts', href: 'milling.html', iso: ['P', 'M', 'K'], spec: 'Re',
    sub: 'HNMX · Economical: 12 cutting edges, high feed milling inserts',
    points: ['Machining versatility over a wide range of materials', 'Excellent wear resistance; depth of cut up to 5 mm max.'],
    items: [
      { img: 'hnmx', codes: [['HNMX0906ANSN-R', '']], lead: true },
      { img: 'sdmt-gm', codes: [['SDMT120512-GM', '1.2'], ['SDMT150512-GM', '1.2']] },
      { img: 'rckt', codes: [['RCKT1204MO', ''], ['RCKT1606MO', '']] },
      { img: 'lnmu-mj', codes: [['LNMU030310ZER-MJ', '1.2']] },
      { img: 'snmx', codes: [['SNMX1206ANN', '0.8'], ['SNMX120612FM', '0.8']] },
      { img: 'rt-81', codes: [['RT070204R-81', '0.4'], ['RT100308R-81', '0.8']] },
      { img: 'wnmu-gm', codes: [['WNMU040308EN-GM', '0.8'], ['WNMU040310EN-GM', '1']] } ] },
  { key: 'grooving', name: 'Parting &amp; Grooving', href: 'grooving.html', iso: ['P', 'M', 'K'], spec: 'W',
    sub: 'Parting &amp; grooving machining',
    points: ['Cutting resistance small', 'Metal surface treatment, good wear resistance'],
    items: [
      { img: 'mgmn-t', codes: [['MGMN200-T', '2'], ['MGMN300-T', '3'], ['MGMN400-T', '4'], ['MGMN500-T', '5']], lead: true },
      { img: 'mgmn-g', codes: [['MGMN200-G', '2'], ['MGMN300-G', '3'], ['MGMN400-G', '4']] },
      { img: 'mgmn-cm', codes: [['MGMN300-CM', '3']] },
      { img: 'mgmn-tf', codes: [['MGMN300-TF', '3']] } ] },
  { key: 'drilling', name: 'Drilling Inserts', href: 'drilling.html', iso: ['P', 'M', 'K'], spec: 'Re',
    sub: 'U-drill inserts',
    points: ['High shock resistance &amp; wear resistance', 'Sharp cutting edge for a smooth surface, good chip breaking'],
    items: [
      { img: 'wcmx', big: 'wcmx-lead', codes: [['WCMX030208', '0.8'], ['WCMX040208', '0.8'], ['WCMX050308', '0.8'], ['WCMX06T308', '0.8'], ['WCMX080412', '1.2']], lead: true },
      { img: 'spmg', codes: [['SPMG050204', '0.4'], ['SPMG060204', '0.4'], ['SPMG07T308', '0.8'], ['SPMG090408', '0.8'], ['SPMG110408', '0.8']] },
      { img: 'tpmt', codes: [['TPMT16T312', ''], ['TPMT220612', '']] },
      { img: 'tpmx', codes: [['TPMX140308', '0.8'], ['TPMX170408', '0.8'], ['TPMX240512', '1.2'], ['TPMX280716', '1.6']] },
      { img: 'somt-dm', codes: [['SOMT050204-DM', '0.4'], ['SOMT060204-DM', '0.4'], ['SOMT070306-DM', '0.6'], ['SOMT08T306-DM', '0.6'], ['SOMT09T308-DM', '0.8'], ['SOMT11T308-DM', '0.8']] },
      { img: 'r424', codes: [['R424.9-13T308', ''], ['R424.9-180608', '']] } ] },
  { key: 'threading', name: 'Threading Inserts', href: 'threading.html', iso: ['P', 'M', 'K'], spec: 'Pitch',
    sub: 'ISO metric, trapezoidal and 55° profiles',
    points: ['The positive rake angle makes the cutting performance excellent, with reliable chip curling', 'High repeat accuracy; various thread tooth shapes'],
    items: [
      { img: '16er-iso', big: 'threading-lead', codes: [['16ER 1.0ISO', '1.0'], ['16ER 1.5ISO', '1.5'], ['16ER 2.0ISO', '2.0'], ['16ER 2.5ISO', '2.5'], ['16ER 3.0ISO', '3.0']], lead: true },
      { img: '22ir-iso', codes: [['22IR 3.0ISO', '3.0'], ['22IR 4.0ISO', '4.0'], ['22IR 5.0ISO', '5.0'], ['22IR 6.0ISO', '6.0']] },
      { img: '22ver-tr', codes: [['22VER 3.0TR', '3.0'], ['22VER 4.0TR', '4.0'], ['22VER 5.0TR', '5.0'], ['27VER 6.0TR', '6.0']] },
      { img: '27vir-tr', codes: [['27VIR 6.0TR', '6.0'], ['27VIR 8.0TR', '8.0'], ['27VIR 10TR', '10'], ['27VIR 12TR', '12']] },
      { img: '27er-q55', codes: [['27ER Q55', '5.5-6.0']] },
      { img: '16er-tr', codes: [['16ER 1.5TR', '1.5'], ['16ER 2.0TR', '2.0'], ['16ER 3.0TR', '3.0'], ['16ER 4.0TR', '4.0']] },
      { img: '16ir-tr', codes: [['16IR 1.5TR', '1.5'], ['16IR 2.0TR', '2.0'], ['16IR 3.0TR', '3.0'], ['16IR 4.0TR', '4.0']] } ] },
];
const SPEC_LABEL = { Re: 'Corner radius Re (mm)', W: 'Width W (mm)', Pitch: 'Pitch (mm)' };
const HS_TOTAL = HERO_SLIDES.length + 1;
const pad2 = n => String(n).padStart(2, '0');
const hsSrc = (s, file) => `${CAT}${s.key}/${file}.webp`;
const hsFamily = c => c.split(/[ \d]/)[0];   // "CNMG120404-SM" -> "CNMG", "16ER 1.0ISO" -> "" (handled below)
const hsWord = it => hsFamily(it.codes[0][0]) || it.codes[0][0].split(' ')[0];
const hsCodes = (s, it) => it.codes.slice(0, 4).map(([c, v]) => `<li><strong>${c}</strong>${v ? `<span>${s.spec} ${v}</span>` : ''}</li>`).join('');
const hsEnquire = (s, code) => `contact.html?product=${encodeURIComponent(plain(s.name) + ' — Inserts')}&ref=${encodeURIComponent(code)}`;

// one product slide: copy + clickable insert boxes on the left, the selected insert large on the right
const heroSlide = (s, i) => {
  const n = i + 2, first = s.items[0], big = hsSrc(s, first.big || first.img);
  return `<div class="hs hs--product hs--${s.key}" role="group" aria-roledescription="slide" aria-label="${n} of ${HS_TOTAL}: ${plain(s.name)}" data-hs data-hs-slide aria-hidden="true" inert>
      <div class="container hx__grid">
        <div class="hx__copy">
          <p class="hs__kicker"><span>${pad2(n)}</span> / ${pad2(HS_TOTAL)} · Duratec catalogue</p>
          <h2 class="hs__title">${s.name}</h2>
          <p class="hs__sub">${s.sub}</p>
          <ul class="hs__points">${s.points.map(p => `<li>${ico('i-check')}${p}</li>`).join('')}</ul>
          <ul class="hs__thumbs">${s.items.map((it, k) => `<li><button type="button" class="hs__thumb${k ? '' : ' is-active'}" aria-pressed="${k ? 'false' : 'true'}"
            data-big="${hsSrc(s, it.big || it.img)}" data-word="${hsWord(it)}" data-code="${it.codes[0][0]}" data-lead="${it.lead || it.big ? 1 : 0}" data-codes="${esc(hsCodes(s, it))}">
            <img src="${hsSrc(s, it.img)}" alt="" loading="lazy" decoding="async"><span>${it.codes[0][0]}</span></button></li>`).join('')}</ul>
          <div class="sx-hero__cta">
            <a class="btn btn--red" href="${s.href}">View ${plain(s.name).toLowerCase().replace(' inserts', '')} range ${ico('i-arrow')}</a>
            <a class="btn btn--line" href="products.html#catalog">Full catalogue</a>
          </div>
        </div>
        <div class="hx__stage">
          <p class="hx__word" aria-hidden="true" data-hs-word>${hsWord(first)}</p>
          <div class="h3d hs__obj${first.lead || first.big ? ' is-lead' : ''}" data-tilt3d data-hs-box>
            <div class="h3d__obj"><img class="h3d__face" data-hs-img src="${big}" alt="${first.codes[0][0]} ${plain(s.name).toLowerCase()}" loading="lazy" decoding="async"></div>
            <img class="h3d__refl" data-hs-refl src="${big}" alt="" aria-hidden="true" loading="lazy">
            <span class="h3d__shadow" aria-hidden="true"></span>
          </div>
          <div class="hx__info hs__info" aria-live="polite">
            <div class="hs__spec"><p class="tspot__series-name">${SPEC_LABEL[s.spec]}</p><ul class="hs__codes" data-hs-codes>${hsCodes(s, first)}</ul></div>
            <a class="btn btn--red btn--sm" data-hs-cta href="${hsEnquire(s, first.codes[0][0])}">Enquire ${ico('i-arrow')}</a>
          </div>
        </div>
      </div>
    </div>`;
};

// slide 1: welcome banner. Cutting tools on the left (grooving holders and blades, U-drill), the headline and
// OEM promise in the middle, a heap of our inserts on the right. --x/--y/--w = position and width in the cluster, --r = turn.
const HW_TOOLS = [
  ['catalog/welcome/u-drill', 'Duratec U-drill', '-12%', '-4%', '96%', '-4deg'],
  ['catalog/welcome/grooving-tools', 'Duratec grooving tool holders and parting blades', '6%', '30%', '84%', '0deg'],
  ['catalog/grooving/mgmn-t', 'MGMN-T grooving insert', '76%', '8%', '17%', '8deg'],
  ['catalog/grooving/mgmn-cm', 'MGMN-CM grooving insert', '86%', '30%', '15%', '-6deg'],
];
const HW_INSERTS = [
  ['catalog/milling/hnmx', 'HNMX milling insert', '2%', '6%', '34%', '-8deg'],
  ['catalog/threading/threading-lead', 'Threading insert', '33%', '-4%', '27%', '6deg'],
  ['catalog/turning/wnmg-sf', 'WNMG turning insert', '52%', '4%', '48%', '4deg'],
  ['catalog/welcome/milling-insert', 'Milling insert', '24%', '38%', '24%', '0deg'],
  ['catalog/welcome/st-ccmt', 'CCMT steel grade insert', '-2%', '56%', '25%', '-10deg'],
  ['catalog/welcome/ss-sl-ccmt', 'SL-CCMT stainless grade insert', '44%', '62%', '22%', '8deg'],
  ['catalog/cermet/tngg-s-lead', 'TNGG cermet insert', '64%', '58%', '21%', '-6deg'],
  ['catalog/drilling/wcmx', 'WCMX drilling insert', '83%', '56%', '17%', '10deg'],
];
const heroWelcome = () => {
  const imgs = list => list.map(([f, alt, x, y, w, r], i) => `<img class="hw__p" src="${P}${f}.webp" alt="${alt}" style="--x:${x};--y:${y};--w:${w};--r:${r};--i:${i}" decoding="async"${i < 3 ? ' fetchpriority="high"' : ' loading="lazy"'}>`).join('\n          ');
  return `<div class="hs hs--welcome is-active" role="group" aria-roledescription="slide" aria-label="1 of ${HS_TOTAL}: Welcome" data-hs-slide>
      <div class="hw">
        <a class="hw__cluster hw__cluster--tools" href="grooving.html" aria-label="Grooving and drilling tools">
          ${imgs(HW_TOOLS)}
        </a>
        <div class="hw__copy">
          <p class="hw__kicker sx-rise" style="--d:.15s">Welcome to Duratec Carbide</p>
          <h1 class="hw__title" id="hero-title"><span class="sx-line" style="--d:.2s"><span>CNC Cutting</span></span> <span class="sx-line" style="--d:.3s"><span>Tools<span class="sx-red">.</span></span></span></h1>
          <p class="hw__promo sx-rise" style="--d:.45s">Professional Customized OEM</p>
          <p class="hw__lead sx-rise" style="--d:.55s">Turning · Cermet · Milling · Grooving · Drilling · Threading</p>
          <div class="sx-hero__cta hw__cta sx-rise" style="--d:.65s">
            <a class="btn btn--red" href="products.html">Explore products ${ico('i-arrow')}</a>
            <a class="btn btn--line" href="contact.html">Request a quote</a>
          </div>
        </div>
        <a class="hw__cluster hw__cluster--inserts" href="products.html#catalog" aria-label="Duratec carbide inserts">
          ${imgs(HW_INSERTS)}
        </a>
      </div>
    </div>`;
};

const heroCarousel = () => {
  return `<section class="hx" id="home" aria-labelledby="hero-title" aria-roledescription="carousel" data-hcar>
  <div class="hx__bg" aria-hidden="true">
    <svg class="hx__swoosh" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="hxRib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="hxRib2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#aab4bc" stop-opacity="0"/></linearGradient>
        <linearGradient id="hxRing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="hxGlow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <filter id="hxSparkGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <ellipse class="hx__orbit" cx="1150" cy="470" rx="420" ry="120" fill="none" stroke="url(#hxRing)" stroke-width="2.4" transform="rotate(-10 1150 470)"/>
      <ellipse class="hx__orbit hx__orbit--2" cx="1150" cy="470" rx="330" ry="86" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" transform="rotate(-10 1150 470)"/>
      <ellipse class="hx__streak hx__streak--3" cx="1150" cy="470" rx="420" ry="120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" pathLength="1000" transform="rotate(-10 1150 470)"/>
      <ellipse class="hx__ring" cx="1090" cy="430" rx="640" ry="250" fill="none" stroke="url(#hxRing)" stroke-width="1.6" transform="rotate(-12 1090 430)"/>
      <ellipse class="hx__ring hx__ring--2" cx="1090" cy="430" rx="520" ry="190" fill="none" stroke="url(#hxRing)" stroke-width="1" transform="rotate(-12 1090 430)"/>
      <ellipse class="hx__ring hx__ring--3" cx="1120" cy="450" rx="760" ry="320" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" transform="rotate(-12 1120 450)"/>
      <path class="hx__ribbon" d="M-100 610 C 300 470, 700 430, 1050 470 S 1550 560, 1750 470 L 1750 520 C 1500 610, 1250 540, 1040 520 S 400 520, -100 680 Z" fill="url(#hxRib)"/>
      <path class="hx__ribbon hx__ribbon--2" d="M200 120 C 600 260, 1000 300, 1400 210 S 1700 120, 1800 160 L 1800 185 C 1650 160, 1450 260, 1380 250 S 700 300, 200 150 Z" fill="url(#hxRib2)"/>
      <ellipse class="hx__streak" cx="1090" cy="430" rx="640" ry="250" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" pathLength="1000" transform="rotate(-12 1090 430)"/>
      <ellipse class="hx__streak hx__streak--2" cx="1120" cy="450" rx="760" ry="320" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" pathLength="1000" transform="rotate(-12 1120 450)"/>
      ${hxSpark(1150, 470, 420, 120, -10, 6, 1, 0, 1.15)}
      ${hxSpark(1150, 470, 420, 120, -10, 6, 1, -3, 0.8)}
      ${hxSpark(1090, 430, 640, 250, -12, 11, -1, -2, 0.95)}
      ${hxSpark(1150, 470, 330, 86, -10, 4.5, -1, -1, 0.7)}
      <circle class="hx__glow" cx="1110" cy="420" r="380" fill="url(#hxGlow)"/>
    </svg>
    <span class="hx__floor"></span><span class="hx__flare"></span>
  </div>
  <div class="hs__track" aria-live="off" data-hs-track>
    ${heroWelcome()}
    ${HERO_SLIDES.map(heroSlide).join('\n    ')}
  </div>
  <div class="hs__nav">
    <button type="button" class="hs__arrow hs__arrow--prev" data-hs-prev aria-label="Previous slide">${ico('i-chev-l')}</button>
    <ol class="hs__dots">${['Welcome', ...HERO_SLIDES.map(s => plain(s.name))].map((t, i) => `<li><button type="button" class="hs__dot${i ? '' : ' is-active'}" data-hs-go="${i}" aria-label="Slide ${i + 1}: ${t}"${i ? '' : ' aria-current="true"'}><span></span></button></li>`).join('')}</ol>
    <button type="button" class="hs__arrow hs__arrow--next" data-hs-next aria-label="Next slide">${ico('i-chev-r')}</button>
  </div>
</section>`;
};

// ABOUT: picture cards (photo or graphic on top, title and text below)
const aboutCard = (media, title, text, d) => `<article class="acard" ${reveal(d)}><div class="acard__media">${media}</div><div class="acard__body"><h3>${title}</h3><p>${text}</p></div></article>`;
const ABOUT_CARDS = () => [
  aboutCard(photo('milling-spindle', { alt: 'CNC milling spindle machining a part', sizes: '(min-width: 1024px) 33vw, 100vw' }), 'R&amp;D Centre in Osaka', `Grades and geometries developed at our R&amp;D Centre in ${SITE.rnd}`, 0),
  aboutCard(photo('factory-line', { alt: 'Modern manufacturing hall', sizes: '(min-width: 1024px) 33vw, 100vw' }), 'Factory in Zhuzhou', 'Carbide cutting tools made at our factory in Tanyan District, Zhuzhou, China.', .08),
  aboutCard(`<div class="acard__art acard__art--num"><b data-count="${ITEM_COUNT}">${ITEM_COUNT}</b><span>Product categories</span></div>`, `${ITEM_COUNT} product categories`, 'Inserts, tool holders, boring bars, U-drills, cutters and parting blades.', .16),
  aboutCard(`<div class="acard__art acard__art--map"><img src="assets/images/world-dots.svg" alt="" loading="lazy"><i style="--x:58%;--y:30%"></i><i style="--x:56%;--y:38%"></i><i style="--x:62%;--y:44%"></i><i style="--x:50%;--y:30%"></i><i style="--x:69%;--y:46%"></i><i style="--x:78%;--y:47%"></i><i class="is-hq" style="--x:79%;--y:40%"></i><i class="is-hq" style="--x:86%;--y:37%"></i></div>`, `${SITE.markets.length} distributor markets`, `${SITE.markets.slice(0, -1).join(', ')} and ${SITE.markets.slice(-1)}, plus a direct export desk.`, 0),
  aboutCard(photo('turning-lathe', { alt: 'Indexable insert turning a steel bar', sizes: '(min-width: 1024px) 33vw, 100vw' }), 'Grade advice', 'Inserts matched to your workpiece by ISO 513 material group: steel, stainless, cast iron and more.', .08),
  aboutCard(`<div class="acard__art acard__art--fam">${FAMILIES.map((f, i) => `<img src="${P}cutouts/${STORY_CUT[f.key]}.webp" alt="" loading="lazy" style="--i:${i}">`).join('')}</div>`, 'Five product families', FAMILIES.map(f => f.name).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.', .16),
];

// HOME: product family cards (studio image on top, centred title)
const FAM_CARD_IMG = { turning: 'turning-grades/ss-hero' }; // one large insert reads better on the card than the small row
const famCard = (f, i) => `<a class="pfam pfam--${f.key}" href="${f.key}.html" ${reveal(i * .07)}>
  <div class="pfam__stage"><img src="${P}${FAM_CARD_IMG[f.key] || 'cutouts/' + STORY_CUT[f.key]}.webp" alt="${f.product.replace('&', '&amp;')} by Duratec" loading="lazy" decoding="async"><span class="pfam__shadow" aria-hidden="true"></span></div>
  <div class="pfam__body"><h3>${f.name}</h3><p>${f.text}</p><span class="pfam__go">${f.items.length} product types ${ico('i-arrow', 'ico ico--sm')}</span></div>
</a>`;

// scroll story (pinned product that changes as you scroll), used on the products page
const storySection = () => `<section class="sx-sec sx-sec--mist featured" id="products-story" aria-labelledby="story-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>Five operations</p><h2 class="sx-h2" id="story-title" ${reveal(.05)}>One manufacturer.<br>Every operation.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>Scroll through the five product families and the product types in each.</p></div>
    </div>
    <div class="featured__layout" data-featured>
      <div class="featured__sticky" aria-hidden="true">
        <div class="fstage">
          <div class="fstage__ring"></div><div class="fstage__ring fstage__ring--2"></div>
          ${FAMILIES.map((f, i) => `<img data-fslide="${f.key}" class="fslide${i ? '' : ' is-active'}" src="${P}cutouts/${STORY_CUT[f.key]}.webp" alt="" loading="lazy" decoding="async">`).join('')}
          <div class="fstage__count"><span data-feat-num>01</span><i></i>05</div>
        </div>
      </div>
      <div class="featured__steps">
        ${FAMILIES.map((f, i) => `<article class="fstep" data-fstep="${f.key}" data-index="${i}"><p class="fstep__no"><span>${f.no}</span> ${f.title}</p><h3 class="fstep__title">${f.tag}</h3><p class="fstep__text">${f.text}</p><ul class="fstep__items">${f.items.map(it => `<li><a href="${f.key}.html#${it.id}">${it.name}${ico('i-arrow', 'ico ico--sm')}</a></li>`).join('')}</ul><a class="btn btn--line btn--sm" href="${f.key}.html">Explore ${f.name.toLowerCase()} ${ico('i-arrow')}</a></article>`).join('\n        ')}
      </div>
  </div>
</section>`;
// transparent cut-outs used by the homepage scroll story
const STORY_CUT = { turning: 'turning-family', milling: 'milling-family', drilling: 'drilling-family', threading: 'threading-inserts', grooving: 'grooving-family' };
const TICKER = [[TG+'ss-hero','SS series'],[G+'m60-thread-er','M60'],[TG+'st-ccmt','CCMT'],[G+'t60-spmt-pd','T60'],[TG+'ss-ha','HA'],[G+'nz3308-er','NZ3308'],[TG+'st-tcmt','TCMT'],[G+'t50-wcmt-gm','T50'],[TG+'ss-sl-ccmt','SL-CCMT'],[G+'nz6130-er','NZ6130'],[TG+'st-hq','HQ'],[G+'t60-xomt-pd','T60'],[TG+'ss-gs','GS'],[G+'nz6530-a','NZ6530']];
const tickerItems = (hidden) => TICKER.map(([src, n]) => `<li${hidden ? ' aria-hidden="true"' : ''}><img src="${src}.webp" alt="" decoding="async"><span>${n}</span></li>`).join('');
// HOME (Modern Swiss Industrial)
const MAT_DIAL = `<div class="mat" data-materials>
        <div class="mat__dial" role="tablist" aria-label="ISO material groups" aria-orientation="horizontal">
          <svg class="mat__svg" viewBox="0 0 400 400" aria-hidden="true" data-mat-svg></svg>
          <div class="mat__centre" aria-hidden="true"><span>ISO 513</span><strong>Material<br>groups</strong></div>
        </div>
        <div class="mat__panel" data-mat-panel aria-live="polite">
          <div class="mat__badge" data-mat-badge>P</div>
          <p class="mat__kicker" data-mat-kicker>Group P</p>
          <h3 class="mat__name" data-mat-name>Steel</h3>
          <p class="mat__desc" data-mat-desc></p>
          <a class="btn btn--red btn--sm" href="contact.html" data-mat-cta>Ask for grade advice ${ico('i-arrow')}</a>
        </div>
      </div>`;
page({ file: 'index.html', active: 'home', intro: true, theme: 'swiss',
  title: 'Duratec Carbide Co., Ltd. | Precision Carbide Cutting Tools',
  desc: 'Duratec Carbide Co., Ltd. manufactures turning, milling, U-drilling, parting &amp; grooving and threading carbide inserts. Factory in Zhuzhou, China. R&amp;D Centre in Osaka, Japan.',
  body: `
${heroCarousel()}

<div class="sx-ticker" aria-label="Duratec insert range">
  <ul class="sx-ticker__track">${tickerItems(false)}${tickerItems(true)}</ul>
</div>

<section class="sx-sec" aria-labelledby="intro-title">
  <div class="container sx-split">
    <div>
      <p class="sx-num" ${reveal()}>01 — Company</p>
      <h2 class="sx-h2" id="intro-title" ${reveal(.05)}>Developed in Osaka.<br>Made in Zhuzhou.</h2>
      <p class="sx-p" ${reveal(.1)}>${SITE.name} is a carbide cutting-tool manufacturer. Our factory is in Zhuzhou, China, and our R&amp;D Centre is in Osaka, Japan.</p>
      <p class="sx-p" ${reveal(.15)}>We make turning, milling, U-drilling, parting &amp; grooving and threading inserts, together with the holders, boring bars, drills and cutters that carry them, and supply machinists through distributors in six markets.</p>
      <div class="sx-sites" ${reveal(.2)}>
        <div>${ico('i-factory')}<p><strong>Factory</strong>Tanyan District, Zhuzhou, China</p></div>
        <div>${ico('i-lab')}<p><strong>R&amp;D Centre</strong>Osaka-Shi, Osaka, Japan</p></div>
      </div>
      <a class="sx-link" href="about.html" ${reveal(.25)}>About Duratec ${ico('i-arrow')}</a>
    </div>
    <figure class="sx-media sx-media--tall" ${reveal()}>${photo('factory-line', { alt: 'Modern manufacturing hall', sizes: '(min-width: 1024px) 50vw, 100vw' })}<figcaption>Manufacturing · Zhuzhou</figcaption></figure>
  </div>
</section>

<section class="sx-sec sx-sec--mist" id="product-families" aria-labelledby="cats-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>02 — Products</p><h2 class="sx-h2" id="cats-title" ${reveal(.05)}>Five operations.<br>One manufacturer.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>Indexable carbide inserts and the tooling that carries them, ${ITEM_COUNT} product categories across five families.</p><a class="sx-link" href="products.html" ${reveal(.15)}>All products &amp; catalog ${ico('i-arrow')}</a></div>
    </div>
    <div class="pfams">
      ${FAMILIES.map(famCard).join('\n      ')}
    </div>
    </div>
  </div>
</section>

<section class="sx-sec" aria-labelledby="ind-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>03 — Industries</p><h2 class="sx-h2" id="ind-title" ${reveal(.05)}>Wherever metal<br>gets cut.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>Typical application sectors for carbide cutting tools. Tell us what you machine and our team will help you find the right insert.</p><a class="sx-link" href="industries.html" ${reveal(.15)}>Industries we serve ${ico('i-arrow')}</a></div>
    </div>
    <ul class="sx-inds">
      ${INDUSTRIES.map(([icon, name, d], i) => `<li class="sx-ind" ${reveal((i % 4) * .05)}>${ico(icon)}<h3>${name}</h3><p>${d}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="sx-sec sx-sec--mist" id="materials" aria-labelledby="cap-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>04 — Engineering capabilities</p><h2 class="sx-h2" id="cap-title" ${reveal(.05)}>Grades matched<br>to the material.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>From product development in Japan to manufacturing in China, every Duratec grade is made for a specific ISO 513 workpiece group. Select a group on the chart.</p></div>
    </div>
    <div class="sx-caps">
      <ol class="sx-caplist">
        <li ${reveal()}><span>01</span><div><h3>Research &amp; development</h3><p>Product development and engineering at our R&amp;D Centre in Osaka-Shi, Japan.</p></div></li>
        <li ${reveal(.05)}><span>02</span><div><h3>Carbide manufacturing</h3><p>Inserts and tooling made at our factory in Tanyan District, Zhuzhou, China.</p></div></li>
        <li ${reveal(.1)}><span>03</span><div><h3>Threading profiles</h3><p>ISO metric full profile, 55° and 60° partial profile and Whitworth inserts, plus deep-hole thread milling.</p></div></li>
        <li ${reveal(.15)}><span>04</span><div><h3>Holemaking</h3><p>Inserts for U-drills, fast drills, single-edge U-drills and deep-hole drills.</p></div></li>
        <li ${reveal(.2)}><span>05</span><div><h3>A complete tooling range</h3><p>Inserts with the holders, boring bars, drills, cutters and parting blades that carry them.</p></div></li>
      </ol>
      <div class="sx-matcard" ${reveal(.1)}>${MAT_DIAL}</div>
    </div>
  </div>
</section>

<section class="sx-sec" aria-labelledby="why-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>05 — Why Duratec</p><h2 class="sx-h2" id="why-title" ${reveal(.05)}>One organisation,<br>design to dock.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>One organisation connects product development in Japan, manufacturing in China and supply to distributors in six markets.</p></div>
    </div>
    <div class="sx-why">
      <article ${reveal()}><span class="sx-why__ico">${ico('i-lab')}</span><h3>Developed in Japan</h3><p>Grades and geometries engineered at our R&amp;D Centre in Osaka.</p></article>
      <article ${reveal(.06)}><span class="sx-why__ico">${ico('i-factory')}</span><h3>Own manufacturing</h3><p>Produced at our own factory in Zhuzhou, China.</p></article>
      <article ${reveal(.12)}><span class="sx-why__ico">${ico('i-shield')}</span><h3>Grade advice</h3><p>Inserts matched to your workpiece by ISO 513 material group.</p></article>
      <article ${reveal(.18)}><span class="sx-why__ico">${ico('i-globe')}</span><h3>Distributor network</h3><p>${SITE.markets.join(', ')}, plus a direct export desk.</p></article>
    </div>
  </div>
</section>

<section class="sx-sec sx-sec--mist" id="featured" aria-labelledby="feat-title">
  <div class="container">
    <div class="sx-head">
      <div><p class="sx-num" ${reveal()}>06 — Featured grades</p><h2 class="sx-h2" id="feat-title" ${reveal(.05)}>From the Duratec<br>catalogue.</h2></div>
      <div><p class="sx-p" ${reveal(.1)}>Threading and holemaking grades, each engineered for specific workpiece materials.</p><a class="sx-link" href="products.html#grades" ${reveal(.15)}>All grades ${ico('i-arrow')}</a></div>
    </div>
    <div class="sx-gspot" data-hero aria-roledescription="carousel" aria-label="Featured Duratec grades" ${reveal()}>
      <div class="sx-gspot__tabs stage__dots" role="tablist" aria-label="Choose grade">${GRADES.map((g, i) => `<button type="button" role="tab" class="dot sx-gtab${i ? '' : ' is-active'}" aria-selected="${i ? 'false' : 'true'}"><strong>${g.code}</strong><span>${g.short}</span></button>`).join('')}</div>
      <div class="sx-gspot__panel" data-hero-bar>
        <div class="sx-gspot__slides">
          ${GRADES.map((g, i) => `<article class="sx-gslide${i ? '' : ' is-active'}" data-slide data-name="${g.code} · ${plain(g.short)}" data-href="${g.href}" aria-hidden="${i ? 'true' : 'false'}">
            <div class="sx-gslide__stage">${g.hero.slice(0, 3).map((p, n) => `<img src="${G}${p.src}.webp" alt="${n ? '' : 'Duratec ' + g.code + ' insert'}" loading="lazy" decoding="async" style="--n:${n}">`).join('')}</div>
            <div class="sx-gslide__info"><p class="sx-gslide__use">${g.use}</p><h3>${g.code}</h3><p class="sx-gslide__for">Engineered for <strong>${g.material}</strong></p><p class="sx-p">${g.text}</p>${isoChips(g.iso)}<a class="btn btn--line btn--sm" href="${g.href}">View grade ${ico('i-arrow')}</a></div>
          </article>`).join('\n          ')}
        </div>
        <div class="sx-gspot__bar">
          <p class="stage__caption" aria-live="polite"><span class="stage__num" data-hero-num>01</span><span class="stage__name" data-hero-name>${GRADES[0].code} · ${GRADES[0].short}</span></p>
          <a class="stage__link visually-hidden" href="${GRADES[0].href}" data-hero-link tabindex="-1">View grade</a>
          <div class="sx-gspot__ctl">
            <button type="button" class="ctl" data-hero-prev aria-label="Previous grade">${ico('i-chev-l')}</button>
            <button type="button" class="ctl" data-hero-toggle aria-label="Pause rotation" aria-pressed="false"><svg class="ico" aria-hidden="true"><use href="#i-pause" data-toggle-use/></svg></button>
            <button type="button" class="ctl" data-hero-next aria-label="Next grade">${ico('i-chev-r')}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sx-sec sx-stats" aria-labelledby="stats-title">
  <div class="container">
    <p class="sx-num" ${reveal()}>07 — Duratec in numbers</p>
    <h2 class="visually-hidden" id="stats-title">Duratec in numbers</h2>
    <div class="sx-stats__grid">
      <div ${reveal()}><b data-count="5">5</b><span>Product families</span></div>
      <div ${reveal(.06)}><b data-count="${ITEM_COUNT}">${ITEM_COUNT}</b><span>Product categories</span></div>
      <div ${reveal(.12)}><b data-count="${GRADES.length}">${GRADES.length}</b><span>Featured grades</span></div>
      <div ${reveal(.18)}><b data-count="6">6</b><span>Distributor markets</span></div>
      <div ${reveal(.24)}><b data-count="2">2</b><span>Sites: Zhuzhou &amp; Osaka</span></div>
    </div>
  </div>
</section>

<section class="sx-cta" aria-labelledby="cta-title">
  <div class="container sx-cta__inner">
    <div class="sx-cta__copy">
      <p class="sx-num" ${reveal()}>08 — Contact</p>
      <h2 class="sx-h2" id="cta-title" ${reveal(.05)}>Tell us what<br>you machine.</h2>
      <p class="sx-p" ${reveal(.1)}>Share the part, the operation and the workpiece material. Our export desk will recommend the right Duratec tooling and reply by email.</p>
      <div class="sx-hero__cta" ${reveal(.15)}>
        <a class="btn btn--red" href="contact.html">Request a quote ${ico('i-arrow')}</a>
        <a class="btn btn--line" href="mailto:${SITE.email}">${ico('i-mail')} ${SITE.email}</a>
      </div>
      <p class="sx-cta__wechat" ${reveal(.2)}>${ico('i-wechat')} WeChat: <strong>${SITE.wechat}</strong> <button type="button" class="copy" data-copy="${SITE.wechat}">${ico('i-copy', 'ico ico--sm')}<span>Copy</span></button></p>
    </div>
    <figure class="sx-media" ${reveal(.1)}>${photo('face-milling', { alt: 'Face milling cutter machining a metal part', sizes: '(min-width: 1024px) 45vw, 100vw' })}</figure>
  </div>
</section>
` });

// ABOUT
page({ file: 'about.html', active: 'about',
  title: 'About Duratec | Developed in Osaka, Made in Zhuzhou',
  desc: 'Duratec Carbide Co., Ltd.: carbide cutting-tool manufacturer with a factory in Zhuzhou, China, an R&amp;D Centre in Osaka, Japan, and distributors in six markets.',
  body: `
${pageHero({ crumbs: [['Home', 'index.html'], ['About']], title: 'About Duratec', lead: 'A carbide cutting-tool manufacturer connecting product development in Japan, manufacturing in China and supply to distributors in six markets.', img: 'factory-line' })}

<section class="section section--white" aria-labelledby="who-title">
  <div class="container">
    <div class="about-split">
      <div class="about-split__body">
        <p class="eyebrow" ${reveal()}>Who we are</p>
        <h2 class="title" id="who-title" ${reveal(.05)}>Developed in <span class="gold">Osaka.</span> Made in <span class="gold">Zhuzhou.</span></h2>
        <p class="lead" ${reveal(.1)}>${SITE.name} is a carbide cutting-tool manufacturer. Our factory is in Zhuzhou, China, and our R&amp;D Centre is in Osaka, Japan.</p>
        <p ${reveal(.15)} style="margin-top:1rem">We make turning, milling, U-drilling, parting &amp; grooving and threading inserts, together with the holders, boring bars, drills and cutters that carry them, and we supply machinists through distributors in six markets.</p>
      </div>
      <div class="about-split__media" ${reveal(.1)}>${prod('inserts-closeup.jpg', 'Duratec carbide inserts', '', true)}</div>
    </div>
    <div class="acards">
      ${ABOUT_CARDS().join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--cream" aria-labelledby="quality-title">
  <div class="container quality__grid">
    <div class="quality__intro">
      <p class="eyebrow" ${reveal()}>Quality &amp; manufacturing</p>
      <h2 class="title" id="quality-title" ${reveal(.05)}>From design <span class="gold">to dock.</span></h2>
      <p class="lead" ${reveal(.1)}>One organisation connects product development in Japan, manufacturing in China and supply to distributors in six markets.</p>
      <a class="btn" href="products.html" ${reveal(.15)}>See the product range ${ico('i-arrow')}</a>
    </div>
    <ol class="steps" data-steps>
      <li class="step" data-reveal><span class="step__no">01</span><div><h3>Research &amp; development</h3><p>Product development and engineering at our R&amp;D Centre in Osaka-Shi, Osaka, Japan.</p></div></li>
      <li class="step" data-reveal><span class="step__no">02</span><div><h3>Manufacturing</h3><p>Carbide cutting tools made at our factory in Tanyan District, Zhuzhou, China.</p></div></li>
      <li class="step" data-reveal><span class="step__no">03</span><div><h3>A complete tooling range</h3><p>Turning, milling, U-drilling, parting &amp; grooving and threading inserts, with the holders, bars, drills and cutters that go with them.</p></div></li>
      <li class="step" data-reveal><span class="step__no">04</span><div><h3>Supplied through distributors</h3><p>${SITE.markets.slice(0, -1).join(', ')} and ${SITE.markets.slice(-1)}, with export enquiries handled directly by our export desk.</p></div></li>
    </ol>
  </div>
</section>

${statsStrip(true)}

<section class="section section--white" aria-label="Distributor markets">
  <div class="container markets-row" ${reveal()}>
    <div><p class="eyebrow">Distributor markets</p><h3 style="margin-top:.6rem">${SITE.markets.join(' · ')}</h3></div>
    <a class="btn btn--outline" href="global.html">See our global presence ${ico('i-arrow')}</a>
  </div>
</section>

${ctaBand('Work with Duratec.', 'Distributors and machine shops: tell us about your market and the tooling you need.', 'milling-coolant')}
` });

// PRODUCTS HUB
const panels = FAMILIES.map((f, i) => `<div class="cat-panel${i ? '' : ' is-active'}" id="solutions-${f.key}" role="tabpanel" aria-labelledby="tab-${f.key}" tabindex="0"${i ? ' hidden' : ''}><header class="cat-panel__head"><span class="cat-panel__no">${f.no}</span><div><h3>${f.title}</h3><p>${f.tag} ${f.text}</p></div><a class="btn btn--outline btn--sm" href="${f.key}.html">${f.name} page ${ico('i-arrow')}</a></header><ul class="cat-grid">${f.items.map(it => catItem(f, it)).join('')}</ul></div>`).join('');
const RANGE = [['range-inserts-1.jpg', 'Duratec carbide inserts'], ['range-tools-1.webp', 'Duratec carbide drills'], ['range-inserts-2.jpg', 'Duratec carbide inserts'], ['range-tools-2.jpg', 'Duratec drills and inserts'], ['range-tools-3.jpg', 'Duratec carbide tools'], ['range-inserts-3.jpg', 'Duratec carbide inserts'], ['range-tools-7.webp', 'Duratec carbide tools'], ['range-tools-4.jpg', 'Duratec carbide tools'], ['range-tools-5.jpg', 'Duratec carbide tools'], ['range-tools-6.webp', 'Duratec carbide tools']];
page({ file: 'products.html', active: 'products',
  title: 'Products &amp; Catalog | Duratec Carbide Cutting Tools',
  desc: 'Turning, milling, U-drilling, threading and parting &amp; grooving: Duratec carbide inserts, holders, boring bars, U-drills and cutters.',
  body: `
<section class="page-hero">
  ${prod('inserts-closeup.jpg', '', 'page-hero__bg', false)}
  <div class="container">
    <ol class="crumbs" aria-label="Breadcrumb"><li><a href="index.html">Home</a></li><li aria-current="page">Products</li></ol>
    <h1>Products &amp; catalog</h1>
    <p class="lead">Five product families and ${ITEM_COUNT} product categories of carbide cutting tools, from indexable inserts to the holders, bars, drills and cutters that carry them.</p>
    <div class="page-hero__actions"><a class="btn btn--gold" href="#catalog">Browse the catalog ${ico('i-arrow')}</a><a class="btn btn--outline-light" href="contact.html">Request a Quote</a></div>
  </div>
</section>

${storySection()}

<section class="section section--white" aria-labelledby="fam-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Product families</p><h2 class="title" id="fam-title" ${reveal(.05)}>Choose an <span class="gold">operation.</span></h2></div></div>
    <div class="pgrid pgrid--5">${FAMILIES.map(pcard).join('')}</div>
  </div>
</section>

<section class="section grades-band" id="grades" aria-labelledby="grades-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Featured grades</p><h2 class="title" id="grades-title" ${reveal(.05)}>A grade for every <span class="gold">workpiece.</span></h2><p class="lead" ${reveal(.1)}>Threading and holemaking grades from the Duratec catalogue, matched to the ISO material groups they are made for.</p></div></div>
    <div class="ggrid">${GRADES.map(gradeCard).join('')}</div>
  </div>
</section>

<section class="section catalog" id="catalog" aria-labelledby="catalog-title">
  <div class="container">
    <div class="catalog__head"><p class="eyebrow" ${reveal()}>Product catalog</p><h2 class="title" id="catalog-title" ${reveal(.05)}>Browse by <span class="gold">operation.</span></h2></div>
    <div class="catalog__layout" data-catalog>
      <div class="catalog__tabs" role="tablist" aria-label="Machining operations" aria-orientation="vertical">${FAMILIES.map((f, i) => `<button type="button" role="tab" class="ctab${i ? '' : ' is-active'}" id="tab-${f.key}" data-tab="${f.key}" aria-selected="${i ? 'false' : 'true'}" aria-controls="solutions-${f.key}" tabindex="${i ? -1 : 0}"><span class="ctab__no">${f.no}</span><span class="ctab__name">${f.name}</span><span class="ctab__count">${f.items.length} products</span></button>`).join('')}</div>
      <div class="catalog__panels">${panels}</div>
    </div>
    <p class="catalog__note" ${reveal()}>${ico('i-mail')} Need dimensions, grades or availability? Ask our export desk at <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
  </div>
</section>

<section class="section showroom" id="showroom" aria-labelledby="showroom-title">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow" ${reveal()}>Virtual showroom</p><h2 class="title" id="showroom-title" ${reveal(.05)}>Engineered for <span class="gold">reality.</span></h2></div>
      <p class="lead" style="max-width:26rem" ${reveal(.1)}>Choose a display case to open it, and move your cursor across the product to tilt it.</p>
    </div>
    <div class="cases" data-cases>
      ${FAMILIES.map((f, i) => `<article class="case${i ? '' : ' is-active'}" data-case="${f.key}"><button type="button" class="case__btn" aria-expanded="${i ? 'false' : 'true'}" aria-controls="case-${f.key}-body"><span class="case__no">${f.no}</span><span class="case__name">${f.name}</span></button><div class="case__stage" data-tilt><div class="case__model" data-slot="showroom-${f.key}">${prod(f.img, f.product + ' by Duratec', 'case__art')}</div><div class="case__shadow"></div></div><div class="case__info" id="case-${f.key}-body"><p>${f.items.map(it => it.name).join(' · ')}</p><a class="link-arrow" href="${f.key}.html">View range ${ico('i-arrow', 'ico ico--sm')}</a></div></article>`).join('')}
    </div>
  </div>
</section>

<section class="section materials" id="materials" aria-labelledby="materials-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow eyebrow--light" ${reveal()}>Material compatibility</p><h2 class="title title--light" id="materials-title" ${reveal(.05)}>Tooling for every <span class="gold">workpiece group.</span></h2><p class="lead lead--light" ${reveal(.1)}>Select a material group from the ISO 513 chart to see what it covers and which Duratec product families to ask about.</p></div></div>
    <div class="mat" data-materials>
      <div class="mat__dial" role="tablist" aria-label="ISO material groups" aria-orientation="horizontal">
        <svg class="mat__svg" viewBox="0 0 400 400" aria-hidden="true" data-mat-svg></svg>
        <div class="mat__centre" aria-hidden="true"><span>ISO 513</span><strong>Material<br>groups</strong></div>
      </div>
      <div class="mat__panel" data-mat-panel aria-live="polite">
        <div class="mat__badge" data-mat-badge>P</div>
        <p class="mat__kicker" data-mat-kicker>Group P</p>
        <h3 class="mat__name" data-mat-name>Steel</h3>
        <p class="mat__desc" data-mat-desc></p>
        <p class="mat__sub">Duratec product families to ask about</p>
        <ul class="chips">${FAMILIES.map(f => `<li>${f.product.replace('&', '&amp;')}</li>`).join('')}</ul>
        <a class="btn btn--gold" href="contact.html" data-mat-cta>Ask for grade advice ${ico('i-arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--cream" aria-labelledby="range-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Gallery</p><h2 class="title" id="range-title" ${reveal(.05)}>From the Duratec <span class="gold">range.</span></h2></div><a class="btn btn--outline" href="contact.html">Ask about availability ${ico('i-arrow')}</a></div>
    <div class="gallery">${RANGE.map(([f, alt]) => `<figure ${reveal()}>${prod(f, alt)}</figure>`).join('')}</div>
  </div>
</section>

${ctaBand('Not sure which insert you need?', 'Tell us the operation and the workpiece material, and we will point you to the right product family and grade.', 'milling-coolant')}
` });

// FAMILY PAGES
FAMILIES.forEach(f => {
  const others = FAMILIES.filter(o => o !== f);
  page({ file: `${f.key}.html`, active: f.key,
    title: `${f.title} | Duratec ${f.product.replace('&', '&amp;')}`,
    desc: `${f.tag} ${f.text} Duratec Carbide Co., Ltd.`,
    body: `
${pageHero({ crumbs: [['Home', 'index.html'], ['Products', 'products.html'], [f.name]], title: f.title, lead: `${f.tag} ${f.text}`, img: f.banner, pos: f.key === 'grooving' ? '30% 50%' : '', actions: `<a class="btn btn--gold" href="${enquire(f)}">Request a quote ${ico('i-arrow')}</a><a class="btn btn--outline-light" href="#range">See the range</a>` })}

<section class="section section--white" aria-labelledby="fam-title">
  <div class="container family-intro">
    <div class="family-intro__media" ${reveal()}>${prod(f.img, f.product + ' by Duratec', '', false)}</div>
    <div>
      <p class="eyebrow" ${reveal()}>${f.no} · ${f.title}</p>
      <h2 class="title" id="fam-title" ${reveal(.05)}>${f.product.replace('&', '&amp;')}</h2>
      <p class="lead" ${reveal(.1)}>${f.text} Made at our factory in Zhuzhou, China, with product development at our R&amp;D Centre in Osaka, Japan.</p>
      <ul class="chips" ${reveal(.15)}>${f.items.map(it => `<li>${it.name}</li>`).join('')}</ul>
      <div class="family-intro__actions" ${reveal(.2)}><a class="btn" href="${enquire(f)}">Enquire about ${f.name.toLowerCase()} ${ico('i-arrow')}</a><a class="btn btn--outline" href="products.html#solutions-${f.key}">Open in catalog</a></div>
    </div>
  </div>
</section>

${f.key === 'turning' ? turnSpot('turning-grades') : ''}

<section class="section catalog" id="range" aria-labelledby="range-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>The range</p><h2 class="title" id="range-title" ${reveal(.05)}>${f.name} <span class="gold">products.</span></h2></div></div>
    <ul class="cat-grid">${f.items.map(it => catItem(f, it)).join('')}</ul>
    <div class="iso-row" ${reveal()}>
      <div class="iso-chips" aria-hidden="true">${ISO.map(([k, c]) => `<span style="--c:${c}">${k}</span>`).join('')}</div>
      <p><strong>Which grade for your material?</strong> Steel, stainless, cast iron, non-ferrous, super alloys or hardened steel: see the ISO 513 groups and ask for grade advice.</p>
      <a class="btn btn--outline btn--sm" href="products.html#materials">ISO material groups ${ico('i-arrow')}</a>
    </div>
  </div>
</section>

${f.key === 'threading' || f.key === 'drilling' ? `<section class="section section--white grades-detail" id="grades" aria-labelledby="gd-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Grades &amp; inserts</p><h2 class="title" id="gd-title" ${reveal(.05)}>${f.name} <span class="gold">grades.</span></h2><p class="lead" ${reveal(.1)}>${f.key === 'threading' ? 'Threading inserts by grade, with every designation and thread profile.' : 'U-drill, fast-drill and deep-hole drill inserts by grade, with every designation.'}</p></div></div>
    <div class="ggrid ggrid--compact">${GRADES.filter(g => (f.key === 'threading' ? THREAD_TABLES : DRILL_TABLES).some(t => t.key === g.key)).map(g => gradeCard(Object.assign({}, g, { href: '#grade-' + g.key }))).join('')}</div>
    <div class="gtables">${(f.key === 'threading' ? THREAD_TABLES.map(threadTable) : DRILL_TABLES.map(drillTable)).join('')}</div>
  </div>
</section>
` : ''}
<section class="section section--white" aria-labelledby="more-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>More from Duratec</p><h2 class="title" id="more-title" ${reveal(.05)}>Other product <span class="gold">families.</span></h2></div><a class="btn btn--gold" href="products.html">All products ${ico('i-chev-r')}</a></div>
    <div class="pgrid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${others.map(pcard).join('')}</div>
  </div>
</section>

${ctaBand(`Need ${f.name.toLowerCase()} tooling?`, `Send us the part, the operation and the workpiece material and our export desk will recommend the right ${f.name.toLowerCase()} products.`, f.key === 'milling' ? 'milling-coolant' : 'face-milling')}
` });
});

// INDUSTRIES
page({ file: 'industries.html', active: 'industries',
  title: 'Industries We Serve | Duratec Carbide Cutting Tools',
  desc: 'Carbide cutting tools for automotive, aerospace, oil &amp; gas, power generation, wind energy, construction machinery, mould &amp; die and general engineering.',
  body: `
${pageHero({ crumbs: [['Home', 'index.html'], ['Industries']], title: 'Industries we serve', lead: 'Carbide tooling for the sectors where precision, tool life and reliable chip control matter most.', img: 'lathe-turret' })}
<section class="section section--cream" aria-label="Industries">
  <div class="container">${indList()}</div>
</section>
<section class="section section--white" aria-labelledby="ops-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>By operation</p><h2 class="title" id="ops-title" ${reveal(.05)}>Tooling for every <span class="gold">operation.</span></h2></div><a class="btn btn--gold" href="products.html">All products ${ico('i-chev-r')}</a></div>
    <div class="pgrid pgrid--5">${FAMILIES.map(pcard).join('')}</div>
  </div>
</section>
${ctaBand('Tell us what you machine.', 'Share your industry, the part and the material. We will recommend the right Duratec product family.', 'milling-coolant')}
` });

// GLOBAL
page({ file: 'global.html', active: 'global',
  title: 'Global Presence | Duratec Carbide Co., Ltd.',
  desc: 'Factory in Zhuzhou, China. R&amp;D Centre in Osaka, Japan. Distributors in Russia, Turkey, UAE, Germany, India and Vietnam.',
  body: `
${pageHero({ crumbs: [['Home', 'index.html'], ['Global Presence']], title: 'Global presence', lead: 'Made in China. Developed in Japan. Distributed worldwide.', img: 'factory-line', pos: '50% 60%' })}
<section class="section global" id="global" aria-labelledby="global-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Our network</p><h2 class="title" id="global-title" ${reveal(.05)}>Two sites. <span class="gold">Six markets.</span></h2><p class="lead" ${reveal(.1)}>Hover a site or a market to trace it on the map.</p></div></div>
    <div class="global__layout">
      <div class="map" data-map>
        <div class="map__frame">
          <img class="map__img" src="assets/images/world-dots.svg" alt="" width="1000" height="520" loading="lazy" decoding="async">
          ${part('map.svg.html')}
        </div>
        <ul class="map__legend" aria-label="Legend"><li><i class="lg lg--hq"></i> Factory &amp; R&amp;D</li><li><i class="lg lg--mk"></i> Distributor market</li></ul>
      </div>
      <div class="global__side">
        <ul class="sites">
          <li data-pin="zhuzhou">${ico('i-factory')}<div><strong>Factory</strong><span>Zhuzhou, China</span></div></li>
          <li data-pin="osaka">${ico('i-lab')}<div><strong>R&amp;D Centre</strong><span>Osaka-Shi, Osaka, Japan</span></div></li>
        </ul>
        <h3 class="global__sub">Distributor markets</h3>
        <ul class="markets" data-markets>${SITE.markets.map(m => `<li><button type="button" data-pin="${m.toLowerCase()}">${m}</button></li>`).join('')}</ul>
        <a class="btn btn--outline" href="contact.html">Become a distributor ${ico('i-arrow')}</a>
      </div>
    </div>
  </div>
</section>
${statsStrip(true)}
${ctaBand('Distribute Duratec in your market.', 'We are looking for partners who know their local machining industry. Tell us about your company and your market.', 'turning-lathe')}
` });

// CONTACT
const productOptions = FAMILIES.map(f => `<optgroup label="${f.name}"><option>${f.name}</option>${f.items.map(it => `<option>${f.name} — ${it.name}</option>`).join('')}</optgroup>`).join('');
page({ file: 'contact.html', active: 'contact',
  title: 'Contact &amp; Request a Quote | Duratec Carbide Co., Ltd.',
  desc: 'Request a quote from Duratec Carbide Co., Ltd. Email export@durateccarbide.com or WeChat MURTAZA5111.',
  body: `
${pageHero({ crumbs: [['Home', 'index.html'], ['Contact']], title: 'Request a quote', lead: 'Tell us what you machine, which tools you need and where you are. Our export desk will reply by email.', img: 'face-milling' })}
<section class="section section--cream" id="contact" aria-labelledby="contact-title">
  <div class="container contact__inner">
    <div class="contact__copy">
      <p class="eyebrow" ${reveal()}>Contact</p>
      <h2 class="title" id="contact-title" ${reveal(.05)}>Talk to our <span class="gold">export desk.</span></h2>
      <ul class="contact__list" ${reveal(.1)}>
        <li>${ico('i-mail')}<div><span>Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></div></li>
        <li>${ico('i-wechat')}<div><span>WeChat</span><b>${SITE.wechat}</b></div><button type="button" class="copy" data-copy="${SITE.wechat}" aria-label="Copy WeChat ID">${ico('i-copy', 'ico ico--sm')}<span>Copy</span></button></li>
        <li>${ico('i-factory')}<div><span>Factory</span><address>${SITE.factory}</address></div></li>
        <li>${ico('i-lab')}<div><span>R&amp;D Centre</span><address>${SITE.rnd}</address></div></li>
      </ul>
    </div>
    <form class="quote" data-quote novalidate ${reveal(.1)} aria-label="Request a quote">
      <h3 class="quote__title">Your enquiry</h3>
      <div class="quote__row">
        <label class="field"><span>Your name <em>*</em></span><input type="text" name="name" autocomplete="name" required></label>
        <label class="field"><span>Company</span><input type="text" name="company" autocomplete="organization"></label>
      </div>
      <div class="quote__row">
        <label class="field"><span>Email <em>*</em></span><input type="email" name="email" autocomplete="email" required></label>
        <label class="field"><span>Country</span><input type="text" name="country" autocomplete="country-name"></label>
      </div>
      <label class="field"><span>Product of interest</span>
        <select name="product"><option value="">Select a product family or item</option>${productOptions}</select>
      </label>
      <label class="field"><span>Workpiece material <small>(optional)</small></span>
        <select name="material"><option value="">Not sure / multiple</option><option>P – Steel</option><option>M – Stainless Steel</option><option>K – Cast Iron</option><option>N – Non-Ferrous</option><option>S – Super Alloys</option><option>H – Hardened Steel</option></select>
      </label>
      <label class="field"><span>Message</span><textarea name="message" rows="4" placeholder="Part, operation, quantity, delivery country…"></textarea></label>
      <p class="quote__status" role="status" aria-live="polite" data-quote-status></p>
      <button class="btn btn--gold btn--block" type="submit">Send enquiry by email ${ico('i-arrow')}</button>
      <p class="quote__hint">This opens your email app with the enquiry addressed to ${SITE.email}.</p>
    </form>
  </div>
</section>
<section class="section section--white" aria-labelledby="loc-title">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow" ${reveal()}>Our locations</p><h2 class="title" id="loc-title" ${reveal(.05)}>Zhuzhou &amp; <span class="gold">Osaka.</span></h2></div><a class="btn btn--outline" href="global.html">Global presence ${ico('i-arrow')}</a></div>
    <div class="locs">
      <div class="loc-card" ${reveal()}>${ico('i-factory')}<div><h3>Factory · Zhuzhou</h3><p>${SITE.factory}</p></div></div>
      <div class="loc-card" ${reveal(.08)}>${ico('i-lab')}<div><h3>R&amp;D Centre · Osaka</h3><p>${SITE.rnd}</p></div></div>
    </div>
  </div>
</section>
` });

console.log('done');
