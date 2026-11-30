/* Product page: arch gallery, size options, add to cart, WhatsApp ask, related */
(function () {
  'use strict';
  const { P, G, $, $$, esc, imgUrl, fmt, byId, groupName, pieceNo, waLink, discount, card, cart, toast, mountOrnaments } = window.RW;
  const body = $('[data-pdp-body]');
  if (!body) return;

  const id = new URLSearchParams(location.search).get('id');
  const p = byId(id);

  if (!p) {
    body.innerHTML = `<div class="empty-state">${window.RW.ornament('orn--bronze')}<p>ما لقينا هذه القطعة.</p><a class="link-arrow" href="shop.html">تصفّح كل القطع</a></div>`;
    $('.related').hidden = true;
    return;
  }

  const gallery = [p.img].concat(p.gallery.filter((g) => g !== p.img)).slice(0, 5);
  const g = G.find((x) => x.id === p.g) || { name: '' };

  // first in-stock value is preselected
  const optionsHtml = (p.options || []).map((o, oi) => `
    <fieldset class="opt-group">
      <legend>${esc(o.name)}</legend>
      <div class="opts">
        ${o.values.map((v, vi) => `
          <label class="opt">
            <input type="radio" name="opt-${oi}" value="${esc(v.name)}" data-add-price="${v.add || 0}" ${v.out ? 'disabled' : ''} ${!v.out && vi === o.values.findIndex((x) => !x.out) ? 'checked' : ''}>
            <span>${esc(v.name)}${v.add ? ` <span class="num">(+${fmt(v.add)})</span>` : ''}${v.out ? ' · نفد' : ''}</span>
          </label>`).join('')}
      </div>
    </fieldset>`).join('');

  const desc = p.desc && p.desc.length ? p.desc : ['قطعة منحوتة يدوياً من الخشب الطبيعي، بعروق وتفاصيل لا تتكرر من قطعة لأخرى.'];
  const askText = `السلام عليكم، أستفسر عن: ${p.name}\n${location.href}`;

  body.innerHTML = `
    <div class="pdp__gallery">
      <figure class="arch pdp__main">
        <span class="arch__crown" data-ornament data-draw></span>
        <div class="arch__frame">
          <img data-main-img src="${imgUrl(gallery[0], 1000)}" width="1000" height="1000" fetchpriority="high" alt="${esc(p.full)}">
        </div>
      </figure>
      ${gallery.length > 1 ? `<div class="thumbs" role="group" aria-label="صور القطعة">
        ${gallery.map((src, i) => `<button type="button" data-thumb="${i}" aria-label="الصورة ${i + 1}" aria-current="${i === 0}"><img src="${imgUrl(src, 160)}" width="68" height="84" alt="" loading="lazy"></button>`).join('')}
      </div>` : ''}
    </div>

    <div class="pdp__info">
      <div>
        <a class="card__sub" href="shop.html?c=${p.g}">${esc(p.sub || g.name)}</a>
        <h1>${esc(p.name)}</h1>
        ${p.full !== p.name ? `<p class="pdp__full">${esc(p.full)}</p>` : ''}
      </div>
      <div class="pdp__price">
        <span class="price num${p.was ? ' price--sale' : ''}" data-price>${fmt(p.price)}${p.was ? ` <s>${fmt(p.was)}</s>` : ''}</span>
        ${p.was ? `<p class="pdp__discount">وفّر <span class="num">${fmt(p.was - p.price)}</span> (خصم <span class="num">${discount(p)}%</span>)</p>` : ''}
      </div>
      ${p.badge ? `<div><span class="tag${p.badge === 'قطعة فريدة' ? ' tag--gold' : ''}">${esc(p.badge)}</span></div>` : ''}
      ${optionsHtml}
      <div class="buy" data-buy>
        <div class="qty qty--lg" role="group" aria-label="الكمية">
          <button type="button" data-q="1" aria-label="زيادة الكمية"><svg class="icon icon--sm"><use href="#i-plus"/></svg></button>
          <output class="num" data-qty-out aria-live="polite">1</output>
          <button type="button" data-q="-1" aria-label="إنقاص الكمية"><svg class="icon icon--sm"><use href="#i-minus"/></svg></button>
        </div>
        <button class="btn" type="button" data-add-main>أضف للسلة</button>
      </div>
      <a class="wa-ask" href="${waLink(askText)}" target="_blank" rel="noopener">
        <svg class="icon"><use href="#i-wa"/></svg> اسأل عن هذه القطعة على واتساب
      </a>
      <dl class="plaque">
        <dt>رقم القطعة</dt><dd class="num">${pieceNo(p)}</dd>
        <dt>الخامة</dt><dd>${esc(p.mat)}</dd>
        <dt>الصناعة</dt><dd>نحت يدوي في مصنعنا في إندونيسيا</dd>
        <dt>الصالة</dt><dd><a href="shop.html?c=${p.g}">${esc(g.name)}</a></dd>
      </dl>
      <div class="pdp__desc">
        <h2>عن القطعة</h2>
        ${desc.map((t) => `<p>${esc(t)}</p>`).join('')}
        ${p.points && p.points.length ? `<ul class="pdp__points">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>`;

  mountOrnaments(body);

  /* Meta */
  document.title = `${p.name} | روائع النحت`;
  const md = $('meta[name="description"]');
  if (md) md.setAttribute('content', (desc[0] || p.full).slice(0, 155));
  const og = $('meta[property="og:image"]');
  if (og) og.setAttribute('content', imgUrl(p.img, 1200));
  $('[data-crumb-name]').textContent = p.name;
  const cg = $('[data-crumb-group]');
  cg.textContent = g.name; cg.href = `shop.html?c=${p.g}`;

  // Structured data for search engines
  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.full, image: gallery.map((s) => imgUrl(s, 1200)),
    description: desc.join(' ').slice(0, 500), brand: { '@type': 'Brand', name: 'روائع النحت' },
    offers: { '@type': 'Offer', priceCurrency: 'SAR', price: p.price, availability: 'https://schema.org/InStock' },
  });
  document.head.appendChild(ld);

  /* Gallery */
  const mainImg = $('[data-main-img]');
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-thumb]');
    if (!t) return;
    const i = Number(t.dataset.thumb);
    mainImg.src = imgUrl(gallery[i], 1000);
    $$('[data-thumb]', body).forEach((b) => b.setAttribute('aria-current', String(b === t)));
  });

  /* Options, qty, price */
  let qty = 1;
  const qtyOut = $('[data-qty-out]');
  const selectedOpt = () => $$('.opt input:checked', body).map((i) => i.value).join(' / ');
  const extra = () => $$('.opt input:checked', body).reduce((s, i) => s + Number(i.dataset.addPrice || 0), 0);
  function updatePrice() {
    const unit = p.price + extra();
    $('[data-price]').innerHTML = `${fmt(unit)}${p.was ? ` <s>${fmt(p.was + extra())}</s>` : ''}`;
    $('[data-buybar-price]').textContent = fmt(unit);
  }
  body.addEventListener('change', (e) => { if (e.target.closest('.opt')) updatePrice(); });
  body.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (!q) return;
    qty = Math.max(1, qty + Number(q.dataset.q));
    qtyOut.textContent = qty;
  });
  updatePrice();

  function addToCart() {
    cart.add(p.id, selectedOpt(), qty);
    toast(`أُضيفت «${p.name}» إلى السلة`);
    const opener = $('[data-cart-open]');
    if (opener) setTimeout(() => opener.click(), 350);
  }
  $('[data-add-main]').addEventListener('click', addToCart);

  /* Mobile sticky buy bar when the main button scrolls away */
  const bar = $('[data-buybar]');
  $('[data-buybar-add]').addEventListener('click', addToCart);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      const on = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', String(!on));
      $('[data-buybar-add]').tabIndex = on ? 0 : -1;
      document.body.classList.toggle('has-buybar', on);
    }).observe($('[data-buy]'));
  }

  /* Related */
  const rel = P.filter((x) => x.g === p.g && x.id !== p.id).slice(0, 8);
  const relBox = $('[data-related]');
  if (rel.length < 2) $('.related').hidden = true;
  else {
    relBox.innerHTML = rel.map((x) => card(x)).join('');
    $('[data-related-link]').href = `shop.html?c=${p.g}`;
  }
})();
