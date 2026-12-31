// Navigation, video loading, project gallery and enquiry form.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A refresh always starts at the top of the home page, not at the last scroll position or section link
  if ($('.hero') && performance.getEntriesByType('navigation')[0]?.type === 'reload' && location.hash !== '#offer') {
    const top = () => scrollTo({ top: 0, behavior: 'instant' });
    history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    top(); addEventListener('load', () => { top(); setTimeout(() => { history.scrollRestoration = 'auto'; }, 300); }, { once: true });
  }

  // Header
  const nav = $('.nav'), burger = $('.burger');
  // The big phone logo shrinks after the first bit of scrolling and returns at the top
  const shrink = () => { const y = scrollY; if (y > 70) nav.classList.add('small'); else if (y < 12) nav.classList.remove('small'); };
  addEventListener('scroll', shrink, { passive: true }); shrink();
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; $$('main, footer').forEach(e => { e.inert = open; }); };
  matchMedia('(min-width: 1141px)').addEventListener('change', e => e.matches && menu(false));
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  // Videos: load only when near the screen, pause when away, keep the image if anything fails
  if (!calm && !(navigator.connection && navigator.connection.saveData)) {
    const io = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) return v.pause();
      if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('playing'), { once: true }); v.addEventListener('error', () => v.remove(), { once: true }); }
      v.play().catch(() => {});
    }), { rootMargin: '25% 0px' });
    $$('video.loop').forEach(v => io.observe(v));
  }

  // Project gallery
  const rail = $('.rail');
  if (rail) {
    // The designs glide past continuously and loop. Hovering, touching, swiping or using the keyboard holds them still.
    if (!calm) {
      const own = [...rail.children]; let set = 0, x = 0, last = 0, seen = false, held = 0;
      rail.classList.add('glide');
      const measure = () => {
        rail.querySelectorAll('[data-copy]').forEach(e => e.remove());
        const copies = n => { for (let k = 0; k < n; k++) own.forEach(a => { const c = a.cloneNode(true); c.dataset.copy = ''; c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('button').forEach(b => { b.tabIndex = -1; }); rail.append(c); }); };
        copies(1); set = rail.children[own.length].offsetLeft - own[0].offsetLeft;
        copies(1 + Math.ceil(innerWidth / set)); x = rail.scrollLeft = set;
      };
      measure(); let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; measure(); } });
      ['pointerdown', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown'].forEach(t => rail.addEventListener(t, () => { held = Date.now(); }, { passive: true }));
      const glide = now => {
        if (!seen) return; const dt = Math.min(50, now - last); last = now;
        const user = Date.now() - held < 1800;
        if (user) x = rail.scrollLeft;
        if (!user && !rail.matches(':hover, :focus-within') && !$('dialog[open]')) {
          if (Math.abs(rail.scrollLeft - x) > 3) x = rail.scrollLeft;
          x += dt * .05; if (x >= set * 2) x -= set; else if (x < set * .5) x += set; rail.scrollLeft = x;
        }
        requestAnimationFrame(glide);
      };
      new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(t => { last = t; glide(t); }); }).observe(rail);
    }
    rail.addEventListener('click', e => { const b = e.target.closest('[data-project]'); if (b) $('#project-' + b.dataset.project).showModal(); });
  }

  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.close,[data-close]')) d.close(); }));

  // Saves the enquiry in LPK's Google Sheet at the same time as WhatsApp opens. WhatsApp never waits for it.
  // The link can only add an enquiry. If the connection drops it tries again, and the same enquiry is never saved twice.
  const SAVE_TO = 'https://script.google.com/macros/s/AKfycbzcdCZxrn31eA7xlTZz6e607OELJxnlgbNtBs6hyVdEq8PamcamOQEvI2ur_6B32Rnz/exec';
  const sent = new Map();
  const save = row => {
    if (!SAVE_TO) return;
    const key = JSON.stringify(row); if (sent.has(key)) return;
    const id = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
    sent.set(key, id);
    const body = JSON.stringify({ action: 'enquiry', row: { id, ...row } });
    const go = n => { const again = () => { if (n < 5) setTimeout(go, 4000 * n, n + 1); };
      fetch(SAVE_TO, { method: 'POST', body, keepalive: true }).then(r => r.json()).then(a => { if (!a.ok && (a.code === 'busy' || a.code === 'error')) again(); }).catch(again); };
    go(1);
  };

  // Offer pop-up: opens after every page load, then again every few minutes while the visitor stays (repeatMinutes).
  // It waits if someone is typing, or has a window or the menu open. Once they contact LPK it stops repeating.
  const offer = $('.offer');
  if (offer) {
    const KEY = 'lpk-offer', d = offer.dataset, once = d.once === 'true', title = $('h2', offer), box = $('.o-form', offer), note = $('.o-status', offer);
    let typed = 0, seen = false, done = false, times = 0;
    if (once) try { seen = !!sessionStorage.getItem(KEY); } catch {}
    addEventListener('input', () => { typed = Date.now(); }, true);
    // A card at the bottom on phones, a window over the page on wider screens. Switches if the screen is resized or turned.
    const phone = matchMedia('(max-width: 620px)'); let swap = false;
    const show = () => { if (phone.matches) offer.show(); else offer.showModal(); };
    phone.addEventListener('change', () => { if (offer.open) { swap = true; offer.close(); show(); } });
    const open = () => {
      if (offer.open || done) return;
      if (document.hidden || $('dialog[open]') || nav.classList.contains('open') || Date.now() - typed < 5000) return void setTimeout(open, 1000);
      if (once) try { sessionStorage.setItem(KEY, '1'); } catch {}
      if (times++ && d.again) title.textContent = d.again;
      show();
      title.focus({ preventScroll: true });
    };
    offer.addEventListener('close', () => { if (swap) { swap = false; return; } if (+d.repeat && !done) setTimeout(open, d.repeat * 60000); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && offer.open) offer.close(); });
    $('.call-now', offer)?.addEventListener('click', () => { done = true; });
    box.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
    box.addEventListener('submit', e => {
      e.preventDefault();
      const n = box.elements.name, p = box.elements.phone, { wa, company } = d;
      if (!n.value.trim()) { n.setAttribute('aria-invalid', 'true'); n.focus(); note.textContent = 'Enter your name.'; return; }
      if (p.value.replace(/\D/g, '').length < 10) { p.setAttribute('aria-invalid', 'true'); p.focus(); note.textContent = 'Enter a phone number with at least 10 digits.'; return; }
      const a = Object.assign(document.createElement('a'), { target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp', href: `https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${company}, I would like a free quote.\nName: ${n.value.trim()}\nPhone: ${p.value.trim()}`)}` });
      save({ name: n.value.trim(), phone: p.value.trim(), source: 'Website pop-up' });
      done = true; note.replaceChildren('Your message is ready. Press send in WhatsApp. If it did not open: ', a); a.click();
      if (window.gtag) gtag('event', 'generate_lead', { method: 'popup' });
    });
    if (location.hash === '#offer') open(); else if (!seen) setTimeout(open, d.delay * 1000);
  }

  // Before / after
  const ba = $('.ba');
  if (ba) $('input', ba).addEventListener('input', e => ba.style.setProperty('--x', e.target.value + '%'));

  // Hide the call and WhatsApp shortcuts where the full contact details are on screen
  const quick = $('.quick'), contact = $('#contact, .calc-grid');
  if (quick && contact) new IntersectionObserver(([e]) => quick.classList.toggle('off', e.isIntersecting), { rootMargin: '0px 0px -35% 0px' }).observe(contact);

  // Material brand strip: without motion it is scrolled by hand
  const brands = $('.brands');
  if (brands && calm) $('.belt', brands).tabIndex = 0;

  // Package estimator
  const pk = $('.packages');
  if (pk) {
    const P = JSON.parse($('.pk-data').textContent), f = $('.est'), area = $('#area'), [big, small] = $$('output > *', f), n = x => x.toLocaleString('en-IN');
    const money = v => v >= 1e7 ? `₹${(v / 1e7).toFixed(2).replace(/\.?0+$/, '')} crore` : `₹${(v / 1e5).toFixed(2).replace(/\.?0+$/, '')} lakh`;
    const calc = () => {
      const i = +f.elements.pkg.value, p = P[i], a = Math.round(+area.value); pk.dataset.pick = i;
      if (!(a >= 100 && a <= 50000)) { big.textContent = 'Enter your area'; small.textContent = 'Between 100 and 50,000 sq ft.'; return ''; }
      const t = p.r.map(r => money(r * a)).join(' to '); big.textContent = t;
      small.textContent = a < p.m ? `This package starts at ${n(p.m)} sq ft. Call us for smaller homes.` : `${n(a)} sq ft at ₹${p.r.map(n).join(' to ₹')} per sq ft`;
      return `${p.n} package, ${n(a)} sq ft. Website estimate: ${t}.`;
    };
    f.addEventListener('input', calc); f.addEventListener('submit', e => e.preventDefault()); calc();
    const fill = () => { const d = $('#details'), t = calc(); if (!t) return; d.value = d.value.includes('Website estimate') ? d.value.replace(/^.*Website estimate:.*$/m, t) : (d.value ? d.value + '\n' : '') + t; };
    $('.btn', f).addEventListener('click', fill);
    // Cards standing side by side open the same heading together, so they can be compared line by line
    const cards = $$('.plan');
    $$('.specs summary').forEach(s => s.addEventListener('click', () => { const d = s.parentElement, own = d.closest('.plan'), open = !d.open;
      cards.forEach(c => { if (c !== own && Math.abs(c.offsetTop - own.offsetTop) < 4) $(`[data-k="${d.dataset.k}"]`, c).open = open; }); }));
    $$('[data-plan]').forEach(b => b.addEventListener('click', () => { f.elements.pkg.value = b.dataset.plan; fill(); }));
  }

  // Enquiry: opens WhatsApp or email with the message filled in, and saves the enquiry for LPK.
  const form = $('#enquiry');
  if (form) {
    const status = $('.status', form), { wa, email, company } = form.dataset;
    form.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = form.elements, bad = [];
      const flag = (el, ok) => { if (!ok) { el.setAttribute('aria-invalid', 'true'); bad.push(el); } };
      flag(f.name, f.name.value.trim()); flag(f.phone, f.phone.value.replace(/\D/g, '').length >= 10); flag(f.email, f.email.checkValidity());
      if (bad.length) { bad[0].focus(); status.textContent = bad[0] === f.name ? 'Enter your name.' : bad[0] === f.phone ? 'Enter a phone number with at least 10 digits.' : 'Check the email address.'; return; }
      const rows = [['Name', f.name], ['Phone', f.phone], ['Email', f.email], ['Project type', f.type], ['Location', f.location], ['Budget', f.budget], ['Details', f.details]].filter(r => r[1].value.trim()).map(r => `${r[0]}: ${r[1].value.trim()}`);
      const text = `New enquiry for ${company}\n\n${rows.join('\n')}`;
      const link = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : email ? `mailto:${email}?subject=${encodeURIComponent('Construction enquiry')}&body=${encodeURIComponent(text)}` : '';
      const val = k => f[k].value.trim();
      save({ name: val('name'), phone: val('phone'), email: val('email'), type: val('type'), location: val('location'), budget: val('budget'), details: val('details'), source: 'Website contact form' });
      status.replaceChildren();
      if (link) {
        const a = Object.assign(document.createElement('a'), { href: link, textContent: wa ? 'Open WhatsApp' : 'Open email' }); if (wa) { a.target = '_blank'; a.rel = 'noopener'; }
        status.append('Your message is ready. If it did not open: ', a); a.click();
        if (window.gtag) gtag('event', 'generate_lead', { method: wa ? 'whatsapp' : 'email' });
      } else {
        const t = Object.assign(document.createElement('textarea'), { value: text, rows: 7, readOnly: true }); t.setAttribute('aria-label', 'Your message');
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Copy message', className: 'more' });
        b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); } catch { t.select(); document.execCommand('copy'); } b.textContent = 'Copied'; });
        status.append('The company’s WhatsApp number has not been added yet. This is the message it will receive:', t, b);
      }
    });
  }
})();
