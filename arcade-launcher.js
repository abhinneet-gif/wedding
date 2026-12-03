/* =====================================================================
   Shaadi Ke Khiladi — invitation launcher
   ---------------------------------------------------------------------
   Adds a way into the wedding games on every invitation screen:
     • a glowing "Khelo" badge under the music button (all 6 screens)
     • a small teaser bubble that changes with each screen
     • a "Play the … games" button inside each ceremony card
     • an extra entry in the desktop ceremony list
   It only adds elements. Nothing in the invitation is hidden, moved or
   blocked, and guests never have to play to read any details.

   To use: put this file next to index.html and add, after app.js:
       <script src="arcade-launcher.js"></script>
   ===================================================================== */
(function () {
  'use strict';
  if (window.__skkLauncher) return;
  window.__skkLauncher = true;

  var ARCADE = 'shaadi-ke-khiladi.html';

  /* Which arcade chapter each invitation screen opens, and what it says */
  var SCREENS = {
    'welcome':    { route: 'home',            label: 'Play the wedding games',  games: '14 games · 7 chapters',
                    tease: '14 shaadi games are waiting for you. Rasmein bhi. Masti bhi. Muqabla bhi.' },
    'bhaat':      { route: 'chapter-bhaat',   label: 'Play the Bhaat games',    games: 'Bhaat Ka Pahaad · Shagun Shuffle',
                    tease: 'How high can you stack the Bhaat Ka Pahaad?' },
    'teeka-godh': { route: 'chapter-teeka',   label: 'Play the Teeka games',    games: 'Teeka Trouble · Rishtedaar Express',
                    tease: 'Quick! Put the teeka on the groom, not the cousin.' },
    'mehendi':    { route: 'chapter-mehendi', label: 'Play the Mehendi games',  games: 'Mehendi Connections · Mehendi Mandala',
                    tease: 'Can you complete every mehendi pattern?' },
    'wedding':    { route: 'chapter-wedding', label: 'Play the Wedding games',  games: 'Jaimala Joust · The Great Joota Heist · Baraat Blockbuster',
                    tease: 'The Great Joota Heist is on. Can you find the mojari?' },
    'blessings':  { route: 'home',            label: 'Play Shaadi Ke Khiladi',  games: 'Win all 14 petals for the couple’s lotus',
                    tease: 'Collect all 14 petals and bloom the couple’s lotus.' }
  };

  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var href = function (route) { return ARCADE + '#' + route; };

  /* ---------- icon: a lotus inside a game-controller outline ---------- */
  var ICON =
    '<svg viewBox="0 0 48 48" aria-hidden="true">' +
      '<path d="M10 17h28c5 0 8 4 8.6 9.6l1 8.2c.5 4-2.3 6.7-5.4 6.2-2.2-.3-3.4-1.8-4.8-3.8L34 33H14l-3.4 4.2c-1.4 2-2.6 3.5-4.8 3.8-3.1.5-5.9-2.2-5.4-6.2l1-8.2C2 21 5 17 10 17z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M11 22v7M7.5 25.5h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="35" cy="23.5" r="1.8" fill="currentColor"/><circle cx="39" cy="27.5" r="1.8" fill="currentColor"/>' +
      '<g class="skkl-lotus" fill="currentColor">' +
        '<path d="M24 29c-2.6-2.4-2.6-6.6 0-10 2.6 3.4 2.6 7.6 0 10z"/>' +
        '<path d="M24 29c-3.4.2-6-1.8-6.8-4.8 3.2-.2 5.8 1.8 6.8 4.8z" opacity=".75"/>' +
        '<path d="M24 29c3.4.2 6-1.8 6.8-4.8-3.2-.2-5.8 1.8-6.8 4.8z" opacity=".75"/>' +
      '</g>' +
      '<path d="M24 11V5M19 7l2 3M29 7l-2 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="skkl-rays"/>' +
    '</svg>';

  var SMALL_ICON =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 17h28c5 0 8 4 8.6 9.6l1 8.2c.5 4-2.3 6.7-5.4 6.2-2.2-.3-3.4-1.8-4.8-3.8L34 33H14l-3.4 4.2c-1.4 2-2.6 3.5-4.8 3.8-3.1.5-5.9-2.2-5.4-6.2l1-8.2C2 21 5 17 10 17z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M11 22v7M7.5 25.5h7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M24 29c-2.6-2.4-2.6-6.6 0-10 2.6 3.4 2.6 7.6 0 10z" fill="currentColor"/><circle cx="35" cy="23.5" r="2.2" fill="currentColor"/><circle cx="39" cy="27.5" r="2.2" fill="currentColor"/></svg>';

  /* ------------------------------ styles ------------------------------ */
  var css = [
    /* floating badge */
    '.skkl-badge{position:absolute;z-index:11;right:12px;top:calc(var(--safe-t,0px) + 60px);width:58px;display:flex;flex-direction:column;align-items:center;gap:5px;text-decoration:none;-webkit-tap-highlight-color:transparent;outline:none}',
    '.skkl-orb{position:relative;width:52px;height:52px;border-radius:50%;display:grid;place-items:center}',
    '.skkl-orb::before{content:"";position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from 0deg,#E4BE72,#fff3cf,#C9433A,#E4BE72,#F6E2B3,#B0306A,#E4BE72);animation:skkl-spin 4.5s linear infinite}',
    '.skkl-orb::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 28%,#2a6a5f,#123C36 62%,#0b2724);box-shadow:inset 0 0 0 1px rgba(255,236,190,.5),inset 0 -6px 14px rgba(0,0,0,.35)}',
    '.skkl-orb svg{position:relative;z-index:1;width:32px;height:32px;color:#F3D99E;filter:drop-shadow(0 0 6px rgba(255,214,140,.55))}',
    '.skkl-halo{position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(243,217,158,.75);animation:skkl-ping 2.6s cubic-bezier(.2,.7,.3,1) infinite;pointer-events:none}',
    '.skkl-halo.b{animation-delay:1.3s}',
    '.skkl-spark{position:absolute;z-index:2;width:8px;height:8px;left:50%;top:50%;margin:-4px;animation:skkl-orbit 3.2s linear infinite;pointer-events:none}',
    '.skkl-spark::before{content:"";display:block;width:8px;height:8px;background:#fff6dc;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);box-shadow:0 0 8px #fff;transform:translateY(-31px)}',
    '.skkl-count{position:absolute;z-index:3;top:-4px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#C9433A;color:#fff;font:700 11px/20px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;box-shadow:0 0 0 2px #FFF8E9,0 2px 6px rgba(0,0,0,.35)}',
    '.skkl-label{padding:3px 9px;border-radius:999px;background:linear-gradient(180deg,#F6E2B3,#E4BE72);color:#123C36;font:800 10px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.14em;text-transform:uppercase;box-shadow:0 3px 10px rgba(8,30,27,.4);white-space:nowrap}',
    '.skkl-orb svg .skkl-lotus{transform-origin:24px 29px;animation:skkl-bloom 2.6s ease-in-out infinite}',
    '.skkl-orb svg .skkl-rays{animation:skkl-rays 2.6s ease-in-out infinite}',
    '.skkl-badge{animation:skkl-bob 3.4s ease-in-out infinite}',
    '.skkl-badge:hover .skkl-orb,.skkl-badge:focus-visible .skkl-orb{transform:scale(1.08)}',
    '.skkl-badge:focus-visible .skkl-label{outline:2px solid #fff;outline-offset:2px}',
    '.skkl-orb{transition:transform .25s}',
    '.skkl-badge.is-new .skkl-orb{animation:skkl-wiggle 1.1s ease-in-out 2.4s 2}',
    /* teaser bubble */
    '.skkl-tease{position:absolute;z-index:11;right:80px;top:calc(var(--safe-t,0px) + 64px);max-width:min(230px,62%);padding:11px 30px 11px 13px;border-radius:16px 4px 16px 16px;background:rgba(255,248,233,.96);color:#123C36;border:1px solid rgba(228,190,114,.9);box-shadow:0 12px 30px -8px rgba(8,26,23,.55);font:500 13px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:left;opacity:0;transform:translateX(10px) scale(.94);transform-origin:100% 0;transition:opacity .35s,transform .35s cubic-bezier(.2,.9,.3,1.3);pointer-events:none}',
    '.skkl-tease.on{opacity:1;transform:none;pointer-events:auto}',
    '.skkl-tease b{display:block;font:800 10px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9B6A12;margin-bottom:3px}',
    '.skkl-tease a{color:inherit;text-decoration:none}',
    '.skkl-tease a::after{content:" Tap to play \\2192";font-weight:700;color:#C9433A;white-space:nowrap}',
    '.skkl-x{position:absolute;top:4px;right:4px;width:26px;height:26px;border:0;border-radius:50%;background:transparent;color:#5a6f6a;font:400 18px/26px system-ui,sans-serif;cursor:pointer}',
    '.skkl-x:hover{background:rgba(18,60,54,.08)}',
    /* button inside ceremony cards */
    '.skkl-play{display:flex !important;align-items:center;gap:11px;margin:16px auto 2px !important;max-width:330px;padding:10px 14px 10px 10px;border-radius:16px;text-decoration:none;text-align:left;color:#FFF8E9;background:linear-gradient(135deg,#1c5a50,#123C36 60%,#0f302b);border:1px solid #E4BE72;box-shadow:0 6px 18px -6px rgba(8,30,27,.55),inset 0 0 0 1px rgba(255,236,190,.15);position:relative;overflow:hidden}',
    '.skkl-play::after{content:"";position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,240,200,.35),transparent);transform:skewX(-18deg);animation:skkl-shine 3.8s ease-in-out infinite}',
    '.skkl-play .skkl-ic{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#F6E2B3,#E4BE72);color:#123C36}',
    '.skkl-play .skkl-ic svg{width:24px;height:24px}',
    '.skkl-play .skkl-t{display:block;font:700 14px/1.25 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '.skkl-play .skkl-s{display:block;margin-top:2px;font:500 11.5px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#F3D99E}',
    '.skkl-play .skkl-go{margin-left:auto;flex:none;font:700 18px/1 system-ui,sans-serif;color:#F3D99E}',
    '.skkl-play:hover{filter:brightness(1.08)}',
    '.skkl-play:focus-visible{outline:2px solid #C9433A;outline-offset:3px}',
    /* desktop side list */
    '.skkl-side{display:grid;grid-template-columns:34px 1fr;align-items:center;gap:4px 14px;width:100%;margin-top:14px;padding:12px 14px 12px 10px;border:1px solid rgba(228,190,114,.55);border-radius:14px;text-decoration:none;background:linear-gradient(135deg,rgba(228,190,114,.16),rgba(228,190,114,.04))}',
    '.skkl-side:hover{background:rgba(228,190,114,.2)}',
    '.skkl-side .skkl-sic{grid-row:span 2;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#E4BE72;color:#123C36}',
    '.skkl-side .skkl-sic svg{width:21px;height:21px}',
    '.skkl-side .skkl-sn{font:500 19px/1.2 var(--serif,Georgia,serif);color:var(--ivory,#FFF8E9)}',
    '.skkl-side .skkl-sd{font:600 11px/1.4 var(--sans,system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--gold-soft,#F3D99E)}',
    /* motion */
    '@keyframes skkl-spin{to{transform:rotate(360deg)}}',
    '@keyframes skkl-orbit{to{transform:rotate(360deg)}}',
    '@keyframes skkl-ping{0%{transform:scale(.85);opacity:.9}80%,100%{transform:scale(1.45);opacity:0}}',
    '@keyframes skkl-bloom{0%,100%{transform:scale(.88)}50%{transform:scale(1.12)}}',
    '@keyframes skkl-rays{0%,100%{opacity:.2}50%{opacity:1}}',
    '@keyframes skkl-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
    '@keyframes skkl-wiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg) scale(1.1)}40%{transform:rotate(12deg) scale(1.1)}60%{transform:rotate(-8deg)}80%{transform:rotate(5deg)}}',
    '@keyframes skkl-shine{0%,55%{left:-60%}100%{left:130%}}',
    '@media (prefers-reduced-motion:reduce){.skkl-badge,.skkl-badge *,.skkl-badge *::before,.skkl-play::after{animation:none !important}.skkl-tease{transition:opacity .2s}}',
    '@media (max-height:620px){.skkl-badge{top:calc(var(--safe-t,0px) + 54px);transform:scale(.88);transform-origin:100% 0}.skkl-tease{top:calc(var(--safe-t,0px) + 56px)}}'
  ].join('\n');

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }

  function currentScreen() {
    var id = (location.hash || '').replace('#', '');
    if (SCREENS[id]) return id;
    var on = document.querySelector('.scene.is-current, .scene[aria-hidden="false"]');
    if (on && on.id) return on.id.replace('scene-', '');
    return 'welcome';
  }

  /* ---------------------------- badge + teaser ---------------------------- */
  var badge, tease, teaseLink, teaseTimer, shown = 0, lastShown = 0;
  var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  function buildBadge(frame) {
    badge = el('a', { class: 'skkl-badge is-new', href: href('home'),
      'aria-label': 'Shaadi Ke Khiladi: play 14 wedding games (optional)' },
      '<span class="skkl-orb"><span class="skkl-halo"></span><span class="skkl-halo b"></span>' + ICON +
      '<span class="skkl-spark"></span><span class="skkl-count" aria-hidden="true">14</span></span>' +
      '<span class="skkl-label" aria-hidden="true">Khelo</span>');
    badge.addEventListener('click', function () {
      var id = currentScreen();
      if (SCREENS[id]) badge.href = href(SCREENS[id].route);
    });
    frame.appendChild(badge);

    tease = el('div', { class: 'skkl-tease', role: 'status', 'aria-live': 'polite' });
    teaseLink = el('a', { href: href('home') });
    var x = el('button', { class: 'skkl-x', type: 'button', 'aria-label': 'Close games tip' }, '&times;');
    x.addEventListener('click', function () { hideTease(); SS.set('skkl-tease-off', '1'); });
    tease.appendChild(teaseLink); tease.appendChild(x);
    frame.appendChild(tease);
  }

  function showTease(id) {
    if (!tease || SS.get('skkl-tease-off')) return;
    var now = Date.now();
    if (shown >= 4 || now - lastShown < 22000) return;
    var s = SCREENS[id] || SCREENS.welcome;
    teaseLink.href = href(s.route);
    teaseLink.innerHTML = '<b>Shaadi Ke Khiladi</b>' + s.tease;
    tease.classList.add('on');
    shown++; lastShown = now;
    clearTimeout(teaseTimer);
    teaseTimer = setTimeout(hideTease, 7000);
  }
  function hideTease() { if (tease) tease.classList.remove('on'); }

  /* ---------------------- buttons inside ceremony cards ---------------------- */
  function addPanelButtons() {
    Object.keys(SCREENS).forEach(function (id) {
      var scene = document.getElementById('scene-' + id);
      var panel = scene && scene.querySelector('.panel');
      if (!panel || panel.querySelector('.skkl-play')) return;
      var s = SCREENS[id];
      var a = el('a', { class: 'skkl-play', href: href(s.route) },
        '<span class="skkl-ic">' + SMALL_ICON + '</span>' +
        '<span><span class="skkl-t">' + s.label + '</span><span class="skkl-s">' + s.games + '</span></span>' +
        '<span class="skkl-go" aria-hidden="true">&rsaquo;</span>');
      a.setAttribute('aria-label', s.label + ' (optional): ' + s.games);
      panel.appendChild(a);
    });
  }

  /* ---------------------------- desktop side list ---------------------------- */
  function addSideEntry() {
    var list = document.getElementById('ceremony-list');
    if (!list || !list.children.length || document.querySelector('.skkl-side')) return;
    var a = el('a', { class: 'skkl-side', href: href('home') },
      '<span class="skkl-sic">' + SMALL_ICON + '</span>' +
      '<span class="skkl-sn">Shaadi Ke Khiladi</span>' +
      '<span class="skkl-sd">14 wedding games · play for petals</span>');
    list.parentNode.insertBefore(a, list.nextSibling);
  }

  /* --------------------------------- start --------------------------------- */
  function init() {
    var frame = document.getElementById('frame') || document.querySelector('.frame') || document.body;
    var style = el('style', { id: 'skkl-css' }); style.textContent = css;
    document.head.appendChild(style);
    buildBadge(frame);

    var tries = 0;
    (function waitForScenes() {
      addPanelButtons(); addSideEntry();
      if (document.querySelectorAll('.skkl-play').length < 6 && tries++ < 60) setTimeout(waitForScenes, 250);
    })();

    // First teaser after the opening has settled, then one per screen change (rate-limited)
    setTimeout(function () { showTease(currentScreen()); }, reduced ? 2500 : 4200);
    window.addEventListener('hashchange', function () {
      hideTease();
      setTimeout(function () { showTease(currentScreen()); }, 2200);
    });
    setTimeout(function () { badge && badge.classList.remove('is-new'); }, 6000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
