// Material calculator: room sizes or built-up area in, material quantities and cost out. Rates come from site.config.json.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const K = JSON.parse($('.calc-data').textContent), form = $('.calc-grid'), list = $('.rooms'), out = $('.calc-out'), status = $('.status', out);
  const n = x => x.toLocaleString('en-IN'), rows = $$('tbody td b', out);
  const money = v => v >= 1e7 ? `₹${(v / 1e7).toFixed(2).replace(/\.?0+$/, '')} crore` : `₹${(v / 1e5).toFixed(2).replace(/\.?0+$/, '')} lakh`;
  const mode = () => form.elements.mode.value;
  const read = li => ({ name: $('[name=room]', li).value.trim() || 'Room', l: +$('[name=len]', li).value, w: +$('[name=wid]', li).value });
  let result = null;

  const calc = () => {
    const byRooms = mode() === 'rooms', floors = +$('#floors').value, p = K.packs[+$('#pack').value];
    $('.by-rooms').hidden = !byRooms; $('.by-area').hidden = byRooms; status.replaceChildren();
    const rs = byRooms ? $$('li', list).map(read).filter(r => r.l > 0 && r.w > 0 && r.l <= 200 && r.w <= 200) : [];
    const carpet = rs.reduce((t, r) => t + r.l * r.w, 0), floor = byRooms ? carpet * (1 + K.walls / 100) : +$('#sqft').value;
    const area = Math.round(floor * floors), ok = area >= 20 && area <= 100000;
    $('.total', out).textContent = ok ? `${n(area)} sq ft` : 'Enter your sizes';
    $('.how', out).textContent = !ok ? (byRooms ? 'Add a length and width for each room.' : 'Enter the area of one floor.')
      : (byRooms ? `Rooms ${n(Math.round(carpet))} sq ft, plus ${K.walls}% for walls, passages and stairs` : `${n(Math.round(floor))} sq ft on each floor`) + (floors > 1 ? `, on ${floors} floors` : '');
    const q = K.mats.map(m => [m.min, m.max].map(v => n(Math.max(m.round, Math.round(v * area / m.round) * m.round))));
    rows.forEach((b, i) => { b.textContent = ok ? [...new Set(q[i])].join(' to ') : '-'; });
    const cost = p.r.map(r => money(r * area)).join(' to ');
    $('.cost b', out).textContent = ok ? cost : '-';
    $('.cost small', out).textContent = !ok ? '' : area < p.m ? `${p.n} package starts at ${n(p.m)} sq ft. Call us for a smaller home.` : `${p.n} package at ₹${p.r.map(n).join(' to ₹')} per sq ft`;
    result = ok && { area, floors, rs, q, cost, p };
  };

  $('.add').addEventListener('click', () => {
    const li = list.lastElementChild ? list.lastElementChild.cloneNode(true) : blank.cloneNode(true), name = `Room ${list.children.length + 1}`;
    $$('input', li).forEach(i => { i.value = ''; }); $('[name=room]', li).value = name; $('.del', li).setAttribute('aria-label', `Remove ${name}`);
    list.append(li); $('[name=len]', li).focus(); $('.add').disabled = list.children.length >= 30; calc();
  });
  const blank = list.firstElementChild.cloneNode(true);
  list.addEventListener('click', e => {
    const b = e.target.closest('.del'); if (!b) return;
    const li = b.closest('li'), next = li.nextElementSibling || li.previousElementSibling; li.remove(); $('.add').disabled = false;
    (next ? $('.del', next) : $('.add')).focus(); calc();
  });
  form.addEventListener('input', e => { if (e.target.name === 'room') $('.del', e.target.closest('li')).setAttribute('aria-label', `Remove ${e.target.value || 'room'}`); calc(); });

  // Opens WhatsApp with the figures filled in. Nothing is stored or sent by the site.
  form.addEventListener('submit', e => {
    e.preventDefault(); calc();
    if (!result) { status.textContent = 'Enter your sizes first.'; return; }
    const { area, floors, rs, q, cost, p } = result;
    const text = [`Hello ${K.company}, I used the material calculator on your website.`, '', `Built-up area: ${n(area)} sq ft (${floors} floor${floors > 1 ? 's' : ''})`,
      ...(rs.length ? ['Rooms: ' + rs.map(r => `${r.name} ${r.l} x ${r.w} ft`).join(', ')] : []), ...K.mats.map((m, i) => `${m.name}: ${[...new Set(q[i])].join(' to ')} ${m.unit}`),
      `${p.n} package: about ${cost}`, '', 'Please send me a detailed estimate.'].join('\n');
    const a = Object.assign(document.createElement('a'), { target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp', href: `https://wa.me/${K.wa}?text=${encodeURIComponent(text)}` });
    status.append('Your message is ready. If WhatsApp did not open: ', a); a.click();
    if (window.gtag) gtag('event', 'generate_lead', { method: 'calculator' });
  });
  calc();
})();
