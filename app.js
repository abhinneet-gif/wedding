/* =====================================================================
   THE DIVINE LOTUS GARDEN — experience engine
   ---------------------------------------------------------------------
   Content comes from config.js (window.INVITATION_CONFIG).
   This file holds the visual choreography:

     GEOMETRY  — where each lotus, diya and strand path sits in its
                 artwork (image pixel coordinates, 941 × 1672).
     ENGINE    — a tiny tween runner + "Run" objects that can be
                 finished instantly, so rapid taps never break a scene.
     SCENES    — DOM/SVG built from config + geometry.
     REVEAL    — strand → petals → light → panel, one causal chain.
     TRANSITION— strand exits, the next garden opens through a
                 water-ripple mask (never a blank frame).
   ===================================================================== */
(() => {
  'use strict';

  const CFG = window.INVITATION_CONFIG;
  const W = 941, H = 1672;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const STORE_KEY = 'divine-lotus-garden:v1';

  /* ===================================================================
     GEOMETRY — per-scene artwork map (image pixel coordinates)
     strand: array of path segments; segment ends can trigger flares.
     =================================================================== */
  const GEOM = {
    welcome: {
      img: 'assets/lotus-01-welcome.webp',
      alt: 'A moonlit lotus garden: a closed, softly glowing pink lotus bud rises from a still reflecting pond, framed by carved ivory arches and blossoming branches.',
      tone: '#FFC2CE', ink: '#8E3D50',
      glow: { x: 470, y: 1150, r: 44 },
      strand: [
        'M -30 1592 C 150 1572 250 1482 380 1462 C 520 1440 650 1420 628 1342 C 608 1272 530 1286 470 1286',
        'A 120 136 0 0 1 470 1014 A 120 136 0 0 1 470 1286',
      ],
      strandDur: 620,
      lotus: { x: 470, y: 1274, len: 232, spread: 60, fill: .62 },
      burst: 260, burstRest: .45,
      ripple: { x: 470, y: 1290, r: 330 },
      flares: [],
      particles: { mode: 'rise', count: 11, colors: [['#FFE3E8', '#F2B6BF'], ['#FFF3F4', '#F6C5CE'], ['#FFD6DE', '#E99AAA']] },
      exit: 'M 470 1286 C 610 1330 720 1410 862 1392',
      exitTo: [840, 1392], tint: 'rgba(255, 196, 110, .55)',
      lamps: [[86, 930, 8], [846, 930, 8], [302, 942, 4.5], [640, 942, 4.5]],
      water: { x: [150, 800], y: [1040, 1440], n: 7 },
      mist: [57], stars: 0,
    },
    bhaat: {
      img: 'assets/lotus-02-bhaat.webp',
      alt: 'A sunlit garden courtyard in saffron light: amber lotuses on the water, marigold garlands, carved ivory arches and gleaming brass urli vessels.',
      tone: '#FFC56C', ink: '#8A5212',
      glow: { x: 505, y: 1470, r: 52 },
      strand: [
        'M -30 1318 C 20 1302 70 1270 130 1262',
        'A 138 72 0 0 0 130 1118 A 138 72 0 0 0 130 1262',
        'C 260 1268 380 1350 460 1412 C 494 1440 504 1462 505 1482',
      ],
      strandDur: 660,
      lotus: { x: 505, y: 1546, len: 236, spread: 82, fill: .42 },
      burst: 300, burstRest: .42,
      ripple: { x: 505, y: 1550, r: 380 },
      flares: [{ x: 140, y: 1176, r: 80, seg: 1 }, { x: 60, y: 1250, r: 36, seg: 1 }],
      particles: { mode: 'burst', count: 13, colors: [['#FFC14D', '#F08A1C'], ['#FFD77A', '#E9A23B'], ['#FFB347', '#E8751A']] },
      exit: 'M 505 1482 C 580 1470 660 1452 780 1452',
      exitTo: [505, 1478], tint: 'rgba(255, 196, 210, .5)',
      lamps: [[60, 1252, 7], [848, 1150, 7], [738, 1162, 4.5]],
      water: { x: [320, 880], y: [1200, 1380], n: 7 },
      mist: [], stars: 0,
    },
    'teeka-godh': {
      img: 'assets/lotus-03-teeka-godh.webp',
      alt: 'A serene marble lotus courtyard in soft morning mist: rose-pink and ivory lotuses, a lit brass diya on a carved pedestal, and pavilions reflected in the pond.',
      tone: '#FFC0CE', ink: '#8F3E55',
      glow: { x: 601, y: 1396, r: 44 },
      strand: [
        'M -30 1062 C 40 1080 118 1112 157 1186',
        'A 92 80 0 1 0 341 1186 A 92 80 0 1 0 157 1186',
        'C 200 1290 400 1300 520 1346 C 560 1362 590 1380 600 1394',
      ],
      strandDur: 660,
      lotus: { x: 601, y: 1462, len: 200, spread: 80, fill: .45 },
      burst: 250, burstRest: .42,
      ripple: { x: 601, y: 1470, r: 300 },
      flares: [{ x: 249, y: 1150, r: 64, seg: 1 }],
      particles: { mode: 'drift', count: 12, colors: [['#F7A9B8', '#D9667F'], ['#FFD0D9', '#E88A9E'], ['#F48FA6', '#C74B66']] },
      exit: 'M 600 1394 C 680 1330 770 1350 748 1290 C 732 1246 684 1262 694 1292',
      exitTo: [600, 1394], tint: 'rgba(213, 74, 140, .42)',
      lamps: [[249, 1150, 7]],
      water: { x: [360, 880], y: [1070, 1240], n: 6 },
      mist: [53, 61], stars: 0,
    },
    mehendi: {
      img: 'assets/lotus-04-mehendi.webp',
      alt: 'A vibrant evening garden: bright magenta lotuses among emerald leaves, jasmine-covered arches, glowing lanterns and floating diyas on the pond.',
      tone: '#FF78B8', ink: '#982A63',
      glow: { x: 440, y: 1436, r: 50 },
      strand: [
        'M 972 1240 C 880 1236 800 1268 742 1318 C 690 1362 640 1330 662 1300 C 684 1272 724 1300 700 1336 C 672 1378 600 1392 560 1384 C 520 1376 500 1350 476 1366 C 452 1382 466 1408 444 1428',
      ],
      strandDur: 700,
      henna: true,
      lotus: { x: 440, y: 1518, len: 216, spread: 82, fill: .4 },
      burst: 270, burstRest: .42,
      ripple: { x: 440, y: 1524, r: 330 },
      flares: [{ x: 705, y: 1346, r: 46, auto: true }, { x: 862, y: 1301, r: 40, auto: true }],
      particles: { mode: 'float', count: 14, colors: [['#FF9AD0', '#D54A8C'], ['#FFD6EC', '#F06AAE'], ['#FFE9A8', '#F2B84B']] },
      exit: 'M 444 1428 C 500 1340 540 1262 556 1214 C 568 1172 520 1132 470 1080',
      exitTo: [470, 1060], tint: 'rgba(255, 206, 140, .5)',
      lamps: [[352, 1219, 6], [558, 1211, 6], [705, 1346, 7], [862, 1301, 6], [668, 196, 7], [792, 300, 6]],
      water: { x: [300, 900], y: [1150, 1380], n: 6 },
      mist: [], stars: 0,
    },
    wedding: {
      img: 'assets/lotus-05-wedding.webp',
      alt: 'A starlit wedding garden: a luminous crimson lotus on the pond, floating brass diyas, carved ivory pillars wrapped in jasmine and red roses, and a decorated mandap beyond the water.',
      tone: '#FF8296', ink: '#8C2236',
      glow: { x: 480, y: 1425, r: 58 },
      strand: [
        'M -30 1632 C 80 1642 170 1630 207 1612 C 250 1580 140 1500 104 1428 C 80 1380 120 1300 166 1268 C 220 1232 300 1220 360 1222 C 460 1226 560 1200 638 1214 C 700 1226 760 1260 770 1300 C 780 1350 640 1370 560 1385 C 520 1392 494 1404 482 1420',
      ],
      strandDur: 780,
      lotus: { x: 480, y: 1504, len: 256, spread: 82, fill: .4 },
      burst: 430, burstRest: .55,
      ripple: { x: 480, y: 1510, r: 400 },
      flares: [
        { x: 207, y: 1612, r: 46, auto: true }, { x: 102, y: 1421, r: 42, auto: true },
        { x: 166, y: 1263, r: 38, auto: true }, { x: 312, y: 1214, r: 30, auto: true },
        { x: 639, y: 1211, r: 38, auto: true }, { x: 770, y: 1301, r: 42, auto: true },
      ],
      particles: { mode: 'fall', count: 14, colors: [['#E2455F', '#9E1F36'], ['#FFF4E6', '#F1D9C4'], ['#F36B80', '#B8273F']] },
      exit: 'M 482 1420 C 470 1200 520 1000 480 800 C 450 620 500 420 470 220',
      exitTo: [470, 260], tint: 'rgba(255, 190, 150, .6)',
      lamps: [[207, 1612, 7], [102, 1421, 6], [166, 1263, 5], [639, 1211, 5], [770, 1301, 6], [312, 1166, 4], [858, 1172, 4]],
      water: { x: [150, 820], y: [1150, 1300], n: 6 },
      mist: [], stars: 18,
    },
    blessings: {
      img: 'assets/lotus-06-blessings.webp',
      alt: 'A peaceful lotus lake at sunrise beneath a lavender and peach sky: a fully bloomed pearl-pink lotus glows in the foreground among hundreds of blossoms, framed by jasmine-covered arches.',
      tone: '#FFDDE4', ink: '#86475A',
      glow: { x: 466, y: 1432, r: 50 },
      strand: [
        'M 604 1000 C 560 1090 470 1160 520 1240 C 560 1294 520 1344 490 1372 C 470 1392 466 1410 466 1428',
      ],
      strandDur: 600,
      circle: { cx: 466, cy: 1450, rx: 262, ry: 94 },
      lotus: { x: 466, y: 1500, len: 240, spread: 82, fill: .45 },
      burst: 340, burstRest: .5,
      ripple: { x: 466, y: 1506, r: 360 },
      flares: [{ x: 604, y: 995, r: 70, seg: 0, at: .02 }],
      particles: { mode: 'radial', count: 16, colors: [] },
      exit: 'M 466 1428 C 380 1380 300 1340 236 1272 C 186 1218 206 1160 262 1150',
      exitTo: [470, 1150], tint: 'rgba(255, 196, 210, .5)',
      lamps: [[604, 995, 12]],
      water: { x: [150, 860], y: [1120, 1360], n: 7 },
      mist: [62], stars: 0,
    },
  };

  /* ===================================================================
     Small helpers
     =================================================================== */
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = {
    inOutSine: p => -(Math.cos(Math.PI * p) - 1) / 2,
    outCubic: p => 1 - Math.pow(1 - p, 3),
    inOutCubic: p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    outBack: p => 1 + 1.5 * Math.pow(p - 1, 3) + .5 * Math.pow(p - 1, 2),
    linear: p => p,
  };
  let seed = 7;
  const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

  function svg(tag, attrs = {}, parent) {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    for (const c of kids) if (c != null) n.append(c);
    return n;
  }
  /* A filled value, or a visibly marked placeholder */
  function val(text, placeholder, cls = '') {
    if (text && String(text).trim()) return h('span', { class: cls, text: String(text).trim() });
    return h('span', { class: 'ph ' + cls, text: placeholder, title: 'To be filled in config.js' });
  }
  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    const o = { timeZone: 'UTC' };
    const wd = d.toLocaleDateString('en-GB', { ...o, weekday: 'long' });
    const day = d.toLocaleDateString('en-GB', { ...o, day: 'numeric' });
    const mon = d.toLocaleDateString('en-GB', { ...o, month: 'long' });
    return `${wd}, ${day} ${mon} ${d.getUTCFullYear()}`;
  }
  const P = CFG.placeholders;
  const groomName = () => CFG.family.groomFullName.trim();
  const brideName = () => CFG.family.brideFullName.trim();

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reduceMQ.matches;
  reduceMQ.addEventListener?.('change', e => { reduced = e.matches; });

  /* ===================================================================
     ENGINE — tweens on one rAF loop, grouped in finishable Runs
     =================================================================== */
  const live = new Set();
  let rafId = 0;
  function loop(now) {
    rafId = 0;
    for (const t of Array.from(live)) {
      if (t.start == null) t.start = now + t.delay;
      const e = now - t.start;
      if (e < 0) continue;
      const p = Math.min(1, e / t.dur);
      t.update(t.ease(p));
      if (p >= 1) { live.delete(t); t.resolve(); }
    }
    if (live.size) rafId = requestAnimationFrame(loop);
  }
  function tween({ delay = 0, dur = 500, easing = ease.inOutSine, update }) {
    const t = { delay, dur, ease: easing, update, start: null };
    t.promise = new Promise(r => { t.resolve = r; });
    live.add(t);
    if (!rafId) rafId = requestAnimationFrame(loop);
    return t;
  }
  function finishTween(t) {
    if (!live.has(t)) return;
    live.delete(t); t.update(1); t.resolve();
  }

  class Run {
    constructor(kind) { this.kind = kind; this.tweens = []; this.anims = []; this.decor = []; this.done = false; }
    tween(o) { const t = tween(o); this.tweens.push(t); return t.promise; }
    animate(el, frames, opts, decor = false) {
      const a = el.animate(frames, { fill: 'both', ...opts });
      (decor ? this.decor : this.anims).push(a);
      if (this.done) { try { decor ? a.cancel() : a.finish(); } catch (_) { /* noop */ } }
      return a.finished.catch(() => {});
    }
    wait(ms) { return this.tween({ dur: ms, update() {} }); }
    finish() {
      this.done = true;
      this.tweens.forEach(finishTween);
      this.anims.forEach(a => { try { a.finish(); } catch (_) { /* noop */ } });
      this.decor.forEach(a => a.cancel());
    }
    release() { this.anims.forEach(a => a.cancel()); }
  }

  /* ===================================================================
     STATE
     =================================================================== */
  const frame = $('#frame');
  const host = $('#scene-host');
  const fxLayer = $('#fx-layer');
  const state = {
    current: 0,
    scale: 1, sx: 0, sy: 0,
    run: null, runPromise: null,
    navToken: 0,
  };
  const scenes = [];

  function saveState() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ revealed: scenes.map(s => s.revealed) }));
    } catch (_) { /* storage unavailable — fine */ }
  }
  function loadState() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch (_) { return null; }
  }

  /* ===================================================================
     LAYOUT — the artwork "covers" the frame; overlays share its box
     =================================================================== */
  function layout() {
    const r = frame.getBoundingClientRect();
    const s = Math.max(r.width / W, r.height / H);
    const sw = W * s, sh = H * s;
    const sx = (r.width - sw) / 2;
    const sy = (r.height - sh) * .72; // if cropping vertically, keep the pond
    Object.assign(state, { scale: s, sx, sy, fw: r.width, fh: r.height });
    frame.style.setProperty('--sx', sx + 'px');
    frame.style.setProperty('--sy', sy + 'px');
    frame.style.setProperty('--sw', sw + 'px');
    frame.style.setProperty('--sh', sh + 'px');
  }
  const toFrame = ([x, y]) => [state.sx + x * state.scale, state.sy + y * state.scale];

  /* ===================================================================
     SCENE CONSTRUCTION
     =================================================================== */
  const ICON_LOTUS = '<svg class="cta__icon" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path class="p l" d="M12 20C8 19 4.5 15.5 4 10.5c4 .6 7 4.5 8 9.5z"/><path class="p r" d="M12 20c4-1 7.5-4.5 8-9.5-4 .6-7 4.5-8 9.5z"/><path class="p" d="M12 20c-2.4-3-2.4-9.5 0-15 2.4 5.5 2.4 12 0 15z"/></g><path d="M7 21.2h10" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".6"/></svg>';
  const ICON_NEXT = '<svg class="cta__arrow i-next" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ORN = '<svg class="panel__orn" viewBox="0 0 92 22" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><path d="M2 15h24M66 15h24"/><path d="M46 20c-3-4-3-10 0-16 3 6 3 12 0 16z"/><path d="M46 20c-5-1-9-5-10-10 5 1 9 5 10 10zM46 20c5-1 9-5 10-10-5 1-9 5-10 10z"/><path d="M46 20c-7 .5-13-2-16-6 6-1 12 1 16 6zM46 20c7 .5 13-2 16-6-6-1-12 1-16 6z" opacity=".6"/></g><circle cx="30" cy="15" r="1.3" fill="currentColor"/><circle cx="62" cy="15" r="1.3" fill="currentColor"/></svg>';
  const HEAD_ORN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.6 4.9L14.5 8l-4.9 1.6L8 14.5 6.4 9.6 1.5 8l4.9-1.6z" fill="currentColor" opacity=".9"/></svg>';
  const ICON_CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="12" r="2.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="6" r="2.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="18" r="2.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.6 10.9l6.8-3.7M8.6 13.1l6.8 3.7" stroke="currentColor" stroke-width="1.5"/></svg>';

  function buildPanel(copy, index) {
    const g = GEOM[copy.id];
    const panel = h('div', {
      class: 'panel', role: 'group',
      'aria-label': index === 0 ? 'Invitation' : index === 5 ? 'Closing invitation and RSVP' : `${copy.title} details`,
    });
    panel.style.setProperty('--accent-ink', g.ink);
    panel.insertAdjacentHTML('beforeend', ORN);
    const p = copy.panel;
    const headingId = `panel-h-${copy.id}`;

    if (copy.id === 'welcome') {
      panel.append(
        h('h3', { class: 'panel__heading', lang: 'hi', id: headingId, text: p.heading }),
        h('span', { class: 'panel__rule' }),
        h('p', { class: 'panel__text', text: p.intro }),
        h('p', { class: 'panel__names' },
          val(groomName(), P.groom, 'panel__name'),
          h('span', { class: 'panel__with', text: 'with' }),
          val(brideName(), P.bride, 'panel__name')),
        h('span', { class: 'panel__rule' }),
        h('p', { class: 'panel__date', text: p.dateText }),
        h('p', { class: 'panel__message', text: p.message }),
      );
    } else if (copy.id === 'blessings') {
      const fam = CFG.family;
      const familyBlock = h('p', { class: 'panel__family' });
      if (fam.groomParents.trim()) {
        familyBlock.append(fam.groomParents.trim());
        if (fam.familyName.trim()) familyBlock.append(h('br'), h('span', { class: 'panel__with', text: fam.familyName.trim() }));
      } else if (fam.familyName.trim()) {
        familyBlock.append(fam.familyName.trim());
      } else {
        familyBlock.append(val('', P.parents));
      }
      const rsvpLine = h('p', { class: 'panel__rsvp-line' });
      const r = CFG.rsvp;
      if (r.name.trim() || r.phone.trim()) {
        if (r.name.trim()) rsvpLine.append(r.name.trim());
        if (r.name.trim() && r.phone.trim()) rsvpLine.append(' · ');
        if (r.phone.trim()) {
          rsvpLine.append(h('a', { href: 'tel:' + r.phone.replace(/[^\d+]/g, ''), text: r.phone.trim() }));
        }
      } else {
        rsvpLine.append(val('', P.contact));
      }
      const saveBtn = h('button', { class: 'btn btn--jade', type: 'button', 'data-action': 'save-dates', html: ICON_CAL + '<span>Save the dates</span>' });
      const shareBtn = h('button', { class: 'btn btn--gold', type: 'button', 'data-action': 'share', html: ICON_SHARE + '<span>Share invitation</span>' });
      panel.append(
        h('h3', { class: 'panel__heading', lang: 'hi', id: headingId, text: p.heading }),
        h('span', { class: 'panel__rule' }),
        h('p', { class: 'panel__text', text: p.intro }),
        h('p', { class: 'panel__sign', text: p.signoff }),
        familyBlock,
        h('div', { class: 'panel__rsvp' },
          h('p', { class: 'panel__rsvp-label', text: 'RSVP' }),
          rsvpLine,
          r.note && r.note.trim() ? h('p', { class: 'panel__message', text: r.note.trim() }) : null),
        h('div', { class: 'panel__actions' }, saveBtn, shareBtn),
      );
    } else {
      const c = CFG.ceremonies[copy.ceremony];
      const venueDd = h('dd', {}, val(c.venue, P.tbd));
      if (c.mapsUrl && c.mapsUrl.trim()) {
        venueDd.append(h('a', { class: 'panel__map', href: c.mapsUrl.trim(), target: '_blank', rel: 'noopener', text: 'View on map' }));
      }
      panel.append(
        h('p', { class: 'panel__label', text: p.label }),
        h('h3', { class: 'panel__heading', lang: 'hi', id: headingId, text: p.heading }),
        h('span', { class: 'panel__rule' }),
      );
      if (p.intro) {
        panel.append(
          h('p', { class: 'panel__text', text: p.intro }),
          h('p', { class: 'panel__names' },
            val(groomName(), P.groom, 'panel__name'),
            h('span', { class: 'panel__with', text: '&' }),
            val(brideName(), P.bride, 'panel__name')),
          h('span', { class: 'panel__rule' }),
        );
      }
      panel.append(
        h('p', { class: 'panel__date', text: formatDate(c.date) }),
        h('dl', { class: 'panel__details' },
          h('div', { class: 'panel__row' }, h('dt', { text: 'Time' }), h('dd', {}, val(c.time, P.tbd))),
          h('div', { class: 'panel__row' }, h('dt', { text: 'Venue' }), venueDd)),
        h('p', { class: 'panel__message', text: p.message }),
      );
    }
    panel.setAttribute('aria-labelledby', headingId);
    panel.removeAttribute('aria-label');
    return panel;
  }

  function buildAmbient(g, layer) {
    const pct = (x, y) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`;
    g.mist.forEach((yPct, i) => {
      const m = h('div', { class: 'mist' });
      m.style.top = yPct + '%';
      m.style.animationDelay = (-i * 11) + 's';
      layer.append(m);
    });
    for (let i = 0; i < g.stars; i++) {
      const s = h('div', { class: 'star' });
      s.style.cssText = `${pct(rand(170, 780), rand(120, 760))};--d:${rand(3, 6.5).toFixed(2)}s;--delay:${(-rand(0, 6)).toFixed(2)}s`;
      layer.append(s);
    }
    g.lamps.forEach(([x, y, r], i) => {
      const f = h('div', { class: 'flicker' });
      f.style.cssText = `${pct(x, y)};--r:${r}%;--d:${(2.6 + (i % 3) * .7).toFixed(2)}s;--delay:${(-i * .9).toFixed(2)}s`;
      layer.append(f);
    });
    for (let i = 0; i < g.water.n; i++) {
      const s = h('div', { class: 'sparkle' });
      s.style.cssText = `${pct(rand(...g.water.x), rand(...g.water.y))};--d:${rand(3.6, 6).toFixed(2)}s;--delay:${(-rand(0, 6)).toFixed(2)}s`;
      layer.append(s);
    }
    const glow = h('div', { class: 'lotus-glow' });
    glow.style.cssText = `${pct(g.glow.x, g.glow.y)};--r:${g.glow.r}%`;
    layer.append(glow);
  }

  function buildSvg(id, g) {
    const root = svg('svg', { class: 'stage__svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
    const defs = svg('defs', {}, root);
    const rg = (gid, stops) => {
      const r = svg('radialGradient', { id: `${id}-${gid}` }, defs);
      stops.forEach(([o, c, a]) => svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, r));
    };
    rg('head', [[0, '#FFFBEF', 1], [.3, '#FFE3A6', .7], [1, '#F0B860', 0]]);
    rg('flare', [[0, '#FFF6DA', 1], [.28, '#FFCF7A', .62], [1, '#FFB050', 0]]);
    rg('burst', [[0, '#FFF7E2', .95], [.3, g.tone, .45], [1, g.tone, 0]]);
    const lg = svg('linearGradient', { id: `${id}-petal`, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
    [[0, g.tone, .05], [.5, g.tone, .55], [1, '#FFF4E4', .9]].forEach(([o, c, a]) =>
      svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lg));

    const fx = { root };

    // Flares (diyas, urli, sun) — ignite as the strand passes
    const flareG = svg('g', { class: 'light-burst' }, root);
    fx.flares = g.flares.map(f => ({ ...f, el: svg('circle', { cx: f.x, cy: f.y, r: 0, fill: `url(#${id}-flare)`, opacity: 0 }, flareG) }));

    // Central light burst
    fx.burst = svg('circle', { class: 'light-burst', cx: g.glow.x, cy: g.glow.y, r: 0, fill: `url(#${id}-burst)`, opacity: 0 }, root);

    // Water ripples around the lotus base
    const rip = svg('g', { fill: 'none', stroke: '#FFE7B5' }, root);
    fx.ripples = [0, 1, 2].map(() => svg('ellipse', { cx: g.ripple.x, cy: g.ripple.y, rx: 0, ry: 0, opacity: 0 }, rip));

    // Bloom overlay: luminous petals that complement the painted flower
    const L = g.lotus;
    const bloom = svg('g', { class: 'bloom', transform: `translate(${L.x} ${L.y}) scale(1 .9)` }, root);
    const petals = [];
    const mk = (n, spreadK, lenK, rankBase) => {
      for (let k = 0; k < n; k++) {
        const ang = L.spread * spreadK * (n === 1 ? 0 : (-1 + 2 * k / (n - 1)));
        petals.push({ ang, len: L.len * lenK, rank: rankBase + Math.abs(ang) / L.spread });
      }
    };
    mk(9, 1, 1, 0);
    mk(5, .58, .8, .05);
    petals.sort((a, b) => (b.len - a.len) || (Math.abs(b.ang) - Math.abs(a.ang)));
    fx.petals = petals.map(pt => {
      const l = pt.len, w = l * .34;
      const d = `M0 0 C ${-w} ${-l * .24} ${-w * .92} ${-l * .74} 0 ${-l} C ${w * .92} ${-l * .74} ${w} ${-l * .24} 0 0 Z`;
      const gEl = svg('g', {}, bloom);
      const fill = svg('path', { d, class: 'petal-fill', fill: `url(#${id}-petal)`, opacity: 0 }, gEl);
      const line = svg('path', { d, class: 'petal-line', pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, opacity: 0 }, gEl);
      const vein = svg('path', { d: `M0 -6 L0 ${-l * .8}`, class: 'petal-vein', pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 }, gEl);
      return { ...pt, g: gEl, fill, line, vein, delay: Math.min(.3, pt.rank * .22) };
    });

    // Circle of light (closing scene)
    if (g.circle) {
      const c = g.circle;
      const d = `M ${c.cx - c.rx} ${c.cy} A ${c.rx} ${c.ry} 0 1 1 ${c.cx + c.rx} ${c.cy} A ${c.rx} ${c.ry} 0 1 1 ${c.cx - c.rx} ${c.cy}`;
      const cg = svg('g', { class: 'strand' }, root);
      fx.circle = ['s-glow2', 's-glow', 's-core'].map(cls =>
        svg('path', { d, class: cls, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1, opacity: 0 }, cg));
    }

    // Henna vine leaves (Mehendi)
    fx.leaves = [];
    if (g.henna) fx.leafG = svg('g', { fill: 'rgba(255,232,184,.22)', stroke: '#FFF0C8', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, root);

    // Idle strand: faint trace with travelling glints (State A)
    const idleD = g.strand[0];
    const idle = svg('g', { class: 'strand strand--idle' }, root);
    svg('path', { d: idleD, class: 's-trace' }, idle);
    svg('path', { d: idleD, class: 's-shimmer', pathLength: 100 }, idle);
    svg('path', { d: idleD, class: 's-shimmer s2', pathLength: 100 }, idle);

    // Main strand
    const mainD = g.strand.join(' ');
    const main = svg('g', { class: 'strand strand--main', opacity: 0 }, root);
    fx.main = main;
    fx.mainPaths = ['s-glow2', 's-glow', 's-core'].map(cls =>
      svg('path', { d: mainD, class: cls, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 }, main));
    svg('path', { d: mainD, class: 's-dash', pathLength: 100 }, main);
    fx.mainCore = fx.mainPaths[2];

    // Exit strand
    const exitG = svg('g', { class: 'strand strand--exit', opacity: 0 }, root);
    fx.exit = exitG;
    fx.exitPaths = ['s-glow2', 's-glow', 's-core'].map(cls =>
      svg('path', { d: g.exit, class: cls, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 }, exitG));

    // Strand head (spark)
    fx.head = svg('g', { opacity: 0 }, root);
    svg('circle', { r: 34, fill: `url(#${id}-head)` }, fx.head);
    svg('circle', { r: 5.5, class: 'head-core' }, fx.head);

    return fx;
  }

  /* Measurements that need the SVG in the document */
  function measure(s) {
    const { fx, g } = s;
    fx.mainLen = fx.mainCore.getTotalLength();
    fx.exitLen = fx.exitPaths[2].getTotalLength();
    // fraction of the path at the end of each segment
    const tmp = svg('path', {}, fx.root);
    const segEnds = g.strand.map((_, i) => {
      tmp.setAttribute('d', g.strand.slice(0, i + 1).join(' '));
      return tmp.getTotalLength() / fx.mainLen;
    });
    tmp.remove();
    // flares: at a segment end, or where the strand passes closest
    fx.flares.forEach(f => {
      if (f.auto) {
        let best = 1e9, bf = 1;
        for (let i = 0; i <= 300; i++) {
          const pt = fx.mainCore.getPointAtLength(fx.mainLen * i / 300);
          const d = Math.hypot(pt.x - f.x, pt.y - f.y);
          if (d < best) { best = d; bf = i / 300; }
        }
        f.f = bf;
      } else {
        f.f = f.at != null ? f.at : segEnds[f.seg];
      }
    });
    // henna leaves along the vine
    if (fx.leafG) {
      fx.leafG.textContent = '';
      fx.leaves = [];
      let k = 0;
      for (let f = .1; f < .93; f += .062, k++) {
        const L = fx.mainLen * f;
        const a = fx.mainCore.getPointAtLength(L);
        const b = fx.mainCore.getPointAtLength(Math.min(fx.mainLen, L + 2));
        const theta = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        const side = k % 2 ? 1 : -1;
        const rot = theta + side * 62 + 90;
        const size = .7 + (k % 3) * .14;
        const leaf = svg('g', { opacity: 0 }, fx.leafG);
        svg('path', { d: 'M0 0 C 7 -8 9 -22 0 -34 C -9 -22 -7 -8 0 0 Z M0 -5 L0 -27' }, leaf);
        if (k % 2 === 0) svg('circle', { cx: 0, cy: -42, r: 2.6, fill: '#FFF0C8', stroke: 'none' }, leaf);
        fx.leaves.push({ f, x: a.x, y: a.y, rot, size, el: leaf });
      }
    }
  }

  function buildScene(copy, index) {
    const g = GEOM[copy.id];
    const sec = h('section', {
      class: 'scene', id: `scene-${copy.id}`,
      'aria-roledescription': 'screen',
      'aria-label': `${copy.title} — ${index + 1} of 6`,
      'data-index': index,
    });
    const stage = h('div', { class: 'stage' });
    const img = h('img', { class: 'stage__img', alt: g.alt, decoding: 'async', draggable: 'false' });
    const ambient = h('div', { class: 'stage__layer' });
    buildAmbient(g, ambient);
    const fx = buildSvg(copy.id, g);
    const particles = h('div', { class: 'stage__layer' });
    const hotspot = h('div', { class: 'hotspot', 'aria-hidden': 'true' });
    hotspot.style.cssText = `left:${(g.glow.x / W * 100).toFixed(2)}%;top:${(g.glow.y / H * 100).toFixed(2)}%;--r:${Math.round(g.glow.r * .72)}%`;
    stage.append(img, ambient, fx.root, particles, hotspot);

    const headingId = `head-${copy.id}`;
    const head = h('div', { class: 'head' },
      h('p', { class: 'head__eyebrow', text: copy.eyebrow }),
      h(index === 0 ? 'h1' : 'h2', { class: 'head__hindi', lang: 'hi', id: headingId, tabindex: '-1', text: copy.hindi }),
      h('div', { class: 'head__orn', html: HEAD_ORN, 'aria-hidden': 'true' }),
      h('p', { class: 'head__title', text: copy.title }),
      h('p', { class: 'head__tagline', text: copy.tagline }));

    const panel = buildPanel(copy, index);
    const cta = h('button', { class: 'cta', type: 'button' });
    cta.innerHTML = ICON_LOTUS + `<span class="cta__label">${copy.cta}</span>` + ICON_NEXT;

    sec.append(stage, h('div', { class: 'scrim scrim--top' }), h('div', { class: 'scrim scrim--bottom' }), head, panel, cta);
    host.append(sec);

    const s = { index, id: copy.id, copy, g, el: sec, stage, img, fx, particles, hotspot, head, panel, cta, revealed: false };
    cta.addEventListener('click', () => onCta(s));
    hotspot.addEventListener('click', () => { if (!s.revealed) reveal(s); });
    return s;
  }

  /* ===================================================================
     SCENE DRAWING STATES (pure functions of progress — finishable)
     =================================================================== */
  function setHead(s, pathEl, len, p) {
    const pt = pathEl.getPointAtLength(len * p);
    s.fx.head.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    const o = p <= 0 || p >= 1 ? 0 : p < .04 ? p / .04 : p > .94 ? (1 - p) / .06 : 1;
    s.fx.head.setAttribute('opacity', o.toFixed(3));
  }
  function setStrand(s, p, withHead = true) {
    const fx = s.fx;
    fx.main.setAttribute('opacity', p > 0 ? 1 : 0);
    fx.mainPaths.forEach(el => el.setAttribute('stroke-dashoffset', (1 - p).toFixed(4)));
    if (withHead) setHead(s, fx.mainCore, fx.mainLen, p);
    // flares and leaves respond to the strand's progress
    fx.flares.forEach(f => {
      const q = clamp((p - f.f) / .12);
      const o = .85 * q + .45 * Math.sin(Math.PI * q);
      f.el.setAttribute('opacity', o.toFixed(3));
      f.el.setAttribute('r', (f.r * (.5 + .5 * q + .3 * Math.sin(Math.PI * q))).toFixed(1));
    });
    fx.leaves.forEach(l => {
      const q = ease.outBack(clamp((p - l.f) / .08));
      l.el.setAttribute('opacity', clamp(q).toFixed(3));
      l.el.setAttribute('transform', `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.rot.toFixed(1)}) scale(${(Math.max(0, q) * l.size).toFixed(3)})`);
    });
  }
  function setExit(s, p) {
    const fx = s.fx;
    fx.exit.setAttribute('opacity', p > 0 ? 1 : 0);
    fx.exitPaths.forEach(el => el.setAttribute('stroke-dashoffset', (1 - p).toFixed(4)));
    setHead(s, fx.exitPaths[2], fx.exitLen, p);
  }
  function setOutline(s, p) {
    s.fx.petals.forEach(pt => {
      const q = clamp((p - pt.delay * .5) / (1 - .15));
      pt.line.setAttribute('stroke-dashoffset', (1 - q).toFixed(4));
      pt.line.setAttribute('opacity', q > 0 ? 1 : 0);
      pt.vein.setAttribute('stroke-dashoffset', (1 - q).toFixed(4));
    });
  }
  function setOpen(s, p) {
    const fillMax = s.g.lotus.fill;
    s.fx.petals.forEach(pt => {
      const q = clamp((p - pt.delay) / (1 - .3));
      const e = ease.outBack(q);
      const ang = lerp(pt.ang * .06, pt.ang, e);
      const sx = lerp(.5, 1, ease.outCubic(q));
      const sy = lerp(.86, 1, ease.outCubic(q));
      pt.g.setAttribute('transform', `rotate(${ang.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
      pt.fill.setAttribute('opacity', (fillMax * clamp(q * 1.4)).toFixed(3));
    });
  }
  function setBurst(s, p) {
    const R = s.g.burst, rest = s.g.burstRest;
    const r = R * (.15 + .85 * ease.outCubic(p));
    const o = p <= 0 ? 0 : p < .3 ? p / .3 : 1 - ((p - .3) / .7) * (1 - rest);
    s.fx.burst.setAttribute('r', r.toFixed(1));
    s.fx.burst.setAttribute('opacity', o.toFixed(3));
  }
  function setRipples(s, p) {
    const R = s.g.ripple.r;
    s.fx.ripples.forEach((el, k) => {
      const q = clamp((p - k * .2) / .6);
      const rx = 30 + R * ease.outCubic(q);
      el.setAttribute('rx', rx.toFixed(1));
      el.setAttribute('ry', (rx * .24).toFixed(1));
      el.setAttribute('opacity', (q > 0 && q < 1 ? (1 - q) * .8 : 0).toFixed(3));
      el.setAttribute('stroke-width', (1 + 3 * (1 - q)).toFixed(2));
    });
  }
  function setCircle(s, p) {
    if (!s.fx.circle) return;
    s.fx.circle.forEach(el => {
      el.setAttribute('stroke-dashoffset', (1 - p).toFixed(4));
      el.setAttribute('opacity', p > 0 ? 1 : 0);
    });
  }

  function paintRest(s) {
    // State A — garden view
    setStrand(s, 0); setExit(s, 0); setOutline(s, 0); setOpen(s, 0);
    setBurst(s, 0); setRipples(s, 1); setCircle(s, 0);
    s.fx.head.setAttribute('opacity', 0);
    s.particles.textContent = '';
    s.el.classList.remove('is-revealed', 'is-revealing');
    setCtaLabel(s);
    setPanelVisible(s, false);
  }
  function paintRevealed(s) {
    // State B — revealed invitation (static)
    setStrand(s, 1, false); setExit(s, 0); setOutline(s, 1); setOpen(s, 1);
    setBurst(s, 1); setRipples(s, 1); setCircle(s, 1);
    s.fx.head.setAttribute('opacity', 0);
    s.el.classList.remove('is-revealing');
    s.el.classList.add('is-revealed');
    setCtaLabel(s);
    setPanelVisible(s, true);
  }
  function setCtaLabel(s) {
    $('.cta__label', s.cta).textContent = s.revealed ? s.copy.next : s.copy.cta;
  }
  function setPanelVisible(s, on) {
    s.panel.toggleAttribute('inert', !on);
    s.panel.setAttribute('aria-hidden', on ? 'false' : 'true');
  }

  /* ===================================================================
     PARTICLES — a few petals or motes, each with its own drift
     =================================================================== */
  function emitParticles(s, run, delay) {
    if (reduced) return;
    const cfg = s.g.particles, sc = state.scale, origin = s.g.glow;
    for (let i = 0; i < cfg.count; i++) {
      const isDot = cfg.mode === 'radial' || (cfg.mode === 'float' && i % 3 === 2);
      const el = h('div', { class: isDot ? 'dot-p' : 'petal-p' });
      let ox = origin.x, oy = origin.y - 20;
      let frames, dur;
      const spin = rand(-1, 1) > 0 ? 1 : -1;
      if (!isDot) {
        const [c1, c2] = cfg.colors[i % cfg.colors.length];
        el.style.setProperty('--c1', c1);
        el.style.setProperty('--c2', c2);
        el.style.setProperty('--s', rand(1.8, 2.8).toFixed(2) + '%');
      } else {
        el.style.setProperty('--s', rand(.7, 1.3).toFixed(2) + '%');
      }
      const T = (dx, dy, r = 0, sc2 = 1) => `translate(${(dx * sc).toFixed(1)}px, ${(dy * sc).toFixed(1)}px) rotate(${r.toFixed(0)}deg) scale(${sc2})`;
      switch (cfg.mode) {
        case 'burst': {
          const dx = rand(-280, 280), up = rand(160, 440);
          frames = [
            { transform: T(0, 0, 0, .4), opacity: 0 },
            { transform: T(dx * .55, -up * .8, spin * 140, 1), opacity: 1, offset: .35 },
            { transform: T(dx, -up + 120, spin * 320, .9), opacity: .9, offset: .75 },
            { transform: T(dx * 1.1, -up + 220, spin * 400, .8), opacity: 0 },
          ];
          dur = rand(2400, 3400);
          break;
        }
        case 'drift': {
          const dx = rand(-320, 320), up = rand(60, 220);
          frames = [
            { transform: T(0, 0, 0, .5), opacity: 0 },
            { transform: T(dx * .5, -up, spin * 90, 1), opacity: 1, offset: .4 },
            { transform: T(dx, -up + 160, spin * 260, .9), opacity: 0 },
          ];
          dur = rand(3000, 4200);
          break;
        }
        case 'float':
        case 'rise': {
          const dx = rand(-150, 150), up = rand(220, 560);
          ox += rand(-120, 120);
          frames = [
            { transform: T(0, 0, 0, .5), opacity: 0 },
            { transform: T(dx * .4 + 30, -up * .45, spin * 60, 1), opacity: 1, offset: .35 },
            { transform: T(dx - 20, -up * .8, spin * 140, .9), opacity: .8, offset: .75 },
            { transform: T(dx, -up, spin * 200, .7), opacity: 0 },
          ];
          dur = rand(3000, 4600);
          break;
        }
        case 'fall': {
          ox = rand(160, 790); oy = rand(260, 700);
          const fall = rand(320, 620), sway = rand(-90, 90);
          frames = [
            { transform: T(0, 0, 0, .8), opacity: 0 },
            { transform: T(sway, fall * .3, spin * 80, 1), opacity: 1, offset: .2 },
            { transform: T(-sway, fall * .7, spin * 200, 1), opacity: .9, offset: .7 },
            { transform: T(sway * .5, fall, spin * 300, .9), opacity: 0 },
          ];
          dur = rand(3800, 5200);
          break;
        }
        case 'radial':
        default: {
          const a = rand(0, Math.PI * 2), d = rand(140, 380);
          oy = origin.y;
          frames = [
            { transform: T(0, 0, 0, .3), opacity: 0 },
            { transform: T(Math.cos(a) * d * .5, Math.sin(a) * d * .3 - 30, 0, 1), opacity: 1, offset: .3 },
            { transform: T(Math.cos(a) * d, Math.sin(a) * d * .55 - 90, 0, .6), opacity: 0 },
          ];
          dur = rand(1800, 2800);
        }
      }
      el.style.left = (ox / W * 100).toFixed(2) + '%';
      el.style.top = (oy / H * 100).toFixed(2) + '%';
      s.particles.append(el);
      const d = delay + (cfg.mode === 'fall' ? i * 120 : i * 45);
      run.animate(el, frames, { duration: dur, delay: d, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' }, true)
        .then(() => el.remove());
    }
  }

  /* ===================================================================
     REVEAL — strand → petals → light → panel
     =================================================================== */
  function settle() {
    if (state.run) state.run.finish();
    return state.runPromise || Promise.resolve();
  }

  function reveal(s) {
    if (s.revealed || state.run || s.index !== state.current) return;
    const run = new Run('reveal');
    state.run = run;
    s.revealed = true;
    saveState();
    updateNavState();
    Sound.reveal(s.index);

    const p = (async () => {
      s.el.classList.add('is-revealing');
      s.particles.textContent = '';

      if (reduced) {
        paintRevealed(s);
        s.el.classList.add('is-revealing');
        await run.animate(s.panel, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      } else {
        const sd = s.g.strandDur || 560;
        const t0 = 100, t1 = t0 + sd;
        // 1 · the golden strand travels to the flower
        run.tween({ delay: t0, dur: sd, easing: ease.inOutSine, update: q => setStrand(s, q) });
        // 2 · light runs into the petals, the flower opens
        run.tween({ delay: t1 - 60, dur: 340, easing: ease.inOutSine, update: q => setOutline(s, q) });
        run.tween({ delay: t1, dur: 520, easing: ease.linear, update: q => setOpen(s, q) });
        run.tween({ delay: t1 + 20, dur: 1000, easing: ease.linear, update: q => setBurst(s, q) });
        run.tween({ delay: t1, dur: 1500, easing: ease.linear, update: q => setRipples(s, q) });
        if (s.fx.circle) run.tween({ delay: t1 - 40, dur: 560, easing: ease.inOutCubic, update: q => setCircle(s, q) });
        // 3 · the ivory-glass panel rises from the pond
        const tp = Math.max(1000, t1 + 420);
        run.animate(s.panel, [
          { opacity: 0, transform: 'translateY(34px) scale(.95)', filter: 'blur(8px)', visibility: 'visible' },
          { opacity: 1, transform: 'none', filter: 'blur(0px)', visibility: 'visible' },
        ], { duration: 700, delay: tp, easing: 'cubic-bezier(.2,.8,.2,1)' });
        // 4 · a few petals drift
        emitParticles(s, run, t1 + (s.fx.circle ? 420 : 160));
        await run.wait(tp + 700);
      }
      paintRevealed(s);
      run.release();
      // keep decorative petals drifting after the reveal unless interrupted
      if (state.run === run) { state.run = null; state.runPromise = null; }
      announce(`${s.copy.title}: details revealed.`);
    })();
    state.runPromise = p;
    return p;
  }

  /* ===================================================================
     TRANSITION — the strand leaves, the next garden opens like a ripple
     =================================================================== */
  function ensureImage(s) {
    if (!s.img.getAttribute('src')) s.img.src = s.g.img;
    if (s.img.complete && s.img.naturalWidth) return Promise.resolve();
    const dec = s.img.decode ? s.img.decode().catch(() => {}) : new Promise(r => { s.img.onload = s.img.onerror = r; });
    return Promise.race([dec, new Promise(r => setTimeout(r, 3000))]);
  }
  function preloadAround(i) {
    [i + 1, i - 1, i + 2].forEach(k => { if (scenes[k]) ensureImage(scenes[k]); });
  }

  async function goTo(target, how = 'jump') {
    if (target < 0 || target >= scenes.length) return;
    const token = ++state.navToken;
    await settle();
    if (token !== state.navToken) return; // a newer request took over
    if (target === state.current && how !== 'return') return;

    const from = scenes[state.current];
    const to = scenes[target];
    const run = new Run('transition');
    state.run = run;

    const fromWasRevealed = from.revealed;
    const job = (async () => {
      if (how === 'return') scenes.forEach(sc => { sc.revealed = false; });
      (to.revealed ? paintRevealed : paintRest)(to);
      await ensureImage(to);
      Sound.transition(target);
      to.el.removeAttribute('inert');

      if (reduced) {
        to.el.classList.add('is-entering');
        await run.animate(to.el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      } else {
        // where the new garden opens from
        let origin, delay = 0;
        const forward = how === 'next' || how === 'return';
        if (forward && fromWasRevealed) {
          // the panel settles back into the pond so the strand can be seen leaving the flower
          run.animate(from.panel, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(22px) scale(.97)' }],
            { duration: 340, easing: 'cubic-bezier(.4,0,.6,1)' });
          run.animate(from.cta, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
          run.tween({ delay: 120, dur: 560, easing: ease.inOutSine, update: q => setExit(from, q) });
          origin = from.g.exitTo;
          delay = 380;
        } else if (forward) {
          origin = [820, 1360];
        } else if (how === 'prev') {
          origin = [120, 1360];
        } else {
          origin = [to.g.glow.x, to.g.glow.y];
        }
        const [ox, oy] = toFrame(origin);
        const fw = state.fw, fh = state.fh, k = .82;
        const R = Math.max(...[[0, 0], [fw, 0], [0, fh], [fw, fh]].map(([cx, cy]) =>
          Math.hypot(cx - ox, (cy - oy) / k))) * 1.04;

        to.el.classList.add('is-entering');
        const dur = 920;
        const clip = run.animate(to.el, [
          { clipPath: `ellipse(0px 0px at ${ox}px ${oy}px)` },
          { clipPath: `ellipse(${R}px ${R * k}px at ${ox}px ${oy}px)` },
        ], { duration: dur, delay, easing: 'cubic-bezier(.55,.06,.32,1)' });
        run.animate(to.stage, [{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }],
          { duration: dur + 260, delay, easing: 'cubic-bezier(.2,.8,.2,1)' });
        run.animate(from.stage, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.03)', opacity: .85 }],
          { duration: dur, delay, easing: 'ease-in' });

        // gold rings riding the edge of the ripple + a warm tint
        fxLayer.textContent = '';
        for (let i = 0; i < 2; i++) {
          const ring = h('div', { class: 'ripple-ring' });
          ring.style.cssText = `left:${ox}px;top:${oy}px;width:${2 * R}px;height:${2 * R * k}px`;
          fxLayer.append(ring);
          run.animate(ring, [
            { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
            { opacity: .95, offset: .15 },
            { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 },
          ], { duration: dur + i * 180, delay: delay + i * 140, easing: 'cubic-bezier(.55,.06,.32,1)' }, true);
        }
        const tint = h('div', { class: 'ripple-tint' });
        const tr = Math.min(R, Math.max(fw, fh)) * 1.1;
        tint.style.cssText = `left:${ox}px;top:${oy}px;width:${tr}px;height:${tr}px;background:radial-gradient(circle, ${from.g.tint}, transparent 65%)`;
        fxLayer.append(tint);
        run.animate(tint, [
          { opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' },
          { opacity: 1, offset: .35 },
          { opacity: 0, transform: 'translate(-50%,-50%) scale(1.2)' },
        ], { duration: dur + 200, delay: Math.max(0, delay - 120), easing: 'ease-out' }, true);

        await clip;
      }

      // commit
      const hadFocusInside = from.el.contains(document.activeElement);
      from.el.classList.remove('is-active');
      from.el.setAttribute('inert', '');
      from.el.setAttribute('aria-hidden', 'true');
      to.el.classList.remove('is-entering');
      to.el.classList.add('is-active');
      to.el.removeAttribute('aria-hidden');
      run.release();
      fxLayer.textContent = '';
      // the scene we left returns to its resting state
      (from.revealed ? paintRevealed : paintRest)(from);
      if (how === 'return') scenes.forEach(sc => { if (sc !== to) paintRest(sc); });

      state.current = target;
      saveState();
      updateNavState();
      writeHash();
      preloadAround(target);
      if (hadFocusInside) to.cta.focus({ preventScroll: true });
      announce(`${to.copy.title}. Screen ${target + 1} of 6.`);
    })();

    state.runPromise = job;
    await job;
    if (state.run === run) { state.run = null; state.runPromise = null; }
  }

  function onCta(s) {
    if (!s.revealed) { reveal(s); return; }
    if (s.index < scenes.length - 1) goTo(s.index + 1, 'next');
    else goTo(0, 'return');
  }
  const next = () => goTo(state.current + 1, 'next');
  const prev = () => goTo(state.current - 1, 'prev');

  /* ===================================================================
     NAVIGATION UI
     =================================================================== */
  const dotsEl = $('#dots');
  const listEl = $('#ceremony-list');
  const dotBtns = [], listBtns = [];

  function screenMeta(copy) {
    if (copy.id === 'welcome') return { name: 'Welcome', date: '4–11 February 2027' };
    if (copy.id === 'blessings') return { name: 'Closing Blessings', date: 'From the groom’s family' };
    return { name: copy.title, date: formatDate(CFG.ceremonies[copy.ceremony].date) };
  }

  function buildNav() {
    CFG.screens.forEach((copy, i) => {
      const meta = screenMeta(copy);
      const b = h('button', { type: 'button', 'aria-label': `${i + 1}. ${meta.name} — ${meta.date}` });
      b.addEventListener('click', () => goTo(i, i < state.current ? 'prev' : 'jump'));
      dotsEl.append(h('li', {}, b));
      dotBtns.push(b);

      const lb = h('button', { type: 'button' },
        h('span', { class: 'cl-num', text: String(i + 1).padStart(2, '0') }),
        h('span', { class: 'cl-name' }, meta.name, h('span', { lang: 'hi', text: copy.hindi })),
        h('span', { class: 'cl-date', text: meta.date }));
      lb.addEventListener('click', () => goTo(i, i < state.current ? 'prev' : 'jump'));
      listEl.append(h('li', {}, lb));
      listBtns.push(lb);
    });
    $('#prev-btn').addEventListener('click', prev);
    $('#next-btn').addEventListener('click', next);
  }

  function updateNavState() {
    const i = state.current;
    dotBtns.forEach((b, k) => {
      b.toggleAttribute('aria-current', k === i);
      if (k === i) b.setAttribute('aria-current', 'step');
      b.classList.toggle('is-bloomed', scenes[k] && scenes[k].revealed);
    });
    listBtns.forEach((b, k) => {
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.parentElement.classList.toggle('is-bloomed', scenes[k] && scenes[k].revealed);
    });
    $('#prev-btn').disabled = i === 0;
    $('#next-btn').disabled = i === scenes.length - 1;
    $('#count-current').textContent = String(i + 1).padStart(2, '0');
    frame.classList.toggle('on-welcome', i === 0);
  }

  function writeHash() {
    const id = scenes[state.current].id;
    try { history.replaceState(null, '', '#' + id); } catch (_) {
      try { location.hash = id; } catch (_) { /* noop */ }
    }
  }
  function indexFromHash() {
    const id = (location.hash || '').replace('#', '');
    return scenes.findIndex(s => s.id === id);
  }

  const announcer = $('#announcer');
  function announce(msg) { announcer.textContent = ''; setTimeout(() => { announcer.textContent = msg; }, 60); }

  /* Keyboard */
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector('dialog[open]')) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    switch (e.key) {
      case 'ArrowRight': case 'PageDown': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); goTo(0, 'prev'); break;
      case 'End': e.preventDefault(); goTo(scenes.length - 1, 'jump'); break;
      default: break;
    }
  });

  /* Swipe */
  (() => {
    let sx = 0, sy = 0, st = 0, tracking = false;
    frame.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      tracking = true; sx = e.clientX; sy = e.clientY; st = performance.now();
    }, { passive: true });
    frame.addEventListener('pointerup', e => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (performance.now() - st < 700 && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });
    frame.addEventListener('pointercancel', () => { tracking = false; }, { passive: true });
  })();

  window.addEventListener('hashchange', () => {
    const i = indexFromHash();
    if (i >= 0 && i !== state.current) goTo(i, i < state.current ? 'prev' : 'jump');
  });

  /* ===================================================================
     SOUND — original Web Audio chimes; muted until the guest opts in
     =================================================================== */
  const Sound = {
    on: false, playing: false, ctx: null, out: null, music: null, score: null, driver: 0, suspendTimer: 0,
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        this.out = this.ctx.createGain();
        this.out.gain.value = .55;
        this.out.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    },
    bell(freq, at, { dur = 2.6, gain = .12, partials = [[1, 1], [2.01, .42], [2.76, .24], [5.4, .08]] } = {}) {
      const c = this.ctx, t = c.currentTime + at;
      partials.forEach(([ratio, amp], i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.value = freq * ratio;
        const d = dur / (1 + i * .55);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(gain * amp, t + .012);
        g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(this.out);
        o.start(t); o.stop(t + d + .05);
      });
    },
    thump(at, gain = .22) {
      const c = this.ctx, t = c.currentTime + at;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(170, t);
      o.frequency.exponentialRampToValueAtTime(68, t + .22);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + .4);
      o.connect(g); g.connect(this.out);
      o.start(t); o.stop(t + .45);
    },
    reveal(i) {
      if (!this.on || !this.ensure()) return;
      // Bloom chimes, tuned to the score's Sa (D) so they sit inside the music
      const S = 1, G = 5 / 4, Pa = 3 / 2, D = 5 / 3, R = 9 / 8, M = 45 / 32, N = 15 / 8;
      const brass = [[1, 1], [2, .5], [3, .22], [4.2, .1]];
      const glass = [[1, 1], [2.76, .3], [5.4, .1]];
      const motifs = [
        { base: 587.33, notes: [Pa / 2, S, G], gap: .17, opts: { partials: glass, gain: .085 } },          // welcome
        { base: 293.66, notes: [S, Pa, S * 2], gap: .2, opts: { partials: brass, gain: .1, dur: 3 } },      // bhaat
        { base: 587.33, notes: [G, Pa, D], gap: .15, opts: { partials: glass, gain: .07 } },               // teeka & godh
        { base: 587.33, notes: [S, R, G, Pa], gap: .11, opts: { gain: .07, dur: 1.8 } },                  // mehendi
        { base: 293.66, notes: [G, M, D, N], gap: .21, opts: { gain: .09, dur: 3.2 } },                   // wedding (Yaman)
        { base: 293.66, notes: [D * 2, Pa * 2, G * 2, S * 2], gap: .24, opts: { partials: glass, gain: .07, dur: 3.4 } }, // blessings
      ];
      const m = motifs[i] || motifs[0];
      if (i === 3) { this.thump(0, .16); this.thump(.42, .1); }
      m.notes.forEach((n, k) => this.bell(m.base * n, .08 + k * m.gap, m.opts));
    },
    transition(i) {
      if (this.score) this.score.setScene(i);
    },

    /* --- background music: the original score in music.js, or a configured file --- */
    startMusic() {
      clearTimeout(this.suspendTimer);
      const vol = clamp(CFG.music.volume ?? .6);
      if (CFG.music.src) {
        if (!this.music) {
          this.music = new Audio(CFG.music.src);
          this.music.loop = true;
          this.music.preload = 'auto';
        }
        this.music.volume = vol;
        this.music.play().catch(() => {});
        return;
      }
      if (CFG.music.score === false || !window.LotusMusic) return;
      if (!this.score) this.score = window.LotusMusic.create(this.ctx, { volume: vol });
      this.score.start(state.current);
      const tick = () => { if (this.score && this.on) this.score.advance(this.ctx.currentTime + 1.6); };
      tick();
      clearInterval(this.driver);
      this.driver = setInterval(tick, 200);
    },
    stopMusic(suspendAfter = true) {
      if (this.music) this.music.pause();
      if (this.score) this.score.stop();
      clearInterval(this.driver);
      this.driver = 0;
      if (suspendAfter && this.ctx) {
        clearTimeout(this.suspendTimer);
        this.suspendTimer = setTimeout(() => {
          if (!this.on && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
        }, 1600);
      }
    },
    toggle() {
      this.on = !this.on;
      savePref(this.on);
      if (this.on) {
        if (this.ensure()) {
          this.bell(587.33, 0, { gain: .06, dur: 2.4 });
          this.playing = true;
          this.startMusic();
        }
      } else {
        this.playing = false;
        this.stopMusic();
      }
      return this.on;
    },
    /* Music is on by default. Browsers only allow sound after the guest's
       first touch, so it begins at that first tap (or at once, where allowed). */
    begin() {
      if (!this.on || this.playing) return;
      this.playing = true;
      this.startMusic();
      flashHint('Tap to mute');
    },
    autoplay() {
      if (!this.on || !this.ensure()) return;
      if (this.ctx.state === 'running') { this.begin(); return; }
      const events = ['pointerup', 'touchend', 'mousedown', 'keydown', 'click'];
      const unlock = e => {
        if (e.target && e.target.closest && e.target.closest('#sound-btn')) return; // the mute button speaks for itself
        if (!this.on) { events.forEach(t => document.removeEventListener(t, unlock, true)); return; }
        this.ctx.resume().then(() => {
          if (this.ctx.state !== 'running') return;
          events.forEach(t => document.removeEventListener(t, unlock, true));
          this.begin();
        }).catch(() => {});
      };
      events.forEach(t => document.addEventListener(t, unlock, true));
    },
  };

  const PREF_KEY = 'divine-lotus-garden:music';
  function savePref(on) { try { localStorage.setItem(PREF_KEY, on ? 'on' : 'off'); } catch (_) { /* noop */ } }
  function loadPref() { try { return localStorage.getItem(PREF_KEY); } catch (_) { return null; } }

  const soundBtn = $('#sound-btn');
  function syncSoundBtn() {
    soundBtn.setAttribute('aria-pressed', String(Sound.on));
    soundBtn.setAttribute('aria-label', Sound.on ? 'Music is on. Mute music' : 'Music is muted. Turn music on');
  }
  let hintTimer = 0;
  function flashHint(text, ms = 4500) {
    soundBtn.dataset.hint = text;
    soundBtn.classList.add('is-hinting');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => soundBtn.classList.remove('is-hinting'), ms);
  }
  soundBtn.addEventListener('click', () => {
    soundBtn.classList.remove('is-hinting');
    const on = Sound.toggle();
    syncSoundBtn();
    toast(on ? 'Music on' : 'Music muted');
  });

  // Pause quietly when the guest leaves the tab or app; resume when they return
  document.addEventListener('visibilitychange', () => {
    if (!Sound.on || !Sound.playing || !Sound.ctx) return;
    if (document.hidden) {
      Sound.stopMusic(false);
      Sound.ctx.suspend().catch(() => {});
    } else {
      Sound.ctx.resume().then(() => Sound.startMusic()).catch(() => {});
    }
  });

  /* ===================================================================
     SAVE THE DATES — .ics (all-day, no invented times) + Google links
     =================================================================== */
  const CEREMONY_ORDER = [
    ['bhaat', 'Bhaat Ceremony', 'भात समारोह'],
    ['teeka', 'Teeka & Godh Ceremony', 'टीका एवं गोद समारोह'],
    ['mehendi', 'Mehendi Ceremony', 'मेहंदी समारोह'],
    ['wedding', 'Wedding', 'शुभ विवाह'],
  ];
  const ymd = iso => iso.replace(/-/g, '');
  const nextDay = iso => {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10).replace(/-/g, '');
  };
  function coupleLine() {
    const g = groomName(), b = brideName();
    return g && b ? `${g} & ${b}` : '';
  }
  function eventText(key, name) {
    const c = CFG.ceremonies[key];
    const couple = coupleLine();
    const summary = couple ? `${name} · ${couple}` : name;
    const lines = [
      `With love from the groom’s family — ${name}, ${formatDate(c.date)}.`,
      `Time: ${c.time.trim() || 'to be confirmed'}`,
      `Venue: ${c.venue.trim() || 'to be confirmed'}`,
    ];
    if (c.mapsUrl && c.mapsUrl.trim()) lines.push(`Map: ${c.mapsUrl.trim()}`);
    const inviteUrl = shareUrl();
    if (/^https?:/.test(inviteUrl)) lines.push(`Invitation: ${inviteUrl}`);
    return { summary, description: lines.join('\n'), location: c.venue.trim() };
  }
  function icsEscape(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    // fold at 75 octets (UTF-8) without splitting characters
    const enc = new TextEncoder();
    const out = [];
    let cur = '', bytes = 0, limit = 75;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (bytes + b > limit) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; limit = 75; }
      else { cur += ch; bytes += b; }
    }
    out.push(cur);
    return out.join('\r\n');
  }
  function buildIcs() {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const L = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The Divine Lotus Garden//Wedding Invitation 2027//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsEscape('Wedding Celebrations · February 2027'),
    ];
    CEREMONY_ORDER.forEach(([key, name]) => {
      const c = CFG.ceremonies[key];
      const t = eventText(key, name);
      L.push(
        'BEGIN:VEVENT',
        `UID:${key}-${ymd(c.date)}@divine-lotus-garden.invitation`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(c.date)}`,
        `DTEND;VALUE=DATE:${nextDay(c.date)}`,
        'SUMMARY:' + icsEscape(t.summary),
        'DESCRIPTION:' + icsEscape(t.description),
      );
      if (t.location) L.push('LOCATION:' + icsEscape(t.location));
      L.push('TRANSP:TRANSPARENT', 'STATUS:CONFIRMED', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }
  function googleLink(key, name) {
    const c = CFG.ceremonies[key];
    const t = eventText(key, name);
    const q = new URLSearchParams({ action: 'TEMPLATE', text: t.summary, dates: `${ymd(c.date)}/${nextDay(c.date)}`, details: t.description });
    if (t.location) q.set('location', t.location);
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }
  // Inside the claude.ai preview frame, file downloads of this type are blocked.
  const inPreviewFrame = () => !!(window.claude && typeof window.claude.use === 'function');

  function downloadIcs() {
    const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: 'divine-lotus-garden-wedding-2027.ics' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  const datesDialog = $('#dates-dialog');
  const icsBtn = $('#ics-btn');
  const datesStatus = $('#dates-status');
  function buildGoogleList() {
    const ul = $('#gcal-list');
    ul.textContent = '';
    CEREMONY_ORDER.forEach(([key, name]) => {
      ul.append(h('li', {},
        h('div', {}, h('strong', { text: name }), h('span', { text: formatDate(CFG.ceremonies[key].date) })),
        h('a', { href: googleLink(key, name), target: '_blank', rel: 'noopener', 'aria-label': `Add ${name} to Google Calendar`, text: 'Google Calendar' })));
    });
  }
  function saveDates() {
    buildGoogleList();
    if (inPreviewFrame()) {
      icsBtn.hidden = true;
      datesStatus.textContent = 'The calendar file downloads on the hosted invitation. Here in the preview, add each ceremony with the links below.';
    } else {
      icsBtn.hidden = false;
      downloadIcs();
      datesStatus.textContent = 'Your calendar file with all four ceremonies is on its way.';
    }
    openDialog(datesDialog);
  }
  icsBtn.addEventListener('click', downloadIcs);

  /* ===================================================================
     SHARE — native share sheet, else copy the link
     =================================================================== */
  function shareUrl() {
    if (CFG.share.url && CFG.share.url.trim()) return CFG.share.url.trim();
    return location.href.split('#')[0];
  }
  async function share() {
    const url = shareUrl();
    const data = { title: CFG.share.title, text: CFG.share.text, url };
    if (navigator.share) {
      try { await navigator.share(data); return; } catch (err) {
        if (err && err.name === 'AbortError') return; // guest closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Invitation link copied');
    } catch (_) {
      const input = $('#share-input');
      input.value = url;
      $('#share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${CFG.share.text} ${url}`);
      openDialog($('#share-dialog'));
      setTimeout(() => { input.focus(); input.select(); }, 60);
    }
  }
  $('#share-copy').addEventListener('click', async () => {
    const input = $('#share-input');
    input.select();
    let ok = false;
    try { await navigator.clipboard.writeText(input.value); ok = true; } catch (_) {
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    }
    toast(ok ? 'Invitation link copied' : 'Select the link above and copy it');
  });

  /* Panel action buttons (delegated) */
  host.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'save-dates') saveDates();
    if (btn.dataset.action === 'share') share();
  });

  /* Dialog helpers */
  function openDialog(d) {
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
  }
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-close]')) d.close ? d.close() : d.removeAttribute('open');
    });
  });

  /* Toast */
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ===================================================================
     BOOT
     =================================================================== */
  function boot() {
    CFG.screens.forEach((copy, i) => scenes.push(buildScene(copy, i)));
    buildNav();
    layout();
    scenes.forEach(measure);

    const saved = loadState();
    if (saved && Array.isArray(saved.revealed)) saved.revealed.forEach((r, i) => { if (scenes[i]) scenes[i].revealed = !!r; });
    const fromHash = indexFromHash();
    state.current = fromHash >= 0 ? fromHash : 0;

    scenes.forEach((s, i) => {
      (s.revealed ? paintRevealed : paintRest)(s);
      if (i === state.current) {
        s.el.classList.add('is-active');
      } else {
        s.el.setAttribute('inert', '');
        s.el.setAttribute('aria-hidden', 'true');
      }
    });
    updateNavState();

    const first = scenes[state.current];
    ensureImage(first).then(() => {
      requestAnimationFrame(() => frame.classList.add('is-ready'));
      // music: on by default (unless the guest muted it before)
      Sound.on = CFG.music.autoplay !== false && (CFG.music.score !== false || !!CFG.music.src) && loadPref() !== 'off';
      if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (_) { /* noop */ } }
      syncSoundBtn();
      Sound.autoplay();
      // quietly fetch the rest of the garden
      let k = 0;
      const queue = scenes.map((_, i) => (state.current + 1 + i) % scenes.length).filter(i => i !== state.current);
      const step = () => { if (k < queue.length) ensureImage(scenes[queue[k++]]).then(step); };
      setTimeout(step, 300);
    });

    // Older browsers without overflow:clip — undo any programmatic scroll of a scene
    frame.addEventListener('scroll', e => {
      const t = e.target;
      if (t && t !== document && !t.classList?.contains('panel') && (t.scrollLeft || t.scrollTop)) { t.scrollLeft = 0; t.scrollTop = 0; }
    }, true);

    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(frame);
    else window.addEventListener('resize', layout);
  }

  // Debug/QA hook (harmless for guests)
  window.__lotus = { goTo, reveal: () => reveal(scenes[state.current]), state, scenes, buildIcs, sound: Sound };

  boot();
})();
