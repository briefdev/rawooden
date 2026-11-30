/* Shop listing: hall chips, toggles, sort, search — all on local data */
(function () {
  'use strict';
  const { P, G, $, $$, esc, card, discount, groupName } = window.RW;
  const grid = $('[data-grid]');
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  const state = {
    c: params.get('c') || '',
    sale: params.get('sale') === '1',
    unique: params.get('u') === '1',
    sort: params.get('sort') || 'default',
    q: (params.get('q') || '').trim(),
  };

  // Arabic-friendly search normalisation
  const norm = (s) => String(s).toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  // Arabic counting: 1 قطعة واحدة، 2 قطعتان، 3–10 قطع، 11+ قطعة
  const countLabel = (n) => n === 0 ? 'لا توجد قطع' : n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n <= 10 ? `${n} قطع` : `${n} قطعة`;

  const chips = $('[data-chips]');
  chips.innerHTML = [{ id: '', name: 'كل القطع' }].concat(G)
    .map((g) => `<button class="chip" type="button" data-chip="${g.id}" aria-pressed="false">${esc(g.name)}</button>`).join('');

  const saleBox = $('[data-filter-sale]');
  const uniqBox = $('[data-filter-unique]');
  const sortSel = $('[data-sort]');
  saleBox.checked = state.sale;
  uniqBox.checked = state.unique;
  sortSel.value = state.sort;
  const qInput = $('#q');
  if (qInput && state.q) qInput.value = state.q;

  function syncUrl() {
    const u = new URLSearchParams();
    if (state.c) u.set('c', state.c);
    if (state.sale) u.set('sale', '1');
    if (state.unique) u.set('u', '1');
    if (state.sort !== 'default') u.set('sort', state.sort);
    if (state.q) u.set('q', state.q);
    const qs = u.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function render(animate) {
    let list = P.slice();
    if (state.c) list = list.filter((p) => p.g === state.c);
    if (state.sale) list = list.filter((p) => p.was);
    if (state.unique) list = list.filter((p) => p.badge === 'قطعة فريدة');
    if (state.q) {
      const q = norm(state.q);
      list = list.filter((p) => norm(`${p.full} ${p.sub} ${groupName(p.g)} ${p.mat}`).includes(q));
    }
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sort === 'discount') list.sort((a, b) => discount(b) - discount(a));

    // Header copy
    const g = G.find((x) => x.id === state.c);
    const title = state.q ? `نتائج «${state.q}»` : g ? g.name : state.sale ? 'عروض المعرض' : 'كل القطع';
    $('[data-shop-title]').textContent = title;
    $('[data-crumb]').textContent = title;
    $('[data-shop-note]').textContent = g ? g.note : 'منحوتات ومباخر وأثاث من الخشب الطبيعي، منحوتة يدوياً.';
    document.title = `${title} | روائع النحت`;

    $$('[data-chip]', chips).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chip === state.c)));
    $('[data-results]').textContent = countLabel(list.length);

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">${window.RW.ornament('orn--bronze')}<p>ما لقينا قطع بهذه الاختيارات.</p><button class="link-arrow" type="button" data-reset>عرض كل القطع</button></div>`;
    } else {
      // a wider "spotlight" card breaks the grid rhythm on large screens
      const spot = (i) => list.length >= 8 && state.sort === 'default' && (i === 4 || (i > 4 && (i - 4) % 11 === 0));
      grid.innerHTML = list.map((p, i) => card(p, { feature: spot(i) })).join('');
    }
    syncUrl();
    if (animate) window.RW.revealCards($$('.card', grid));
  }

  chips.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chip]');
    if (!b) return;
    state.c = b.dataset.chip;
    render(true);
  });
  saleBox.addEventListener('change', () => { state.sale = saleBox.checked; render(true); });
  uniqBox.addEventListener('change', () => { state.unique = uniqBox.checked; render(true); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; render(true); });
  grid.addEventListener('click', (e) => {
    if (!e.target.closest('[data-reset]')) return;
    Object.assign(state, { c: '', sale: false, unique: false, q: '', sort: 'default' });
    saleBox.checked = uniqBox.checked = false;
    sortSel.value = 'default';
    if (qInput) qInput.value = '';
    render(true);
  });

  // Mark active nav link
  $$('.header__nav a').forEach((a) => {
    const c = new URL(a.href).searchParams.get('c') || '';
    if (a.pathname.endsWith('shop.html') && c === state.c) a.setAttribute('aria-current', 'page');
  });

  render(false);
})();
