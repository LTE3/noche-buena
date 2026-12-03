/* Noche Buena v14 : Loteria. Facts come from window.NB (shared/config.js). */
(function () {
  const NB = window.NB || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const iconHref = ($('link[rel=icon]') || {}).getAttribute ? $('link[rel=icon]').getAttribute('href') : '';
  const assets = iconHref.replace('decor/favicon.svg', '');
  const isHome = !!$('#hero');

  /* ---------- config-driven text ---------- */
  $$('[data-area]').forEach(e => { if (NB.area) e.textContent = NB.area; });
  const venue = $('[data-venue]'); if (venue && NB.venue) venue.textContent = 'Hosted at ' + NB.venue;
  const addr = $('[data-address]'); if (addr && NB.address) addr.textContent = NB.address;
  const hrs = $('[data-hours]');
  if (hrs && Array.isArray(NB.hours) && NB.hours.length) {
    hrs.innerHTML = '';
    NB.hours.forEach(h => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = h.day; s.textContent = h.time; li.append(b, s); hrs.append(li);
    });
  }
  const closed = $('[data-closed]'); if (closed && NB.closedLine) closed.textContent = NB.closedLine;

  /* maps + instagram */
  if (NB.mapsQuery) {
    const q = encodeURIComponent(NB.mapsQuery), box = $('[data-maps]');
    if (box) {
      $('[data-apple]').href = 'https://maps.apple.com/?q=' + q;
      $('[data-google]').href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      box.hidden = false;
    }
  }
  const ig = $('[data-ig]');
  if (ig && NB.instagram) { ig.href = 'https://instagram.com/' + NB.instagram; ig.hidden = false; }

  /* ---------- flags ---------- */
  const flagGrid = $('[data-flags]');
  if (flagGrid && Array.isArray(NB.flags)) {
    NB.flags.forEach((f, i) => {
      const li = document.createElement('li');
      li.className = 'lt'; li.style.setProperty('--i', i);
      li.innerHTML = '<div class="lt-in"><div class="card"><span class="num">No. ' + (i + 1) + '</span>' +
        '<img src="' + assets + 'flags/' + f.code + '.' + f.ext + '" alt="' + f.name + ' flag" width="120" height="80" loading="eager">' +
        '<span class="nm">' + f.name + '</span></div><div class="back"></div></div>';
      flagGrid.append(li);
    });
  }
  const ff = $('[data-footflags]');
  if (ff && Array.isArray(NB.flags)) NB.flags.forEach(f => {
    const im = document.createElement('img');
    im.src = assets + 'flags/' + f.code + '.' + f.ext; im.alt = f.name; im.width = 38; im.height = 25; im.loading = 'lazy'; ff.append(im);
  });

  /* ---------- opening / countdown ---------- */
  const open = new Date(NB.openingDate), close = new Date(NB.closingDate);
  const fmtDate = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const pad = n => String(n).padStart(2, '0');
  const cdWrap = $('[data-cdwrap]'), nowEl = $('[data-now]'), statusEl = $('[data-status]');
  function tick() {
    const t = Date.now();
    if (t < open) {
      const diff = Math.floor((open - t) / 1000);
      const set = (k, v) => { const e = $('[data-' + k + ']'); if (e) e.textContent = v; };
      set('d', pad(Math.floor(diff / 86400))); set('h', pad(Math.floor(diff % 86400 / 3600)));
      set('m', pad(Math.floor(diff % 3600 / 60))); set('s', pad(diff % 60));
      const od = $('[data-opendate]'); if (od) od.textContent = fmtDate.format(open) + ' (New York)';
      if (statusEl) statusEl.textContent = 'Opening night: ' + fmtDate.format(open).replace(/,? at /, ', ');
    } else {
      const text = t < close ? 'Now Open' : 'See you next Navidad';
      if (cdWrap) cdWrap.hidden = true;
      if (nowEl) { nowEl.textContent = text; nowEl.hidden = false; }
      if (statusEl) statusEl.textContent = text;
      clearInterval(timer);
    }
  }
  let timer = null;
  if (open.getTime()) { tick(); timer = setInterval(tick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); }

  /* ---------- reveals (flip cards, tear tickets, fade) ---------- */
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
  const targets = $$('.lt, .tk, .rv');
  const show = e => e.classList.add('in');
  if (reduce || !('IntersectionObserver' in window)) targets.forEach(show);
  else {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
    }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(t => io.observe(t));
    /* splash and above-the-fold flags: start flipping shortly after the staged entrance */
  }

  if (!isHome) return;

  /* ---------- menu ---------- */
  const burger = $('.burger'), panel = $('#panel');
  const setMenu = o => {
    panel.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    panel.inert = !o;
  };
  panel.inert = true;
  burger.addEventListener('click', () => setMenu(!panel.classList.contains('open')));
  panel.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:860px)').addEventListener('change', () => setMenu(false));

  /* ---------- reserve wiring ---------- */
  const goReserve = () => { const r = $('#reserve'); if (r) r.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  $$('[data-reserve]').forEach(a => {
    if (NB.reserveUrl) { a.href = NB.reserveUrl; }
  });
  $$('[data-soon]').forEach(b => b.addEventListener('click', () => {
    if (NB.reserveUrl) { location.href = NB.reserveUrl; return; }
    const note = b.parentElement.querySelector('.soon');
    if (note) note.hidden = !note.hidden;
  }));
  $$('[data-inquire]').forEach(a => {
    if (NB.email) a.href = 'mailto:' + NB.email + '?subject=' + encodeURIComponent('Noche Buena inquiry');
    else a.addEventListener('click', e => { e.preventDefault(); goReserve(); });
  });
})();
