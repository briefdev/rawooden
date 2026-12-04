/* روائع النحت — shared behaviour: cards, size picker, quick add, cart, hero explorer, motion */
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
  const r5 = (n) => Math.round(n / 5) * 5;
  const byId = (id) => P.find((p) => p.id === String(id));
  const groupName = (g) => (G.find((x) => x.id === g) || {}).name || '';
  const pieceNo = (p) => String(P.indexOf(p) + 1).padStart(3, '0');
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const discount = (p) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);
  // transparent cut-out when available, otherwise the original photo
  const cutSrc = (p) => (p.cut ? `assets/img/cut/${p.id}.webp` : imgUrl(p.img, 600));
  const sizesOf = (p) => (p.options && p.options[0] ? p.options[0].values : []);
  const minPrice = (p) => { const s = sizesOf(p).filter((v) => !v.out && v.price); return s.length ? Math.min(...s.map((v) => v.price)) : p.price; };
  const valueFor = (p, name) => sizesOf(p).find((v) => v.name === name);
  const wasFor = (p, price) => (p.was ? r5((p.was * price) / p.price) : null);
  const sizeCount = (n) => (n === 2 ? 'مقاسان' : `${n} مقاسات`);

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

  /* ---------- Store product card ---------- */
  function card(p) {
    const sizes = sizesOf(p);
    const tags = [];
    if (p.was) tags.push(`<span class="tag tag--sale num" dir="ltr">-${discount(p)}%</span>`);
    if (p.badge === 'قطعة فريدة') tags.push('<span class="tag tag--gold">قطعة فريدة</span>');
    const chips = [];
    if (sizes.length) chips.push(`<span class="chip-mini chip-mini--gold">${sizeCount(sizes.length)}</span>`);
    else if (p.badge && p.badge !== 'قطعة فريدة') chips.push(`<span class="chip-mini">${esc(p.badge)}</span>`);
    const price = sizes.length
      ? `<span class="from">يبدأ من</span><span class="num">${fmt(minPrice(p))}</span>${p.was ? `<s class="num">${fmt(wasFor(p, minPrice(p)))}</s>` : ''}`
      : `<span class="num">${fmt(p.price)}</span>${p.was ? `<s class="num">${fmt(p.was)}</s>` : ''}`;
    return `
      <article class="pcard">
        <a class="pcard__media" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">
          ${tags.length ? `<span class="pcard__tags">${tags.join('')}</span>` : ''}
          <img class="${p.cut ? 'is-cut' : 'is-photo'}" src="${cutSrc(p)}" width="600" height="600" loading="lazy" alt="${esc(p.name)}">
        </a>
        <div class="pcard__body">
          <span class="pcard__cat">${esc(p.sub || groupName(p.g))}</span>
          <h3 class="pcard__name"><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
          <div class="pcard__chips">${chips.join('')}</div>
          <div class="pcard__price${p.was ? ' is-sale' : ''}">${price}</div>
        </div>
        ${sizes.length
          ? `<button class="pcard__btn pcard__btn--alt" type="button" data-quick="${p.id}">اختر المقاس</button>`
          : `<button class="pcard__btn" type="button" data-add="${p.id}"><svg class="icon icon--sm"><use href="#i-bag"/></svg> أضف للسلة</button>`}
      </article>`;
  }

  /* ---------- Visual size picker ---------- */
  let sizerUid = 0;
  function sizer(p) {
    const sizes = sizesOf(p);
    if (!sizes.length) return '';
    const uid = ++sizerUid;
    const first = sizes.findIndex((v) => !v.out);
    const opt = p.options[0];
    return `
      <fieldset class="sizer" data-sizer="${p.id}">
        <legend><span>${esc(opt.name === 'مقاسات مختلفة' ? 'اختر المقاس' : opt.name)}</span><span class="sizer__diff">${sizeCount(sizes.length)}</span></legend>
        <div class="sizer__opts">
          ${sizes.map((v, i) => `
            <label class="sz">
              <input type="radio" name="sz-${uid}" value="${esc(v.name)}" ${v.out ? 'disabled' : ''} ${i === first ? 'checked' : ''}>
              <span class="sz__card">
                <span class="sz__fig" style="--s:${v.set ? 1 : v.scale || 1}">
                  <img src="${cutSrc(p)}" alt="" loading="lazy">
                  ${v.set ? '<span class="set">طقم</span>' : ''}
                </span>
                <span class="sz__name">${esc(v.name.replace('المقاس ', ''))}</span>
                <span class="sz__price num">${v.out ? 'نفد' : fmt(v.price)}</span>
              </span>
            </label>`).join('')}
        </div>
        <div class="sizer__sum">
          <span>سعر المقاس المختار</span>
          <b class="num" data-sz-price></b>
          <span class="sizer__diff" data-sz-diff></span>
        </div>
        ${p.sizeDemo ? '<p class="sizer__note">أسعار المقاسات توضيحية في هذا النموذج، وتُربط بأسعار المتجر الفعلية لاحقاً.</p>' : ''}
      </fieldset>`;
  }
  // returns a getter for the current choice; calls onChange(choice) on every change
  function bindSizer(root, p, onChange) {
    const box = $(`[data-sizer="${p.id}"]`, root);
    const get = () => {
      const input = box ? $('input:checked', box) : null;
      const v = input ? valueFor(p, input.value) : null;
      const price = v ? v.price : p.price;
      return { name: v ? v.name : '', price, was: wasFor(p, price) };
    };
    const update = () => {
      const c = get();
      if (box) {
        $('[data-sz-price]', box).textContent = fmt(c.price);
        const diff = c.price - minPrice(p);
        $('[data-sz-diff]', box).textContent = diff > 0 ? `+${fmt(diff)} عن أصغر مقاس` : 'أوفر مقاس';
      }
      if (onChange) onChange(c);
    };
    if (box) box.addEventListener('change', update);
    update();
    return get;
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
      const v = it.opt ? valueFor(p, it.opt) : null;
      return v && v.price ? v.price : p.price;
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
          <a class="cart-item__img" href="product.html?id=${p.id}"><img src="${cutSrc(p)}" width="76" height="92" alt=""></a>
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

  /* ---------- Overlays: drawer, menu, search, quick add ---------- */
  let lastFocus = null;
  const SCRIMMED = ['cart', 'mobile-menu', 'quick'];
  function lockScroll(on) {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    document.documentElement.classList.toggle('has-panel', on);
    if (window.RW && RW.lenis) on ? RW.lenis.stop() : RW.lenis.start();
  }
  function openPanel(panel, trigger, focusSel) {
    if (!panel) return;
    $$('.drawer.is-open, .mobile-menu.is-open, .sheet.is-open').forEach((p) => { if (p !== panel) p.classList.remove('is-open'); });
    lastFocus = trigger || document.activeElement;
    panel.classList.add('is-open');
    if (SCRIMMED.includes(panel.id)) $('[data-scrim]').classList.add('is-open');
    $$(`[aria-controls="${panel.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'true'));
    if (panel.id !== 'search-panel') lockScroll(true);
    const f = $(focusSel, panel);
    if (f) setTimeout(() => f.focus(), 60);
  }
  function closePanel(panel) {
    if (!panel || !panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open');
    if (!$$('.drawer.is-open, .mobile-menu.is-open, .sheet.is-open').length) $('[data-scrim]').classList.remove('is-open');
    $$(`[aria-controls="${panel.id}"]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lockScroll(false);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  const closeAll = () => ['cart', 'mobile-menu', 'search-panel', 'quick'].forEach((id) => closePanel(document.getElementById(id)));

  let toastTimer;
  function toast(msg) {
    const t = $('[data-toast]');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400);
  }
  function added(btn, p) {
    toast(`أُضيفت «${p.name}» إلى السلة`);
    if (!btn) return;
    const html = btn.innerHTML;
    btn.classList.add('is-added');
    btn.innerHTML = '<svg class="icon icon--sm"><use href="#i-check"/></svg> أُضيفت للسلة';
    setTimeout(() => { btn.classList.remove('is-added'); btn.innerHTML = html; }, 1500);
  }

  /* Quick add sheet: size picker without leaving the page */
  function openQuick(p, trigger) {
    const sheet = $('#quick');
    const body = $('[data-quick-body]', sheet);
    if (!sheet || !body) { location.href = `product.html?id=${p.id}`; return; }
    body.innerHTML = `
      <div class="quick">
        <div class="quick__top">
          <div class="quick__img"><img src="${cutSrc(p)}" alt=""></div>
          <div>
            <span class="pcard__cat">${esc(p.sub || groupName(p.g))}</span>
            <h2 class="quick__name" id="quick-title">${esc(p.name)}</h2>
          </div>
        </div>
        ${sizer(p)}
        <div class="quick__buy">
          <div class="qty qty--lg" role="group" aria-label="الكمية">
            <button type="button" data-qq="1" aria-label="زيادة الكمية"><svg class="icon icon--sm"><use href="#i-plus"/></svg></button>
            <output class="num" data-qq-out>1</output>
            <button type="button" data-qq="-1" aria-label="إنقاص الكمية"><svg class="icon icon--sm"><use href="#i-minus"/></svg></button>
          </div>
          <button class="btn" type="button" data-quick-add>أضف للسلة</button>
        </div>
        <a class="quick__more" href="product.html?id=${p.id}">عرض تفاصيل القطعة</a>
      </div>`;
    let qty = 1;
    const get = bindSizer(body, p, (c) => { $('[data-quick-add]', body).textContent = `أضف للسلة · ${fmt(c.price)}`; });
    body.onclick = (e) => {
      const q = e.target.closest('[data-qq]');
      if (q) { qty = Math.max(1, qty + Number(q.dataset.qq)); $('[data-qq-out]', body).textContent = qty; }
      if (e.target.closest('[data-quick-add]')) {
        cart.add(p.id, get().name, qty);
        closePanel(sheet);
        toast(`أُضيفت «${p.name}» (${get().name}) إلى السلة`);
      }
    };
    openPanel(sheet, trigger, 'input:checked');
  }

  function bindGlobal() {
    const drawer = $('#cart');
    const menu = $('#mobile-menu');
    const search = $('#search-panel');

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-cart-open],[data-cart-close],[data-scrim],[data-menu-open],[data-menu-close],[data-search-open],[data-search-close],[data-add],[data-quick],[data-quick-close],[data-qty],[data-remove],[data-checkout],[data-placeholder-link],[data-strip-prev],[data-strip-next]');
      if (!t) return;
      if (t.matches('[data-cart-open]')) openPanel(drawer, t, '[data-cart-close]');
      else if (t.matches('[data-cart-close]')) closePanel(drawer);
      else if (t.matches('[data-scrim]')) closeAll();
      else if (t.matches('[data-menu-open]')) openPanel(menu, t, '[data-menu-close]');
      else if (t.matches('[data-menu-close]')) closePanel(menu);
      else if (t.matches('[data-search-open]')) openPanel(search, t, 'input');
      else if (t.matches('[data-search-close]')) closePanel(search);
      else if (t.matches('[data-quick-close]')) closePanel($('#quick'));
      else if (t.matches('[data-add]')) { const p = byId(t.dataset.add); cart.add(p.id); added(t, p); }
      else if (t.matches('[data-quick]')) openQuick(byId(t.dataset.quick), t);
      else if (t.matches('[data-qty]')) {
        const it = cart.items.find((x) => x.key === t.dataset.qty);
        if (it) cart.setQty(it.key, it.qty + Number(t.dataset.step));
      } else if (t.matches('[data-remove]')) cart.setQty(t.dataset.remove, 0);
      else if (t.matches('[data-checkout]')) $('[data-checkout-msg]').hidden = false;
      else if (t.matches('[data-placeholder-link]')) { e.preventDefault(); toast('صفحة مؤقتة في النسخة التجريبية'); }
      else if (t.matches('[data-strip-prev],[data-strip-next]')) {
        const strip = document.getElementById(`strip-${t.dataset.stripPrev || t.dataset.stripNext}`);
        const step = (strip.firstElementChild ? strip.firstElementChild.offsetWidth : 300) + 16;
        const rtl = getComputedStyle(strip).direction === 'rtl';
        const dir = t.matches('[data-strip-next]') ? 1 : -1;
        strip.scrollBy({ left: dir * step * (rtl ? -1 : 1), behavior: 'smooth' });
      }
    });

    menu && menu.addEventListener('click', (e) => { if (e.target.closest('a')) closePanel(menu); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

    const header = $('.site-header');
    // WhatsApp float waits until the visitor has scrolled a little
    const wa = $('.wa-float');
    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      if (wa) wa.classList.toggle('is-on', window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const form = $('[data-project-form]');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const msg = form.elements.message.value.trim();
      const note = $('[data-form-msg]', form);
      if (!name || !msg) {
        note.classList.add('is-on');
        (name ? form.elements.message : form.elements.name).focus();
        return;
      }
      note.classList.remove('is-on');
      window.open(waLink(`السلام عليكم، معك ${name}.\nعندي طلب خاص:\n${msg}`), '_blank', 'noopener');
    });
  }

  /* ---------- Hero explorer ---------- */
  const HALLS = [
    { g: 'incense', ids: ['28096773', '2142896401', '2019562800'] },
    { g: 'sculpture', ids: ['389375892', '1598151405', '1661275475'] },
    { g: 'najdi', ids: ['551204492', '711787512', '348962708'] },
    { g: 'stone', ids: ['982731394', '1062661600', '1611119219'] },
    { g: 'furniture', ids: ['647813344', '1192010293', '1505399152'] },
    { g: 'decor', ids: ['347175488', '1847546969', '1324308923'] },
  ];
  function initExplorer() {
    const ex = $('[data-explorer]');
    if (!ex) return;
    const tabs = $('[data-ex-tabs]', ex);
    const stage = $('[data-ex-stage]', ex);
    const halls = HALLS.map((h) => ({ ...h, group: G.find((x) => x.id === h.g), items: h.ids.map(byId).filter(Boolean) })).filter((h) => h.items.length === 3);
    halls.forEach((h) => h.items.forEach((p) => { const i = new Image(); i.src = cutSrc(p); }));
    tabs.innerHTML = halls.map((h, i) => `<button class="ex-tab" type="button" role="tab" aria-selected="${i === 0}" data-ex="${i}">${esc(h.group.name)}<span class="ex-tab__bar"></span></button>`).join('');
    let cur = 0;
    let timer = null;
    const paint = (h) => {
      $$('.ex-item', stage).forEach((n) => n.remove());
      const cls = ['ex-item--main', 'ex-item--a', 'ex-item--b'];
      stage.insertAdjacentHTML('beforeend', h.items.map((p, k) => `
        <a class="ex-item ${cls[k]}" href="product.html?id=${p.id}" aria-label="${esc(p.name)}، ${fmt(minPrice(p))}">
          <img src="${cutSrc(p)}" alt="${esc(p.name)}">
          <span class="ex-item__price num">${fmt(minPrice(p))}</span>
        </a>`).join(''));
      $('[data-ex-name]', ex).textContent = h.group.name;
      const from = Math.min(...P.filter((p) => p.g === h.g).map(minPrice));
      $('[data-ex-meta]', ex).textContent = `${h.group.note} · تبدأ من ${fmt(from)}`;
      const link = $('[data-ex-link]', ex);
      link.href = `shop.html?c=${h.g}`;
      link.textContent = `تسوّق ${h.group.name}`;
    };
    const select = (i, animate = true) => {
      cur = (i + halls.length) % halls.length;
      $$('.ex-tab', tabs).forEach((b, k) => b.setAttribute('aria-selected', String(k === cur)));
      if (ex.classList.contains('is-auto')) { ex.classList.remove('is-auto'); void ex.offsetWidth; ex.classList.add('is-auto'); }
      if (!animate) { paint(halls[cur]); return; }
      stage.classList.add('is-swapping');
      setTimeout(() => { paint(halls[cur]); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('is-swapping'))); }, 300);
    };
    const stopAuto = () => { clearInterval(timer); timer = null; ex.classList.remove('is-auto'); };
    const startAuto = () => {
      if (reduceMotion || timer) return;
      ex.classList.add('is-auto');
      timer = setInterval(() => select(cur + 1), 6000);
    };
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ex]');
      if (!b) return;
      stopAuto();
      select(Number(b.dataset.ex));
    });
    tabs.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      stopAuto();
      const next = cur + (e.key === 'ArrowLeft' ? 1 : -1); // RTL: left = next
      select(next);
      $$('.ex-tab', tabs)[cur].focus();
    });
    paint(halls[0]);
    if ('IntersectionObserver' in window) {
      let interacted = false;
      tabs.addEventListener('click', () => { interacted = true; }, { once: true });
      new IntersectionObserver(([en]) => { if (en.isIntersecting && !interacted) startAuto(); else stopAuto(); }, { threshold: 0.3 }).observe(ex);
    }
  }

  /* ---------- Home renderers ---------- */
  const HALL_IMG = { incense: '2019562800', sculpture: '1658636356', stone: '982731394', najdi: '551204492', furniture: '647813344', decor: '347175488', gifts: '1064630012' };
  const PICKS = ['709356511', '2019562800', '389375892', '647813344', '982731394', '596930594', '1847546969', '332114544'];

  function renderHome() {
    const halls = $('[data-render="halls"]');
    if (halls) halls.innerHTML = G.map((g) => {
      const p = byId(HALL_IMG[g.id]);
      return `<a class="hall2" href="shop.html?c=${g.id}">
        <span class="hall2__frame">${p ? `<img src="${cutSrc(p)}" alt="" loading="lazy">` : ''}</span>
        <span class="hall2__name">${esc(g.name)}</span>
      </a>`;
    }).join('');

    // Picks with hall tabs
    const picks = $('[data-render="picks"]');
    const picksTabs = $('[data-picks-tabs]');
    if (picks && picksTabs) {
      const tabs = [{ id: '', name: 'مختارات' }].concat(G.filter((g) => g.id !== 'gifts'));
      picksTabs.innerHTML = tabs.map((t, i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" data-pick="${t.id}">${esc(t.name)}</button>`).join('');
      const show = (g) => {
        const list = g ? P.filter((p) => p.g === g).slice(0, 8) : PICKS.map(byId).filter(Boolean);
        picks.innerHTML = list.map(card).join('');
        $$('[data-pick]', picksTabs).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pick === g)));
      };
      picksTabs.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pick]');
        if (!b) return;
        show(b.dataset.pick);
        RW.revealCards($$('.pcard', picks));
      });
      show('');
    }

    // Unique: one featured piece + four cards
    const uniq = $('[data-render="unique"]');
    if (uniq) {
      const seen = new Set();
      const pieces = P.filter((p) => {
        const base = p.name.replace(/[\d\s]+$/, '');
        if (p.badge !== 'قطعة فريدة' || seen.has(base)) return false;
        seen.add(base);
        return true;
      });
      const f = byId('1598151405') || pieces[0];
      const rest = pieces.filter((p) => p !== f).slice(0, 4);
      uniq.innerHTML = `
        <article class="ufeature on-dark">
          <a class="ufeature__media" href="product.html?id=${f.id}" aria-label="${esc(f.name)}">
            <span class="tag tag--gold">قطعة فريدة</span>
            <img src="${cutSrc(f)}" alt="${esc(f.name)}" loading="lazy">
          </a>
          <div class="ufeature__body">
            <span class="ufeature__no num">القطعة ${pieceNo(f)} · ${esc(f.mat)}</span>
            <h3 class="ufeature__name">${esc(f.name)}</h3>
            <p>${esc((f.desc[0] || '').slice(0, 140))}${(f.desc[0] || '').length > 140 ? '…' : ''}</p>
            <div class="ufeature__row">
              <span class="ufeature__price num">${fmt(f.price)}</span>
              <button class="btn btn--gold" type="button" data-add="${f.id}"><svg class="icon icon--sm"><use href="#i-bag"/></svg> أضف للسلة</button>
            </div>
          </div>
        </article>
        <div class="unique__grid">${rest.map(card).join('')}</div>`;
    }

    // Offers
    const offers = $('[data-render="offers"]');
    if (offers) {
      const list = P.filter((p) => p.was).sort((a, b) => discount(b) - discount(a)).slice(0, 10);
      offers.innerHTML = list.map(card).join('');
      const big = $('[data-max-discount]');
      if (big && list[0]) big.innerHTML = `${discount(list[0])}%<small>خصم يصل إلى</small>`;
    }

    // Majlis: shelf + tabbed cards
    const shelf = $('[data-render="shelf"]');
    if (shelf) shelf.innerHTML = ['950031237', '2019562800', '1182276169'].map(byId).filter(Boolean)
      .map((p) => `<a href="product.html?id=${p.id}" aria-label="${esc(p.name)}"><img src="${cutSrc(p)}" alt="${esc(p.name)}" loading="lazy"></a>`).join('');
    const mgrid = $('[data-render="majlis"]');
    const mtabs = $('[data-majlis-tabs]');
    if (mgrid && mtabs) {
      const show = (g) => {
        mgrid.innerHTML = P.filter((p) => p.g === g).slice(0, 8).map(card).join('');
        $$('[data-mtab]', mtabs).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mtab === g)));
      };
      mtabs.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mtab]');
        if (!b) return;
        show(b.dataset.mtab);
        RW.revealCards($$('.pcard', mgrid));
      });
      show('incense');
    }
  }

  /* ---------- Tree rings ---------- */
  function seeded(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function buildRings(el) {
    const rnd = seeded(11);
    const N = 16, cx = 196, cy = 196;
    let out = '';
    for (let i = 1; i <= N; i++) {
      const base = 7 + i * 11.4;
      const a1 = rnd() * 6.28, a2 = rnd() * 6.28;
      const ox = i * 0.9, oy = i * 0.45;
      let d = '';
      for (let k = 0; k <= 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        const r = base * (1 + 0.045 * Math.sin(3 * a + a1) + 0.03 * Math.sin(5 * a + a2) + 0.015 * Math.sin(11 * a + i));
        d += `${k ? 'L' : 'M'}${(cx + ox + r * Math.cos(a)).toFixed(1)} ${(cy + oy + r * Math.sin(a) * 0.94).toFixed(1)}`;
      }
      out += `<path class="ring${i % 5 === 0 ? ' is-gold' : ''}" d="${d}Z"/>`;
    }
    out += '<path class="crack" d="M214 190L246 180L281 176L318 160L352 152L398 136"/>';
    out += '<path class="crack" d="M190 214L176 248L170 286L152 330"/>';
    out += `<circle class="pith" cx="${cx}" cy="${cy}" r="3.5"/>`;
    el.innerHTML = `<svg viewBox="-12 -12 436 424" role="presentation">${out}</svg>`;
    $$('.crack', el).forEach((c) => { c.style.stroke = 'var(--walnut)'; c.style.strokeWidth = '3'; });
  }

  /* ---------- Motion (GSAP + ScrollTrigger + Lenis) ---------- */
  function prepOrn(svg) {
    $$('path', svg).forEach((p) => { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
  }
  function drawOrn(svg, dur = 0.9) {
    return gsap.to($$('path', svg), { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut', stagger: 0.04 });
  }

  function initMotion() {
    const html = document.documentElement;
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) { html.classList.remove('motion'); return; }
    gsap.registerPlugin(ScrollTrigger);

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
    if ($('.hero2')) {
      const orn = $('.explorer__stage .orn');
      if (orn) prepOrn(orn);
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero2 h1 .line > span', { yPercent: 110, duration: 1, stagger: 0.12 }, 0.1)
        .fromTo('[data-hero-in]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.35)
        .from('.ex-item img', { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, clearProps: 'transform,opacity' }, 0.6);
      if (orn) tl.add(drawOrn(orn, 1), 0.9);
    }

    // Section ornaments draw as they enter
    $$('[data-draw]').forEach((el) => {
      const svg = $('.orn', el);
      if (!svg) return;
      prepOrn(svg);
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => { el.classList.add('is-drawn'); drawOrn(svg, 1); } });
    });

    // Hall strip: figures rise into their niches
    ScrollTrigger.batch('.hall2', {
      start: 'top 92%', once: true,
      onEnter: (b) => gsap.from(b.map((h) => $('img', h)).filter(Boolean), { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }),
    });

    // Story: pinned, rings grow outward through the four steps
    const story = $('[data-story]');
    if (story) {
      const rings = $$('[data-rings] path.ring', story);
      const steps = $$('.step', story);
      const bars = $$('.story__progress span', story);
      // Phones: a plain vertical timeline whose gold line fills as you scroll
      const fill = $('[data-steps-fill]', story);
      if (fill) mm.add('(max-width: 899px)', () => {
        const tw = gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: $('.steps', story), start: 'top 75%', end: 'bottom 60%', scrub: true } });
        return () => tw.scrollTrigger && tw.scrollTrigger.kill();
      });
      // Larger screens: pinned, rings grow outward through the four steps
      mm.add('(min-width: 900px)', () => {
        story.classList.add('is-pinned');
        rings.forEach((r) => { r._len = r.getTotalLength(); r.style.strokeDasharray = r._len; });
        const update = (p) => {
          const n = rings.length;
          rings.forEach((r, i) => { const f = Math.min(1, Math.max(0, p * 1.2 * n - i)); r.style.strokeDashoffset = r._len * (1 - f); });
          const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
          steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
          bars.forEach((b, i) => b.classList.toggle('is-on', i <= idx));
        };
        update(0);
        const st = ScrollTrigger.create({
          trigger: story, start: 'top top', end: () => `+=${window.innerHeight * 2}`,
          pin: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: (self) => update(self.progress),
        });
        return () => { st.kill(); story.classList.remove('is-pinned'); rings.forEach((r) => { r.style.strokeDasharray = ''; r.style.strokeDashoffset = ''; }); };
      });
    }

    // Majlis headline drifts sideways
    const drift = $('[data-drift]');
    if (drift) mm.add('(min-width: 1000px)', () => {
      drift.style.whiteSpace = 'nowrap';
      const tw = gsap.fromTo(drift, { x: -10 }, {
        x: () => Math.max(0, drift.scrollWidth - drift.clientWidth) + 10,
        ease: 'none', invalidateOnRefresh: true,
        scrollTrigger: { trigger: drift.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
      });
      return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); drift.style.whiteSpace = ''; gsap.set(drift, { clearProps: 'transform' }); };
    });

    // Cards: short, quiet entrance
    RW.revealCards = (els) => {
      if (!els.length) return;
      gsap.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' });
    };
    ScrollTrigger.batch($$('main .pcard, .ufeature'), {
      start: 'top 94%', once: true,
      onEnter: (b) => gsap.fromTo(b, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }),
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Boot ---------- */
  window.RW = {
    P, G, $, $$, esc, imgUrl, fmt, byId, groupName, pieceNo, waLink, discount, cutSrc, sizesOf, minPrice, valueFor, wasFor,
    card, sizer, bindSizer, ornament, mountOrnaments, cart, toast, added, openQuick, revealCards: () => {},
  };

  cart.load();
  renderHome();
  initExplorer();
  $$('[data-rings]').forEach(buildRings);
  mountOrnaments();
  bindGlobal();
  renderCart();

  document.addEventListener('DOMContentLoaded', () => {
    mountOrnaments();
    initMotion();
  });
})();
