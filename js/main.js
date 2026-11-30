/* روائع النحت — shared behaviour: ornament, cards, cart drawer, overlays, motion */
(function () {
  'use strict';

  const P = window.RW_PRODUCTS || [];
  const G = window.RW_GROUPS || [];
  const WA = '966555131045';
  const CDN = 'https://cdn.salla.sa/cdn-cgi/image/fit=scale-down,width={w},onerror=redirect,format=auto/';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const imgUrl = (path, w = 600) => CDN.replace(/\{w\}/g, w) + path;
  const fmt = (n) => `${Number(n).toLocaleString('en-US')} ر.س`;
  const byId = (id) => P.find((p) => p.id === String(id));
  const groupName = (g) => (G.find((x) => x.id === g) || {}).name || '';
  const pieceNo = (p) => String(P.indexOf(p) + 1).padStart(3, '0');
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const discount = (p) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);

  /* ---------- Signature ornament (redrawn from the logo's gold flourish) ---------- */
  const ORN_HALF =
    '<path d="M101 88C103 74 98 62 108 48C118 34 141 32 147 46C152 58 139 66 131 59C125 53 130 45 137 48"/>' +
    '<path d="M108 48C111 28 133 15 158 19C172 21 183 15 194 6"/>' +
    '<path d="M156 19C162 28 174 30 179 23C183 17 176 12 171 17"/>' +
    '<path d="M121 40C117 31 122 23 131 23"/>';
  const ornament = (extra = '') =>
    `<svg class="orn ${extra}" viewBox="0 0 200 92" aria-hidden="true" focusable="false"><g>${ORN_HALF}</g><g transform="matrix(-1 0 0 1 200 0)">${ORN_HALF}</g></svg>`;

  function mountOrnaments(root = document) {
    $$('[data-ornament]:not([data-orn-ready])', root).forEach((el) => {
      const onLight = !el.closest('.on-dark') && !el.classList.contains('arch__crown');
      el.insertAdjacentHTML('beforeend', ornament(onLight ? 'orn--bronze' : ''));
      el.setAttribute('data-orn-ready', '');
    });
  }

  /* ---------- Product card ---------- */
  function card(p, opts = {}) {
    const imgs = [p.img].concat(p.gallery.filter((g) => g !== p.img)).slice(0, 2);
    const tags = [];
    if (p.was) tags.push(`<span class="tag tag--sale num" dir="ltr">-${discount(p)}%</span>`);
    if (p.badge) tags.push(`<span class="tag${p.badge === 'قطعة فريدة' ? ' tag--gold' : ''}">${esc(p.badge)}</span>`);
    const needsOptions = p.options && p.options.length;
    return `
      <article class="card${opts.feature ? ' is-feature' : ''}">
        <a class="card__media" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">
          ${tags.length ? `<span class="card__tags">${tags.join('')}</span>` : ''}
          ${imgs.map((src, i) => `<img src="${imgUrl(src, opts.feature ? 900 : 500)}" width="500" height="625" loading="lazy" alt="${i ? '' : esc(p.name)}">`).join('')}
        </a>
        <div class="card__body">
          <span class="card__sub">${esc(p.sub || groupName(p.g))}</span>
          <h3 class="card__name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
          <div class="card__row">
            <span class="price num${p.was ? ' price--sale' : ''}">${fmt(p.price)}${p.was ? ` <s>${fmt(p.was)}</s>` : ''}</span>
            ${needsOptions
              ? `<a class="card__add" href="product.html?id=${p.id}" aria-label="اختر المقاس: ${esc(p.name)}"><svg class="icon icon--sm"><use href="#i-plus"/></svg></a>`
              : `<button class="card__add" type="button" data-add="${p.id}" aria-label="أضف للسلة: ${esc(p.name)}"><svg class="icon icon--sm"><use href="#i-plus"/></svg></button>`}
          </div>
        </div>
      </article>`;
  }

  function exhibit(p) {
    return `
      <a class="exhibit" href="product.html?id=${p.id}">
        <div class="exhibit__frame">
          <span class="tag tag--gold">قطعة فريدة</span>
          <img src="${imgUrl(p.img, 700)}" width="700" height="700" loading="lazy" alt="${esc(p.name)}">
        </div>
        <div class="label">
          <span class="label__no num">القطعة ${pieceNo(p)}</span>
          <span class="label__name">${esc(p.name)}</span>
          <span class="label__meta"><span>${esc(p.mat)}</span><span class="num">${fmt(p.price)}</span></span>
        </div>
      </a>`;
  }

  /* ---------- Cart (localStorage) ---------- */
  const KEY = 'rw-cart-v1';
  const cart = {
    items: [],
    load() {
      try { this.items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { this.items = []; }
      this.items = this.items.filter((it) => byId(it.id));
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.items)); } catch (e) { /* storage blocked: keep in memory */ }
      renderCart();
    },
    unitPrice(it) {
      const p = byId(it.id);
      let add = 0;
      if (it.opt && p.options) p.options.forEach((o) => o.values.forEach((v) => { if (v.name === it.opt) add += v.add || 0; }));
      return p.price + add;
    },
    add(id, opt = '', qty = 1) {
      const key = `${id}|${opt}`;
      const found = this.items.find((it) => it.key === key);
      if (found) found.qty += qty; else this.items.push({ key, id: String(id), opt, qty });
      this.save();
    },
    setQty(key, qty) {
      const it = this.items.find((x) => x.key === key);
      if (!it) return;
      it.qty = Math.max(0, qty);
      if (!it.qty) this.items = this.items.filter((x) => x.key !== key);
      this.save();
    },
    count() { return this.items.reduce((s, it) => s + it.qty, 0); },
    total() { return this.items.reduce((s, it) => s + this.unitPrice(it) * it.qty, 0); },
  };

  function renderCart() {
    const n = cart.count();
    $$('[data-cart-count]').forEach((el) => { el.textContent = n; el.dataset.count = n; });
    const box = $('[data-cart-items]');
    const foot = $('[data-cart-foot]');
    if (!box) return;
    if (!cart.items.length) {
      box.innerHTML = `<div class="cart-empty">${ornament('orn--bronze')}<p>سلتك فاضية حالياً.</p><a class="link-arrow" href="shop.html">تصفّح القطع <svg class="icon icon--sm icon--dir"><use href="#i-arrow"/></svg></a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    box.innerHTML = cart.items.map((it) => {
      const p = byId(it.id);
      return `
        <div class="cart-item">
          <a class="cart-item__img" href="product.html?id=${p.id}"><img src="${imgUrl(p.img, 200)}" width="76" height="92" alt=""></a>
          <div>
            <a class="cart-item__name" href="product.html?id=${p.id}">${esc(p.name)}</a>
            ${it.opt ? `<div class="cart-item__opt">${esc(it.opt)}</div>` : ''}
            <div class="qty">
              <button type="button" data-qty="${esc(it.key)}" data-step="1" aria-label="زيادة الكمية"><svg class="icon icon--sm"><use href="#i-plus"/></svg></button>
              <output class="num" aria-live="polite">${it.qty}</output>
              <button type="button" data-qty="${esc(it.key)}" data-step="-1" aria-label="إنقاص الكمية"><svg class="icon icon--sm"><use href="#i-minus"/></svg></button>
            </div>
          </div>
          <div class="cart-item__side">
            <span class="num">${fmt(cart.unitPrice(it) * it.qty)}</span>
            <button class="cart-item__remove" type="button" data-remove="${esc(it.key)}">إزالة</button>
          </div>
        </div>`;
    }).join('');
    $('[data-cart-total]').textContent = fmt(cart.total());
  }

  /* ---------- Overlays: drawer, menu, search ---------- */
  let lastFocus = null;
  function lockScroll(on) {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (window.RW && RW.lenis) on ? RW.lenis.stop() : RW.lenis.start();
  }
  function openPanel(panel, trigger, focusSel) {
    lastFocus = trigger || document.activeElement;
    panel.classList.add('is-open');
    if (panel.id === 'cart') $('[data-scrim]').classList.add('is-open');
    $$(`[aria-controls="${panel.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    if (panel.id !== 'search-panel') lockScroll(true);
    const f = $(focusSel, panel);
    if (f) setTimeout(() => f.focus(), 60);
  }
  function closePanel(panel) {
    if (!panel || !panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open');
    if (panel.id === 'cart') $('[data-scrim]').classList.remove('is-open');
    $$(`[aria-controls="${panel.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lockScroll(false);
    if (lastFocus) lastFocus.focus();
  }

  const toastEl = () => $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    const t = toastEl();
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400);
  }

  function bindGlobal() {
    const drawer = $('#cart');
    const menu = $('#mobile-menu');
    const search = $('#search-panel');

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-cart-open],[data-cart-close],[data-scrim],[data-menu-open],[data-menu-close],[data-search-open],[data-search-close],[data-add],[data-qty],[data-remove],[data-checkout],[data-placeholder-link]');
      if (!t) return;
      if (t.matches('[data-cart-open]')) openPanel(drawer, t, '[data-cart-close]');
      else if (t.matches('[data-cart-close],[data-scrim]')) closePanel(drawer);
      else if (t.matches('[data-menu-open]')) openPanel(menu, t, '[data-menu-close]');
      else if (t.matches('[data-menu-close]')) closePanel(menu);
      else if (t.matches('[data-search-open]')) openPanel(search, t, 'input');
      else if (t.matches('[data-search-close]')) closePanel(search);
      else if (t.matches('[data-add]')) {
        const p = byId(t.dataset.add);
        cart.add(p.id);
        toast(`أُضيفت «${p.name}» إلى السلة`);
      } else if (t.matches('[data-qty]')) {
        const it = cart.items.find((x) => x.key === t.dataset.qty);
        if (it) cart.setQty(it.key, it.qty + Number(t.dataset.step));
      } else if (t.matches('[data-remove]')) cart.setQty(t.dataset.remove, 0);
      else if (t.matches('[data-checkout]')) $('[data-checkout-msg]').hidden = false;
      else if (t.matches('[data-placeholder-link]')) { e.preventDefault(); toast('صفحة مؤقتة في النسخة التجريبية'); }
    });

    // Close mobile menu when a link inside is used (e.g. #projects)
    menu && menu.addEventListener('click', (e) => { if (e.target.closest('a')) closePanel(menu); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') [drawer, menu, search].forEach(closePanel);
    });

    // Header border on scroll
    const header = $('.site-header');
    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Project form (placeholder)
    const form = $('[data-project-form]');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      $('[data-form-msg]', form).classList.add('is-on');
    });
  }

  /* ---------- Home renderers ---------- */
  function renderHome() {
    const heroNo = $('.hero__label .label__no');
    const heroP = byId('389375892');
    if (heroNo && heroP) heroNo.textContent = `القطعة ${pieceNo(heroP)}`;
    const uniq = $('[data-render="unique"]');
    if (uniq) {
      // one piece per base name so the wall stays varied
      const seen = new Set();
      const pieces = P.filter((p) => {
        const base = p.name.replace(/[\d\s]+$/, '');
        if (p.badge !== 'قطعة فريدة' || seen.has(base)) return false;
        seen.add(base);
        return true;
      });
      uniq.innerHTML = pieces.slice(0, 6).map(exhibit).join('');
    }
    const offers = $('[data-render="offers"]');
    if (offers) offers.innerHTML = P.filter((p) => p.was).sort((a, b) => discount(b) - discount(a)).slice(0, 10).map((p) => card(p)).join('');
    const inc = $('[data-render="incense"]');
    if (inc) inc.innerHTML = P.filter((p) => p.g === 'incense').slice(0, 4).map((p) => card(p)).join('');
  }

  /* ---------- Tree rings (story section) ---------- */
  function seeded(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function buildRings(el) {
    const rnd = seeded(11);
    const N = 16, cx = 196, cy = 196;
    let out = '';
    for (let i = 1; i <= N; i++) {
      const base = 7 + i * 11.4;
      const a1 = rnd() * 6.28, a2 = rnd() * 6.28;
      const ox = i * 0.9, oy = i * 0.45; // eccentric growth, like a real trunk
      let d = '';
      for (let k = 0; k <= 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const r = base * (1 + 0.045 * Math.sin(3 * a + a1) + 0.03 * Math.sin(5 * a + a2) + 0.015 * Math.sin(11 * a + i));
        d += `${k ? 'L' : 'M'}${(cx + ox + r * Math.cos(a)).toFixed(1)} ${(cy + oy + r * Math.sin(a) * 0.94).toFixed(1)}`;
      }
      out += `<path class="ring${i % 5 === 0 ? ' is-gold' : ''}" d="${d}Z"/>`;
    }
    // drying cracks cut through the rings
    out += `<path class="crack" d="M214 190L246 180L281 176L318 160L352 152L398 136"/>`;
    out += `<path class="crack" d="M190 214L176 248L170 286L152 330"/>`;
    out += `<circle class="pith" cx="${cx}" cy="${cy}" r="3.5"/>`;
    el.innerHTML = `<svg viewBox="-12 -12 436 424" role="presentation">${out}</svg>`;
    $$('.crack', el).forEach((c) => { c.style.stroke = 'var(--walnut)'; c.style.strokeWidth = '3'; });
  }

  /* ---------- Motion (GSAP + ScrollTrigger + Lenis) ---------- */
  function prepOrn(svg) {
    $$('path', svg).forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
  }
  function drawOrn(svg, dur = 0.9) {
    return gsap.to($$('path', svg), { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut', stagger: 0.04 });
  }

  function initMotion() {
    const html = document.documentElement;
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) {
      html.classList.remove('motion');
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    // Smooth scroll
    if (window.Lenis) {
      const lenis = new Lenis({ lerp: 0.1 });
      RW.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"], a[href^="index.html#"]').forEach((a) => {
        const hash = a.getAttribute('href').split('#')[1];
        const target = hash && document.getElementById(hash);
        if (target) a.addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(target, { offset: -70 }); });
      });
    }

    const mm = gsap.matchMedia();

    // Hero intro
    const hero = $('.hero');
    if (hero) {
      const frame = $('.hero__arch .arch__frame');
      const img = $('img', frame);
      const orn = $('.hero__arch .orn');
      if (orn) prepOrn(orn);
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut' })
        .fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.6 }, 0)
        .from('.hero h1 .line > span', { yPercent: 110, duration: 1, stagger: 0.12 }, 0.2)
        .fromTo('[data-hero-in]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 0.7);
      if (orn) tl.add(drawOrn(orn, 1), 0.95);

      // gentle depth while leaving the hero
      gsap.to('.hero__small', { y: -70, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(img, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }

    // Section ornaments draw as they enter
    $$('[data-draw]').forEach((el) => {
      const svg = $('.orn', el);
      if (!svg) return;
      prepOrn(svg);
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => { el.classList.add('is-drawn'); drawOrn(svg, 1); } });
    });

    // Arches open like niches
    const arches = $$('[data-reveal="arch"]');
    arches.forEach((a) => {
      gsap.set($('.arch__frame', a), { clipPath: 'inset(100% 0% 0% 0%)' });
      const o = $('.orn', a);
      if (o) prepOrn(o);
    });
    ScrollTrigger.batch(arches, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => batch.forEach((a, i) => {
        gsap.to($('.arch__frame', a), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', delay: i * 0.1 });
        const o = $('.orn', a);
        if (o) drawOrn(o, 0.8).delay(i * 0.1 + 0.55);
      }),
    });

    // Gallery wall: pieces hang at slightly different depths (desktop only)
    mm.add('(min-width: 900px)', () => {
      $$('.exhibit').forEach((el, i) => {
        const d = ((i % 3) - 1) * 28;
        gsap.fromTo(el, { y: d }, { y: -d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });

    // Story: pinned, rings grow outward as you scroll through the four steps
    const story = $('[data-story]');
    if (story) {
      const rings = $$('[data-rings] path.ring', story);
      const steps = $$('.step', story);
      const bars = $$('.story__progress span', story);
      mm.add('(min-width: 0px)', () => {
        story.classList.add('is-pinned');
        rings.forEach((r) => { r._len = r.getTotalLength(); r.style.strokeDasharray = r._len; });
        const update = (p) => {
          const n = rings.length;
          rings.forEach((r, i) => {
            const f = Math.min(1, Math.max(0, p * 1.2 * n - i));
            r.style.strokeDashoffset = r._len * (1 - f);
          });
          const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
          steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
          bars.forEach((b, i) => b.classList.toggle('is-on', i <= idx));
        };
        update(0);
        const st = ScrollTrigger.create({
          trigger: story, start: 'top top', end: () => `+=${window.innerHeight * 2.2}`,
          pin: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (self) => update(self.progress),
        });
        return () => {
          st.kill();
          story.classList.remove('is-pinned');
          rings.forEach((r) => { r.style.strokeDasharray = ''; r.style.strokeDashoffset = ''; });
        };
      });
    }

    // Majlis headline drifts sideways to reveal the full line
    const drift = $('[data-drift]');
    if (drift) {
      drift.style.whiteSpace = 'nowrap';
      gsap.fromTo(drift, { x: -10 }, {
        x: () => Math.max(0, drift.scrollWidth - drift.clientWidth) + 10,
        ease: 'none', invalidateOnRefresh: true,
        scrollTrigger: { trigger: drift.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }

    // Product cards: short, quiet entrance
    RW.revealCards = (els) => {
      if (!els.length) return;
      gsap.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' });
    };
    const cardsOnLoad = $$('.strip .card, .majlis__grid .card, .exhibit');
    ScrollTrigger.batch(cardsOnLoad, {
      start: 'top 92%', once: true,
      onEnter: (b) => gsap.fromTo(b, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' }),
    });

    // Images that load late change layout: refresh triggers
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Boot ---------- */
  window.RW = { P, G, $, $$, esc, imgUrl, fmt, byId, groupName, pieceNo, waLink, discount, card, exhibit, ornament, mountOrnaments, cart, toast, revealCards: () => {} };

  cart.load();
  renderHome();
  const ringsEl = $('[data-rings]');
  if (ringsEl) buildRings(ringsEl);
  mountOrnaments();
  bindGlobal();
  renderCart();

  // Page scripts (shop.js / product.js) run before DOMContentLoaded too; motion starts after them
  document.addEventListener('DOMContentLoaded', () => {
    mountOrnaments();
    initMotion();
  });
})();
