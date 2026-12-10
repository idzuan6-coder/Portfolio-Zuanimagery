{
  const WA_NUMBER = '601153572510';
  const EMAIL = 'kidzuan6@gmail.com';
  const PAGE = 24;

  const LABEL = { preconvo: 'Pre-convo', postconvo: 'Post-convo', engagement: 'Engagement', wedding: 'Wedding' };
  const ALT = {
    preconvo: 'Pre-convo graduation photoshoot',
    postconvo: 'Convocation day photography',
    engagement: 'Engagement (majlis tunang) photography',
    wedding: 'Malay wedding photography'
  };

  const photos = (window.ZI_PHOTOS || []).map(([id, cat, place, w, h, lw, lh, c]) => ({ id, cat, place, w, h, lw, lh, c }));
  const byId = new Map(photos.map(p => [p.id, p]));
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const caption = p => LABEL[p.cat] + (p.place ? ', ' + p.place : '');
  const altText = p => ALT[p.cat] + (p.place ? ' at ' + p.place : '') + ' by Z Imagery';
  const src = (p, size) => 'images/' + size + '/' + p.id + '.webp';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;

  /* ---------- header + mobile menu ---------- */
  const hdr = document.querySelector('.hdr');
  const onScroll = () => hdr.classList.toggle('solid', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = document.getElementById('menu-btn');
  const menu = document.getElementById('menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    body.classList.toggle('lock', open);
    hdr.classList.toggle('solid', open || window.scrollY > 24);
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- lightbox ---------- */
  const lb = document.getElementById('lb');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbCount = document.getElementById('lb-count');
  const lbStage = document.getElementById('lb-stage');
  let lbList = [];
  let lbIndex = 0;
  let lastFocus = null;

  lbImg.addEventListener('load', () => lbImg.classList.add('ld'));

  const showPhoto = i => {
    if (!lbList.length) return;
    lbIndex = (i + lbList.length) % lbList.length;
    const p = lbList[lbIndex];
    lbImg.classList.remove('ld');
    lbImg.width = p.lw;
    lbImg.height = p.lh;
    lbImg.alt = altText(p);
    lbImg.src = src(p, 'large');
    if (lbImg.complete) lbImg.classList.add('ld');
    lbCap.textContent = caption(p);
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbList.length;
    [1, -1].forEach(d => { const q = lbList[(lbIndex + d + lbList.length) % lbList.length]; const pre = new Image(); pre.src = src(q, 'large'); });
  };
  const openViewer = (list, i) => {
    lbList = list;
    lastFocus = document.activeElement;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    body.classList.add('lock');
    showPhoto(i);
    lb.querySelector('.lb-close').focus();
  };
  const closeViewer = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    body.classList.remove('lock');
    lbImg.removeAttribute('src');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  lb.querySelector('.lb-close').addEventListener('click', closeViewer);
  lb.querySelector('.lb-prev').addEventListener('click', () => showPhoto(lbIndex - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => showPhoto(lbIndex + 1));
  lbStage.addEventListener('click', e => { if (e.target === lbStage) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) {
      if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
      return;
    }
    if (e.key === 'Escape') closeViewer();
    else if (e.key === 'ArrowLeft') showPhoto(lbIndex - 1);
    else if (e.key === 'ArrowRight') showPhoto(lbIndex + 1);
    else if (e.key === 'Tab') {
      const f = [...lb.querySelectorAll('button')];
      const at = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  let swipeX = null;
  lbStage.addEventListener('pointerdown', e => { swipeX = e.clientX; });
  lbStage.addEventListener('pointerup', e => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 50) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
  });

  /* ---------- hero filmstrip ---------- */
  const strip = document.getElementById('strip');
  const heroList = (window.ZI_HERO || []).map(id => byId.get(id)).filter(Boolean);
  const stripTile = (p, i, copy) =>
    '<button type="button" data-i="' + i + '" style="--c:' + esc(p.c) + '"' + (copy ? ' aria-hidden="true" tabindex="-1"' : ' aria-label="Open photo: ' + esc(caption(p)) + '"') + '>' +
    '<img src="' + src(p, 'grid') + '" alt="' + (copy ? '' : esc(altText(p))) + '" width="' + p.w + '" height="' + p.h + '"' + (i > 5 || copy ? ' loading="lazy"' : '') + ' decoding="async" draggable="false"></button>';
  strip.innerHTML = heroList.map((p, i) => stripTile(p, i, false)).join('') + heroList.map((p, i) => stripTile(p, i, true)).join('');

  let paused = false;
  let dragging = false;
  let moved = 0;
  let startX = 0;
  let startLeft = 0;
  let last = 0;
  let carry = 0;
  let resumeTimer = 0;
  const wrapStrip = () => {
    const half = strip.scrollWidth / 2;
    if (half > 0 && strip.scrollLeft >= half) strip.scrollLeft -= half;
  };
  const tick = t => {
    const dt = last ? Math.min(64, t - last) : 0;
    last = t;
    if (!paused && !dragging && !reduceMotion.matches && !document.hidden && !body.classList.contains('lock')) {
      carry += dt * 0.028;
      if (carry >= 1) {
        const step = Math.floor(carry);
        carry -= step;
        strip.scrollLeft += step;
        wrapStrip();
      }
    }
    window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
  strip.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') paused = true; });
  strip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') paused = false; });
  strip.addEventListener('focusin', () => { paused = true; });
  strip.addEventListener('focusout', () => { paused = false; });
  strip.addEventListener('touchstart', () => { paused = true; window.clearTimeout(resumeTimer); }, { passive: true });
  strip.addEventListener('touchend', () => { resumeTimer = window.setTimeout(() => { paused = false; }, 2500); }, { passive: true });
  strip.addEventListener('scroll', wrapStrip, { passive: true });
  strip.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true; moved = 0; startX = e.clientX; startLeft = strip.scrollLeft;
    strip.classList.add('drag');
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    strip.scrollLeft = startLeft - (e.clientX - startX);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    strip.classList.remove('drag');
  });
  strip.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || moved > 6) { moved = 0; return; }
    openViewer(heroList, Number(b.dataset.i));
  });

  /* ---------- portfolio grid ---------- */
  const grid = document.getElementById('grid');
  const moreBtn = document.getElementById('more');
  const countEl = document.getElementById('count');
  const chips = [...document.querySelectorAll('#filters .chip')];
  let filter = 'all';
  let list = photos;
  let shown = 0;
  let cols = [];
  let heights = [];
  let colN = 0;

  chips.forEach(ch => {
    const f = ch.dataset.f;
    ch.querySelector('span').textContent = f === 'all' ? photos.length : photos.filter(p => p.cat === f).length;
  });
  const columnCount = () => (window.innerWidth >= 1180 ? 4 : window.innerWidth >= 740 ? 3 : 2);
  const buildColumns = () => {
    colN = columnCount();
    grid.innerHTML = '';
    cols = [];
    heights = [];
    for (let i = 0; i < colN; i++) {
      const c = document.createElement('div');
      c.className = 'col';
      grid.appendChild(c);
      cols.push(c);
      heights.push(0);
    }
  };
  const addTiles = (from, to) => {
    for (let i = from; i < to; i++) {
      const p = list[i];
      const k = heights.indexOf(Math.min(...heights));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.i = String(i);
      b.style.setProperty('--c', p.c);
      b.style.aspectRatio = p.w + ' / ' + p.h;
      b.setAttribute('aria-label', 'Open photo: ' + caption(p));
      b.innerHTML = '<img src="' + src(p, 'grid') + '" alt="' + esc(altText(p)) + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" decoding="async"><span class="cap" aria-hidden="true">' + esc(caption(p)) + '</span>';
      const img = b.firstChild;
      img.addEventListener('load', () => img.classList.add('ld'), { once: true });
      cols[k].appendChild(b);
      heights[k] += p.h / p.w + 0.04;
    }
  };
  const updateCount = () => {
    countEl.textContent = 'Showing ' + shown + ' of ' + list.length + ' photos';
    moreBtn.hidden = shown >= list.length;
  };
  const render = keepCount => {
    list = filter === 'all' ? photos : photos.filter(p => p.cat === filter);
    const target = keepCount ? Math.max(shown, PAGE) : PAGE;
    buildColumns();
    shown = Math.min(target, list.length);
    addTiles(0, shown);
    updateCount();
  };
  moreBtn.addEventListener('click', () => {
    const to = Math.min(list.length, shown + PAGE);
    addTiles(shown, to);
    shown = to;
    updateCount();
  });
  grid.addEventListener('click', e => {
    const b = e.target.closest('.tile');
    if (b) openViewer(list, Number(b.dataset.i));
  });
  chips.forEach(ch => ch.addEventListener('click', () => {
    if (ch.dataset.f === filter) return;
    filter = ch.dataset.f;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === ch)));
    render(false);
  }));
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { if (columnCount() !== colN) render(true); }, 150);
  });
  render(false);

  /* ---------- enquiry form: builds WhatsApp and email messages ---------- */
  const form = document.getElementById('enquiry');
  const waBtn = document.getElementById('send-wa');
  const mailBtn = document.getElementById('send-mail');
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const niceDate = v => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    return m ? Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1] : v;
  };
  const val = id => form.querySelector('#' + id).value.trim();
  const compose = () => [
    'Hi Z Imagery, I would like to book a session.',
    val('f-name') && 'Name: ' + val('f-name'),
    'Session: ' + val('f-type'),
    val('f-date') && 'Date: ' + niceDate(val('f-date')),
    val('f-place') && 'Campus or venue: ' + val('f-place'),
    val('f-msg') && 'Details: ' + val('f-msg')
  ].filter(Boolean).join('\n');
  const syncLinks = () => {
    const text = compose();
    waBtn.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    mailBtn.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Booking enquiry: ' + val('f-type')) + '&body=' + encodeURIComponent(text);
  };
  form.addEventListener('input', syncLinks);
  form.addEventListener('change', syncLinks);
  form.addEventListener('submit', e => { e.preventDefault(); waBtn.click(); });
  syncLinks();

  /* ---------- floating WhatsApp button: hidden while the hero buttons or the contact section are on screen ---------- */
  const waFloat = document.querySelector('.wa-float');
  const onScreen = new Set();
  if ('IntersectionObserver' in window) {
    const floatObserver = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) onScreen.add(en.target); else onScreen.delete(en.target); });
      waFloat.classList.toggle('show', onScreen.size === 0);
    });
    [document.querySelector('.cta-row'), document.getElementById('contact')].forEach(el => { if (el) floatObserver.observe(el); });
  } else {
    waFloat.classList.add('show');
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}
