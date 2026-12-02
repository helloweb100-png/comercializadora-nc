/* =========================================================
   Comercializadora NC — script.js
   Cargador · revelados a prueba de fallos · scrub suavizado
   molécula 3D (canvas) · liofilización · configurador · WhatsApp
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Configuración (única fuente del número) ---------- */
  const WA = '523320984780';            // WhatsApp con lada país. Vacío = se ocultan botones y formulario.
  const ENLACE_COMPRA_WEB = '';         // Si algún día hay tienda web, los botones del catálogo van allí.

  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeO = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const waLink = txt => `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;

  if (!RM) doc.classList.add('pin-on');

  /* ---------- WhatsApp ---------- */
  function applyWA(el) {
    const msg = el.dataset.waMsg || 'Hola, quiero información de Comercializadora NC.';
    const enCatalogo = el.closest('.tile') || el.id === 'cfgCta';
    if (el.dataset.buy) { el.href = el.dataset.buy; }   // enlace de pago directo (Stripe) del cliente
    else if (ENLACE_COMPRA_WEB && enCatalogo) { el.href = ENLACE_COMPRA_WEB; }
    else { el.href = waLink(msg); }
    el.target = '_blank';
    el.rel = 'noopener';
  }
  if (!WA) { doc.classList.add('no-wa'); }
  else { $$('[data-wa]').forEach(applyWA); }

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  const ldBar = $('#ldBar'), ldPct = $('#ldPct'), ldTxt = $('#ldTxt');
  const LD_STATES = ['DISOLVIENDO', 'CONGELANDO', 'SUBLIMANDO', 'LISTO'];
  let loaded = document.readyState === 'complete';
  addEventListener('load', () => { loaded = true; });
  const t0 = performance.now();
  let exited = false;

  function exitLoader() {
    if (exited) return; exited = true;
    if (ldBar) ldBar.style.transform = 'scaleX(1)';
    if (ldPct) ldPct.textContent = '100';
    if (ldTxt) ldTxt.textContent = 'LISTO';
    if (loader) {
      loader.classList.add('out');
      setTimeout(() => { loader.classList.add('gone'); }, RM ? 450 : 800);
    }
    setTimeout(() => doc.classList.add('ready'), RM ? 50 : 350);
  }
  function loaderTick() {
    if (exited) return;
    const t = performance.now() - t0;
    const base = RM ? 380 : 1500;
    const pct = clamp(t / base) * (loaded ? 1 : .94);
    if (ldBar) ldBar.style.transform = `scaleX(${pct})`;
    if (ldPct) ldPct.textContent = Math.round(pct * 100);
    if (ldTxt) ldTxt.textContent = LD_STATES[Math.min(3, Math.floor(pct * 3.99))];
    if ((t >= base && loaded) || t >= 2200) exitLoader(); else requestAnimationFrame(loaderTick);
  }
  requestAnimationFrame(loaderTick);
  setTimeout(exitLoader, 2300);             // por si rAF se pausa en segundo plano
  setTimeout(() => doc.classList.add('ready'), 3000);

  /* ---------- Revelados con respaldo geométrico ---------- */
  const revealEls = $$('[data-reveal]');
  function onReveal(el) {
    $$('[data-count]', el).forEach(runCount);
    if (el.hasAttribute('data-tilt') || el.hasAttribute('data-mag')) {
      setTimeout(() => { el.style.transition = 'transform .3s ease-out, background .3s, color .3s'; }, 1500);
    }
  }
  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    el.style.animation = 'none';
    onReveal(el);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }),
      { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  }
  function sweep(far) {
    const vh = innerHeight;
    revealEls.forEach(el => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * (far ? 2 : .94)) show(el);
    });
  }
  setTimeout(() => sweep(false), 2000);
  setTimeout(() => sweep(true), 5000);

  /* ---------- Contadores ---------- */
  function runCount(el) {
    if (el._counted) return; el._counted = true;
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    if (RM || isNaN(end)) { el.textContent = end.toFixed(dec); return; }
    const t = performance.now(), dur = 1600;
    el.textContent = (0).toFixed(dec);
    (function step(now) {
      const k = clamp((now - t) / dur);
      el.textContent = (end * easeO(k)).toFixed(dec);
      if (k < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
    })(t);
    setTimeout(() => { el.textContent = end.toFixed(dec); }, dur + 400);
  }

  /* ---------- Header, menú, scrollspy ---------- */
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    doc.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', !open);
    if (open) hdr.classList.remove('hide');
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const nav = $('#nav'), navLinks = $$('a', nav);
  const spy = navLinks.map(a => ({ a, s: $(a.getAttribute('href')) })).filter(o => o.s);
  function moveInd(a) {
    if (!a) { nav.style.setProperty('--o', 0); return; }
    nav.style.setProperty('--x', a.offsetLeft + 'px');
    nav.style.setProperty('--w', a.offsetWidth + 'px');
    nav.style.setProperty('--o', 1);
  }
  let activeA = null;
  function updateSpy() {
    const line = innerHeight * .35; let cur = null;
    spy.forEach(o => { const r = o.s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) cur = o.a; });
    if (cur !== activeA) {
      navLinks.forEach(a => { a.classList.toggle('on', a === cur); if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      activeA = cur; moveInd(cur);
    }
  }

  /* ---------- Bucle de scroll ---------- */
  const heroEl = $('#inicio');
  let lastY = scrollY, vel = 0, hp = 0, sTick = false;
  const molHero = { boost: 1 };
  function onScrollWork() {
    sTick = false;
    const y = scrollY;
    const max = Math.max(1, doc.scrollHeight - innerHeight);
    doc.style.setProperty('--page-p', clamp(y / max).toFixed(4));
    if (!menu.classList.contains('open')) {
      if (y > 200 && y > lastY + 4) hdr.classList.add('hide');
      else if (y < lastY - 4 || y < 120) hdr.classList.remove('hide');
    }
    vel = lerp(vel, Math.abs(y - lastY), .3);
    lastY = y;
    updateSpy();
    sweep(false);
    wake();
  }
  function requestScrollWork() { if (!sTick) { sTick = true; requestAnimationFrame(onScrollWork); } }
  addEventListener('scroll', requestScrollWork, { passive: true });
  addEventListener('resize', () => { requestScrollWork(); moveInd(activeA); placeInd(); buildRoute(); });

  /* ---------- Scrub suavizado (un único bucle rAF) ---------- */
  const scrubs = $$('[data-scrub]').map(el => ({ el, type: el.dataset.scrub, cur: 0, last: -1, init: false }));
  const act = { steps: $$('#steps .step'), ticks: $$('.ticks i'), items: $$('#molsvg [data-s]'), step: -1 };
  const lioUI = { stg: $$('#stages .stg'), pct: $('#lioPct'), end: $('#lioEnd'), stop: $('#vstop'), frost: $('#frost'), label: $('#vlabel'), sheen: $('#sheen'), idx: -1 };
  const words = [];
  const wordsEl = $('[data-words]');
  if (wordsEl) {
    const txt = wordsEl.textContent.trim();
    wordsEl.setAttribute('aria-label', txt);
    wordsEl.textContent = '';
    txt.split(/\s+/).forEach((w, i, arr) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
      wordsEl.appendChild(s); words.push(s);
      if (i < arr.length - 1) wordsEl.appendChild(document.createTextNode(' '));
    });
  }
  const routeEl = $('#route'), rbase = $('#rbase'), rfill = $('#rfill'), rmark = $('#rmark'), rdots = $('#rdots');
  let rLen = 0, rStops = [], rDotEls = [];
  const stations = $$('.est__i');

  function buildRoute() {
    if (!rbase || !rbase.getTotalLength) return;
    rLen = rbase.getTotalLength();
    rfill.style.strokeDasharray = '1';
    if (!rStops.length || rDotEls.length === 0) {
      // estaciones: puntos del trazo más cercanos al centro de cada tarjeta (1200/4)
      const xs = [150, 450, 750, 1050]; rStops = []; rdots.textContent = ''; rDotEls = [];
      xs.forEach((x, i) => {
        let best = 0, bd = 1e9;
        for (let k = 0; k <= 400; k++) { const p = rbase.getPointAtLength(rLen * k / 400); const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = k / 400; } }
        if (i === 0) best = 0;
        rStops.push(best);
        const pt = rbase.getPointAtLength(rLen * best);
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', 10);
        c.setAttribute('fill', '#F5F3F9'); c.setAttribute('stroke', '#5A5368'); c.setAttribute('stroke-width', 2.5);
        rdots.appendChild(c); rDotEls.push(c);
      });
    }
  }
  buildRoute();

  function stationsAt(p) {
    const wide = innerWidth >= 900;
    stations.forEach((st, i) => {
      const th = wide ? rStops[i] : (i === 0 ? 0 : (i + .5) / 4 - .06);
      const on = p >= (th || 0) - .005;
      st.classList.toggle('on', on);
      if (wide && rDotEls[i]) {
        rDotEls[i].setAttribute('fill', on ? '#120E1B' : '#F5F3F9');
        rDotEls[i].setAttribute('stroke', on ? '#ffffff' : '#5A5368');
      }
    });
  }

  const handlers = {
    act(p) {
      const step = Math.min(3, Math.floor(p * 4));
      if (step === act.step) return; act.step = step;
      act.steps.forEach((s, i) => s.classList.toggle('on', i === step));
      act.ticks.forEach((t, i) => t.classList.toggle('on', i <= step));
      act.items.forEach(it => {
        const s = +it.dataset.s;
        it.classList.toggle('on', s <= step + 1);
        it.classList.toggle('cur', s === step + 1);
      });
    },
    lio(p) {
      lio.p = p;
      const idx = p < .25 ? 0 : p < .5 ? 1 : p < .8 ? 2 : 3;
      if (idx !== lioUI.idx) {
        lioUI.idx = idx;
        lioUI.stg.forEach((s, i) => s.classList.toggle('on', i === idx));
      }
      if (lioUI.pct) lioUI.pct.textContent = Math.round(p * 100);
      if (lioUI.end) lioUI.end.classList.toggle('on', p > .82);
      const fr = clamp((p - .25) / .25) * (p < .5 ? 1 : 1 - clamp((p - .5) / .3));
      lioUI.frost && lioUI.frost.setAttribute('opacity', (.3 * fr).toFixed(3));
      const sp = easeO(clamp((p - .8) / .1));
      lioUI.stop && lioUI.stop.setAttribute('transform', `translate(0 ${(-64 * (1 - sp)).toFixed(1)})`);
      lioUI.label && lioUI.label.setAttribute('opacity', clamp((p - .86) / .08).toFixed(3));
    },
    free() {},
    words(p) {
      const n = words.length;
      words.forEach((w, i) => {
        const local = clamp((p - (i / n) * .85) / .15);
        w.style.opacity = (.18 + .82 * local).toFixed(3);
      });
    },
    route(p) {
      if (rLen) {
        const L = rLen * p;
        rfill.style.strokeDashoffset = (1 - p).toFixed(4);
        if (innerWidth >= 900) {
          const pt = rbase.getPointAtLength(L);
          rmark.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
        }
      }
      stationsAt(p);
    }
  };

  function targetP(s) {
    if (RM) return 1;
    const r = s.el.getBoundingClientRect(), vh = innerHeight;
    if (s.type === 'route') {
      const rr = routeEl.getBoundingClientRect();
      return clamp((vh * .82 - rr.top) / (rr.height * .75 + vh * .1));
    }
    const span = r.height - vh;
    if (doc.classList.contains('pin-on') && span > 120) return clamp(-r.top / span);
    if (s.type === 'act' || s.type === 'lio') return 1;
    if (s.type === 'words') return clamp((vh * .9 - r.top) / (r.height * .6 + vh * .3));
    return clamp((vh * .9 - r.top) / (r.height * .9 + vh * .1));
  }

  let awake = false, rafMain = 0, idleSince = 0;
  function wake() { idleSince = performance.now(); if (!rafMain) rafMain = requestAnimationFrame(frame); }
  function frame(now) {
    rafMain = 0;
    let moving = false;
    // hero
    if (heroEl) {
      const h = heroEl.offsetHeight || 1;
      const tgt = RM ? 0 : clamp(scrollY / (h * .9));
      hp = Math.abs(tgt - hp) < .0008 ? tgt : hp + (tgt - hp) * .12;
      if (Math.abs(tgt - hp) > .0008) moving = true;
      heroEl.style.setProperty('--hp', hp.toFixed(4));
      molHero.boost = 1 + hp * 2.5 + clamp(vel * .06, 0, 3);
    }
    for (const s of scrubs) {
      const t = targetP(s);
      if (!s.init) { s.cur = t; s.init = true; s.last = -1; }
      else { s.cur = Math.abs(t - s.cur) < .0006 ? t : s.cur + (t - s.cur) * .085; }
      if (Math.abs(t - s.cur) > .0006) moving = true;
      if (Math.abs(s.cur - s.last) > 1e-4 || s.last < 0) {
        s.last = s.cur;
        s.el.style.setProperty('--p', s.cur.toFixed(4));
        handlers[s.type] && handlers[s.type](s.cur, s);
      }
    }
    vel *= .9;
    if (moving || vel > .2 || performance.now() - idleSince < 250) rafMain = requestAnimationFrame(frame);
  }

  /* ---------- Molécula 3D (canvas) ---------- */
  function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const PAL = ['#7F95FF', '#6FE3F5', '#6FE0B6', '#F8DE96', '#FF9BBB', '#C58AD3'];
  function sprite(color) {
    const c = document.createElement('canvas'); c.width = c.height = 48;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, '#fff'); gr.addColorStop(.18, color); gr.addColorStop(.45, color + 'aa'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.beginPath(); g.arc(24, 24, 24, 0, 7); g.fill(); return c;
  }
  const SPR = PAL.map(sprite);

  function makeMol(canvas, o) {
    if (!canvas || !canvas.getContext) return null;
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    const rand = rng(o.seed || 7);
    const n = innerWidth < 700 ? o.nM : o.n;
    const pts = [], ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, c: i % 6, s: .6 + rand() * .8, X: 0, Y: 0, Z: 0, f: 1 });
    }
    const thr = 1.55 * Math.sqrt(4 * Math.PI / n), links = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, dz = pts[i].z - pts[j].z;
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) < thr) links.push([i, j]);
    }
    const order = pts.map((_, i) => i);
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 0, ay = 0, ax = 0, vis = false, raf = 0, last = 0, lastP = 0;
    const m = { tx: 0, boost: 1, pulses: [] };
    const bs = o.boostRef || m;

    function resize() {
      const r = canvas.getBoundingClientRect(); if (!r.width) return;
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const wide = W >= 1024;
      if (o.shift) { cx = W * (wide ? .68 : .5); cy = H * (wide ? .5 : .46); R = wide ? Math.min(W * .3, H * .46) : Math.min(W * .62, H * .4); }
      else { cx = W * .5; cy = H * .5; R = Math.min(W * .45, H * .46); }
      if (RM) draw(0);
    }
    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cA = Math.cos(ay), sA = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
      for (const p of pts) {
        const x1 = p.x * cA + p.z * sA, z1 = -p.x * sA + p.z * cA;
        const y2 = p.y * cX - z1 * sX, z2 = p.y * sX + z1 * cX;
        const f = 600 / (600 + z2 * R);
        p.X = cx + x1 * R * f; p.Y = cy + y2 * R * f; p.Z = z2; p.f = f;
      }
      ctx.lineWidth = 1;
      const cols = o.light ? ['200,150,255', '120,160,255'] : ['145,45,141', '43,68,255'];
      for (let k = 0; k < links.length; k++) {
        const a = pts[links[k][0]], b = pts[links[k][1]];
        const depth = (1 - (a.Z + b.Z) / 2) / 2;
        ctx.strokeStyle = `rgba(${cols[k & 1]},${((.07 + .28 * depth) * (o.alpha || 1)).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.X, a.Y); ctx.lineTo(b.X, b.Y); ctx.stroke();
      }
      if (!RM && t - lastP > 700 && links.length) { m.pulses.push({ l: links[(rand() * links.length) | 0], t0: t }); lastP = t; }
      m.pulses = m.pulses.filter(pl => t - pl.t0 < 1200);
      for (const pl of m.pulses) {
        const k = (t - pl.t0) / 1200, a = pts[pl.l[0]], b = pts[pl.l[1]];
        const x = lerp(a.X, b.X, k), y = lerp(a.Y, b.Y, k), s = 22 * Math.sin(k * Math.PI);
        ctx.globalAlpha = .95; ctx.drawImage(SPR[1], x - s / 2, y - s / 2, s, s);
      }
      order.sort((i, j) => pts[j].Z - pts[i].Z);
      for (const i of order) {
        const p = pts[i], depth = (1 - p.Z) / 2, sz = 15 * p.s * p.f * (o.size || 1);
        ctx.globalAlpha = clamp((.35 + .65 * depth) * (o.alpha || 1) * (o.light ? .8 : 1), 0, 1);
        ctx.drawImage(SPR[p.c], p.X - sz / 2, p.Y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      raf = 0; if (!vis || document.hidden) return;
      const dt = Math.min(50, t - last) || 16; last = t;
      ay += dt * .00013 * (bs.boost || 1);
      ax += (m.tx - ax) * .05;
      draw(t);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (RM || raf || !vis || document.hidden) return; last = performance.now(); raf = requestAnimationFrame(loop); }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas); else addEventListener('resize', resize);
    resize();
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; start(); }).observe(canvas);
    else { vis = true; start(); }
    document.addEventListener('visibilitychange', start);
    return m;
  }
  const molA = makeMol($('#mol'), { n: 84, nM: 38, shift: true, seed: 11, boostRef: molHero });
  const molB = makeMol($('#mol2'), { n: 54, nM: 26, light: true, alpha: .8, seed: 5, size: .9 });
  if (FINE) {
    addEventListener('pointermove', e => { if (molA) molA.tx = ((e.clientY / innerHeight) - .5) * .3; }, { passive: true });
  }

  /* ---------- Hero: ticker, tilt de la tarjeta ---------- */
  const tickEl = $('#tick');
  if (tickEl && !RM) {
    const words2 = ['TIRZEPATIDE', 'RETATRUTIDE', 'AGUA BACTERIOSTÁTICA', 'PLUMA REUSABLE', 'LIOFILIZACIÓN'];
    let ti = 0;
    setInterval(() => {
      if (document.hidden) return;
      ti = (ti + 1) % words2.length;
      const old = tickEl.lastElementChild; if (old) { old.className = 'out'; setTimeout(() => old.remove(), 700); }
      const s = document.createElement('span'); s.className = 'in'; s.textContent = words2[ti]; tickEl.appendChild(s);
    }, 2200);
  }
  const scene = $('#heroScene'), tilt = $('#tilt'), foil = $('.foil');
  if (scene && tilt && FINE && !RM) {
    scene.addEventListener('pointermove', e => {
      const r = scene.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (px * 18).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', (-py * 18).toFixed(2) + 'deg');
      if (foil) { foil.style.setProperty('--mx', ((px + .5) * 100).toFixed(1) + '%'); foil.style.setProperty('--my', ((py + .5) * 100).toFixed(1) + '%'); }
    });
    scene.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }

  /* ---------- Configurador de presentaciones ---------- */
  const pick = $('#pick');
  if (pick) {
    const btns = $$('button', pick), ind = $('#pickInd'), priceEl = $('#price'), wm = $('#wm'), cta = $('#cfgCta'), ctaT = $('#cfgCtaT');
    const fmt = n => Math.round(n).toLocaleString('es-MX');
    let curPrice = 1100, tw = 0;
    function tween(to) {
      if (RM) { priceEl.textContent = fmt(to); curPrice = to; return; }
      const from = curPrice, t = performance.now(), dur = 600; cancelAnimationFrame(tw);
      (function step(now) {
        const k = clamp((now - t) / dur); curPrice = lerp(from, to, easeO(k)); priceEl.textContent = fmt(curPrice);
        if (k < 1) tw = requestAnimationFrame(step); else { curPrice = to; priceEl.textContent = fmt(to); }
      })(t);
    }
    function placeIndNow() {
      const b = btns.find(x => x.getAttribute('aria-checked') === 'true') || btns[0];
      ind.style.setProperty('--x', b.offsetLeft + 'px'); ind.style.setProperty('--w', b.offsetWidth + 'px');
    }
    window.placeInd = placeIndNow;
    function select(b, focus) {
      btns.forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      placeIndNow();
      const mg = b.dataset.mg, price = +b.dataset.price;
      tween(price);
      if (wm) { wm.classList.add('swap'); setTimeout(() => { wm.textContent = mg + ' MG'; wm.classList.remove('swap'); }, RM ? 0 : 200); }
      if (ctaT) ctaT.textContent = `Quiero Tirzepatide de ${mg} mg`;
      if (cta) { cta.dataset.waMsg = `Hola, quiero Tirzepatide de ${mg} mg ($${fmt(price)} MXN). ¿Me ayudan con mi pedido?`; cta.dataset.buy = b.dataset.buy || ''; if (WA) applyWA(cta); }
      const sel = $('#f-mg'); if (sel) sel.value = mg;
      if (focus) b.focus();
    }
    btns.forEach((b, i) => {
      b.tabIndex = i === 0 ? 0 : -1;
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + btns.length) % btns.length;
        if (j !== null) { e.preventDefault(); select(btns[j], true); }
      });
    });
    placeIndNow();
    document.fonts && document.fonts.ready.then(placeIndNow);
    addEventListener('load', placeIndNow);
    // el precio cuenta al primer reveal
    const cfg = $('#cfg');
    if (cfg && 'IntersectionObserver' in window && !RM) {
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); curPrice = 0; tween(1100); } }, { threshold: .25 });
      o.observe(cfg);
    }
  }
  function placeInd() { if (window.placeInd) window.placeInd(); }

  /* ---------- Tilt, spotlight, magnético ---------- */
  if (FINE && !RM) {
    $$('[data-tilt]').forEach(el => {
      const max = +el.dataset.tilt || 6;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((px - .5) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - py) * max * 2).toFixed(2) + 'deg');
        el.style.setProperty('--sx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--sy', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    });
    $$('[data-mag]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.setProperty('--bx', clamp(dx * 16, -8, 8).toFixed(1) + 'px'); el.style.setProperty('--by', clamp(dy * 16, -8, 8).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
    });
    const distSec = $('.dist'), distVis = $('#distVis');
    if (distSec && distVis) {
      distSec.addEventListener('pointermove', e => {
        const r = distSec.getBoundingClientRect();
        distVis.style.setProperty('--ty', (((e.clientX - r.left) / r.width - .5) * 24).toFixed(1) + 'deg');
        distVis.style.setProperty('--tx', ((.5 - (e.clientY - r.top) / r.height) * 18).toFixed(1) + 'deg');
      });
    }
  }

  /* ---------- Hotspots ---------- */
  const hots = $$('.hot'), cap = $('#hotcap');
  if (hots.length) {
    let hi = 0, userSet = false, hVisible = false;
    const setHot = (i, byUser) => {
      if (byUser) userSet = true;
      hi = i;
      hots.forEach((h, k) => h.classList.toggle('on', k === i));
      if (cap) cap.textContent = hots[i].dataset.t;
    };
    hots.forEach((h, i) => {
      h.addEventListener('click', () => setHot(i, true));
      h.addEventListener('mouseenter', () => setHot(i, true));
      h.addEventListener('focus', () => setHot(i, true));
    });
    const specPh = $('#specPh');
    if (specPh && 'IntersectionObserver' in window) new IntersectionObserver(es => { hVisible = es[0].isIntersecting; }).observe(specPh);
    if (!RM) setInterval(() => { if (!userSet && hVisible && !document.hidden) setHot((hi + 1) % hots.length); }, 3200);
  }

  /* ---------- FAQ ---------- */
  const faqItems = $$('.faq__i');
  faqItems.forEach(item => {
    const b = $('button', item);
    b.addEventListener('click', () => {
      const open = !item.classList.contains('open');
      faqItems.forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#form');
  if (form) {
    const fInt = $('#f-int'), fMgBox = $('#fMg'), fNom = $('#f-nom'), eNom = $('#e-nom');
    const syncMg = () => { fMgBox.hidden = fInt.value !== 'Tirzepatide'; };
    fInt.addEventListener('change', syncMg); syncMg();
    fNom.addEventListener('input', () => { fNom.parentElement.classList.remove('bad'); eNom.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WA) return;
      const nombre = fNom.value.trim();
      if (!nombre) { fNom.parentElement.classList.add('bad'); eNom.textContent = 'Escribe tu nombre para continuar.'; fNom.focus(); return; }
      const interes = fInt.value, mg = fInt.value === 'Tirzepatide' ? $('#f-mg').value : '';
      const ciudad = $('#f-ciu').value.trim(), nota = $('#f-nota').value.trim();
      let msg = `Hola, soy ${nombre}. Quiero ${interes}${mg ? ` de ${mg} mg` : ''}.`;
      if (ciudad) msg += ` Mi envío sería a ${ciudad}.`;
      if (nota) msg += ` ${nota}`;
      const w = window.open(waLink(msg), '_blank', 'noopener');
      if (!w) location.href = waLink(msg);
    });
  }

  /* ---------- WhatsApp flotante ---------- */
  const bub = $('#waBub');
  if (bub && WA) {
    setTimeout(() => { bub.classList.add('show'); setTimeout(() => bub.classList.remove('show'), 4000); }, 6000 + 1500);
  }
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io2 = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      doc.classList.toggle('at-end', seen.size > 0);
    }, { threshold: .15 });
    [$('#contacto'), $('.foot')].forEach(el => el && io2.observe(el));
  }

  /* ---------- Liofilización: canvas de partículas ---------- */
  const lioC = $('#lioc');
  const lio = { p: 0 };
  (function initLio() {
    if (!lioC || !lioC.getContext) return;
    const ctx = lioC.getContext('2d'); if (!ctx) return;
    const VW = 280, VH = 520, rand = rng(23), N = 120;
    const IN = { x0: 56, x1: 224, y0: 100, y1: 478 }, IH = IN.y1 - IN.y0;
    const top = IN.y1 - .78 * IH;
    const P = [];
    for (let i = 0; i < N; i++) {
      const row = Math.floor(i / 12), col = i % 12;
      const stay = i % 4 === 0;
      const bx = IN.x0 + 7 + col * 14 + (row % 2 ? 7 : 0), by = 470 - row * 26;
      P.push({
        ax: IN.x0 + 6 + rand() * 156, ay: top + 8 + rand() * (472 - top - 8),
        bx: Math.min(bx, IN.x1 - 4), by,
        cx: stay ? 62 + rand() * 156 : clamp(bx + (rand() - .5) * 60, 62, 218),
        cy: stay ? 438 + rand() * 36 : 112 + rand() * 50,
        stay, ph1: rand() * 6.28, ph2: rand() * 6.28, r: 2 + rand() * 1.8, k: i % 2
      });
    }
    let W = 0, H = 0, dpr = 1, vis = false, raf = 0;
    function resize() {
      const r = lioC.getBoundingClientRect(); if (!r.width) return;
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      lioC.width = Math.round(W * dpr); lioC.height = Math.round(H * dpr);
      if (RM) draw(1, 0);
    }
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
    const rgba = c => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3].toFixed(3)})`;
    function rr(c, x, y, w, h, r) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - r);
      c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
      c.quadraticCurveTo(x, y + h, x, y + h - r); c.closePath();
    }
    function draw(p, t) {
      if (!W) return;
      ctx.setTransform(dpr * W / VW, 0, 0, dpr * H / VH, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      const f = easeIO(clamp((p - .25) / .25)), c = clamp((p - .5) / .3);
      const level = p < .5 ? .78 : p < .8 ? lerp(.78, .12, easeIO(c)) : .12;
      ctx.save(); rr(ctx, IN.x0, IN.y0, IN.x1 - IN.x0, IH, 30); ctx.clip();
      let col = mix([43, 100, 255, .30], [214, 238, 255, .30], f);
      col = mix(col, [231, 210, 240, .6], easeO(c));
      ctx.fillStyle = rgba(col);
      const ly = IN.y1 - level * IH; ctx.fillRect(IN.x0, ly, IN.x1 - IN.x0, IN.y1 - ly);
      if (p < .8) { ctx.strokeStyle = `rgba(255,255,255,${(.4 * (1 - c)).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(IN.x0, ly); ctx.lineTo(IN.x1, ly); ctx.stroke(); }
      const amp = p < .25 ? 1 : p < .5 ? 1 - f : 0, T = t / 1000;
      for (const q of P) {
        let x, y, a = .9, colr;
        if (p < .5) {
          x = lerp(q.ax, q.bx, f); y = lerp(q.ay, q.by, f);
          x += (Math.sin(T * 1.1 + q.ph1) * 4 + Math.sin(T * .6 + q.ph2) * 3) * amp;
          y += (Math.cos(T * .9 + q.ph2) * 4 + Math.sin(T * .5 + q.ph1) * 3) * amp;
          x = clamp(x, IN.x0 + 4, IN.x1 - 4); y = clamp(y, ly + 4, IN.y1 - 4);
          colr = mix(q.k ? [25, 211, 240, a] : [60, 110, 255, a], [236, 247, 255, a], f);
        } else if (p < .8) {
          const k = easeIO(c);
          if (q.stay) { x = lerp(q.bx, q.cx, k); y = lerp(q.by, q.cy, k); colr = mix([236, 247, 255, .95], [235, 214, 244, .95], k); }
          else {
            x = q.bx + Math.sin(c * 6 + q.ph1) * 9 * c + (q.cx - q.bx) * k * .4; y = lerp(q.by, q.cy, k);
            colr = [236, 247, 255, clamp(.9 * (1 - Math.pow(c, 1.3)), 0, 1)];
          }
        } else {
          if (!q.stay) continue;
          x = q.cx; y = q.cy; colr = [240, 226, 248, .95];
        }
        ctx.fillStyle = rgba(colr); ctx.beginPath(); ctx.arc(x, y, q.r, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
      if (lioUI.sheen) {
        if (p > .9) {
          const sx = ((T * .28) % 1) * 520 - 180;
          lioUI.sheen.setAttribute('opacity', '.85'); lioUI.sheen.setAttribute('x', sx.toFixed(1));
        } else lioUI.sheen.setAttribute('opacity', '0');
      }
    }
    function loop(t) { raf = 0; if (!vis || document.hidden) return; draw(lio.p, t); raf = requestAnimationFrame(loop); }
    function start() { if (RM || raf || !vis || document.hidden) return; raf = requestAnimationFrame(loop); }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(lioC); else addEventListener('resize', resize);
    resize();
    const sec = $('#liofilizacion');
    if ('IntersectionObserver' in window && sec) new IntersectionObserver(es => { vis = es[0].isIntersecting; start(); }, { rootMargin: '10% 0px' }).observe(sec);
    else { vis = true; start(); }
    document.addEventListener('visibilitychange', start);
    if (RM) { lio.p = 1; draw(1, 0); }
  })();

  /* ---------- Arranque ---------- */
  buildRoute();
  requestScrollWork();
  wake();
  setTimeout(wake, 600);
  addEventListener('load', () => { buildRoute(); placeInd(); wake(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { moveInd(activeA); placeInd(); });
})();
