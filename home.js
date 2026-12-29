// The shelf on the home page: the penguin, and the figure who sips her coffee.
{
  const $ = (i) => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // How each object moves. Every strip holds 8 drawings (the smoke has 12) and 4 is the resting one; one entry is a tenth of a second.
  const MOVE = (() => {
    const hold = (f, n) => Array(n).fill(f), twos = (...a) => a.flatMap((f) => [f, f]), seq = {
      jar: [5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, ...hold(4, 58)],                                                        // a quick rattle
      hanger: [...twos(5, 6), 7, 7, 7, ...twos(6, 5, 4, 3, 2), 1, 1, 1, ...twos(2, 3, 4, 5), 6, 6, 6, ...twos(5, 4, 3), 2, 2, 2, ...twos(3, 4), 5, 5, 5, ...hold(4, 46)],   // a sway that dies down
      bust: [...twos(5, 6), ...hold(7, 26), ...twos(6, 5, 4, 3, 2, 1), ...hold(0, 34), ...twos(1, 2, 3), ...hold(4, 44)],          // a slow look to one side, then at you
      sip: [...twos(3, 2, 1), ...hold(0, 30), ...twos(1, 2, 3), ...hold(4, 24)] };
    return { frame: (n, t) => n === 'smoke' ? Math.floor(Math.max(0, t) / 2) % 12 : t < 0 ? 4 : seq[n][t % seq[n].length] };
  })();
  const spots = [['26.9%', '40%'], ['42.3%', '74.5%'], ['57.7%', '23.7%'], ['73.1%', '53.2%'], ['88.4%', '82.7%']];   // where each object stands: wide shelf, phone shelf
  {
  // The penguin. Poses in the strip: 0 standing, 1 looking at you, 2-5 walking right, 6-9 walking left.
  const bird = $('bird'), shelf = $('shelf'), tags = [...$('tags').children];
  const phone = () => innerWidth <= 1000, home = () => (phone() ? 17 : 11.5);
  let at = home(), goal = null, pose = 0, timer = 0, beat = 0;
  // The figure on the shelf lifts her cup: frame 6 is the sip, and is part of the main picture; 0-5 lead up to it.
  const ware = $('ware'), wx = ware.getContext('2d'), pics = {}; let sipAt = 6, held = 0, drawn = {}, kind = '';
  // size of the drawing, then where each moving part sits in it: x, y, width, height
  const SET = { wide: { size: [2736, 656], sip: [1400, 44, 403, 459], jar: [560, 32, 340, 456], hanger: [1806, 64, 450, 376], bust: [2262, 44, 338, 444], smoke: [1136, 48, 92, 184] },
    phone: { size: [1170, 845], sip: [141, 429, 341, 358], jar: [338, 0, 342, 335], hanger: [488, 462, 304, 254], bust: [862, 448, 228, 314], smoke: [854, 0, 68, 134] } };
  const TOYS = ['jar', 'smoke', 'hanger', 'bust'], at2 = { jar: -20, smoke: 0, hanger: -34, bust: -52 };
  const pic = (n) => pics[n] || (pics[n] = Object.assign(new Image(), { onload: () => { if (n.startsWith('shelf')) kind = ''; serve(); }, src: `img/${n}.webp` }));
  function serve() {
    const k = phone() ? 'phone' : 'wide', S = SET[k], [w, h] = S.size, main = pic('shelf-' + k); if (!main.complete || !main.naturalWidth) return;
    if (kind !== k) { kind = k; drawn = {}; ware.width = w; ware.height = h; wx.drawImage(main, 0, 0); }
    const put = (n, f, src) => { if (drawn[n] === f || !src.complete || !src.naturalWidth) return; const [x, y, fw, fh] = S[n], sw = n === 'smoke' ? 150 : fw, sh = n === 'smoke' ? 300 : fh; drawn[n] = f;
      wx.clearRect(x, y, fw, fh); if (src === main) wx.drawImage(main, x, y, fw, fh, x, y, fw, fh); else wx.drawImage(src, f * sw, 0, sw, sh, x, y, fw, fh); };
    put('sip', sipAt, sipAt < 6 ? pic('sip-' + k) : main); TOYS.forEach((n) => put(n, MOVE.frame(n, at2[n]), pic(n === 'smoke' ? n : `${n}-${k}`)));
  }
  // rest a while, lift, sip, lower; straight up when you point at VR empathy
  let up = true; const sipping = () => { if (calm) return serve(); held++; if (goal === 2) up = true; else if (up && sipAt === 6 && held > 26) up = false; else if (!up && sipAt === 0 && held > 48) up = true;
    const to = up ? 6 : 0; if (sipAt !== to && held % 2 === 0) { sipAt += up ? 1 : -1; if (sipAt === to) held = 0; } serve(); };
  const paint = () => { const p = phone(); bird.style.left = `calc(${at}cqw - var(--bw) / 2)`; bird.style.top = `calc(${p ? 28.2 : 17.8}cqw - var(--bw) * .937)`; bird.style.backgroundPosition = `${pose / 9 * 100}% 0`; };
  const target = () => { if (goal === null) return home(); const x = parseFloat(spots[goal][phone() ? 1 : 0]); return phone() ? home() : x + [-8.6, -9.3, -9.4, -7.8, -7.7][goal]; };
  const roll = () => { if (!calm) TOYS.forEach((n) => at2[n]++); };
  function tick() {                                  // drawn on twos, like hand animation
    const gap = target() - at, stride = phone() ? 2.2 : 1.15; beat++;
    if (calm || Math.abs(gap) < stride) { at = target(); pose = goal === null && beat % 40 > 32 ? 1 : 0; } else { at += Math.sign(gap) * stride; pose = (gap > 0 ? 2 : 6) + beat % 4; }
    paint(); roll(); sipping();
  }
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(tick, 105); }).observe(shelf);
  addEventListener('resize', () => { paint(); serve(); }); paint(); serve();
  const point = (i) => { goal = i; const n = ['jar', 'smoke', '', 'hanger', 'bust'][i]; if (n && n !== 'smoke') at2[n] = 0; tags.forEach((t, k) => t.classList.toggle('on', k === i)); };
  tags.forEach((t, i) => { t.addEventListener('mousemove', () => goal !== i && point(i)); t.addEventListener('focus', () => point(i)); t.addEventListener('blur', () => point(null)); });
  shelf.addEventListener('mouseleave', () => point(null));
  bird.onclick = () => { bird.classList.remove('hop'); void bird.offsetWidth; if (!calm) bird.classList.add('hop'); };
  }

  // The labels: open one and it unrolls to the left over its picture, or downwards on phones and tablets. One at a time; Escape or a click on the picture closes it.
  {
    const all = [...document.querySelectorAll('#work article')], part = (a, s) => a.querySelector(s);
    const set = (a, on) => {
      const phone = innerWidth <= 1000, w = document.getElementById('work').clientWidth;
      if (on) { a.style.setProperty('--w', `${phone ? Math.min(w * .82, 540) : Math.min(560, w * .42)}px`); a.style.setProperty('--h', `${part(a, 'dl').offsetHeight}px`); }
      a.classList.toggle('open', on); part(a, '.tog').setAttribute('aria-expanded', on); part(a, '.tog').title = on ? 'Close the summary' : 'Read the summary'; part(a, '.more').inert = !on;
    };
    const only = (a) => all.forEach((b) => (b === a || b.classList.contains('open')) && set(b, b === a && !b.classList.contains('open')));
    all.forEach((a) => { part(a, '.face').addEventListener('click', (e) => { if (!e.target.closest('a')) only(a); }); part(a, '.pic').addEventListener('click', (e) => { if (a.classList.contains('open')) { e.preventDefault(); set(a, false); } }); });
    addEventListener('keydown', (e) => { const a = all.find((b) => b.classList.contains('open')); if (e.key === 'Escape' && a) { set(a, false); part(a, '.tog').focus(); } });
    // a label is held by its top edge, so the page needs to know how tall it is when closed
    const held = new ResizeObserver((es) => es.forEach((e) => e.target.closest('article').style.setProperty('--t', `${e.target.offsetHeight}px`))); all.forEach((a) => held.observe(part(a, '.face')));
    addEventListener('resize', () => all.forEach((a) => a.classList.contains('open') && set(a, true)));
  }

  // The light slider stays beside the name while you can see it, then glides up into the bar at the top, and back again.
  {
    const spot = $('spot'), dial = $('sundial'), head = document.querySelector('header');
    const big = document.querySelector('.top h1'), place = (glide) => {
      const bar = head.offsetHeight; head.classList.toggle('named', big.getBoundingClientRect().bottom < bar + 4); const y = spot.getBoundingClientRect().top, up = dial.parentNode === head, want = up ? y < bar + 6 : y < bar - 6;
      if (want === up || dial.matches(':active')) return;
      const from = dial.getBoundingClientRect(), had = dial.contains(document.activeElement); want ? head.querySelector('.menu').before(dial) : spot.append(dial); if (had) $('hour').focus({ preventScroll: true });
      const to = dial.getBoundingClientRect(); dial.getAnimations().forEach((a) => a.cancel());
      if (glide && !calm) dial.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' });
    };
    place(false); addEventListener('scroll', () => place(true), { passive: true }); addEventListener('resize', () => place(false)); addEventListener('pointerup', () => setTimeout(place, 0, true));
  }
  // the same objects further down, beside each picture: they only move while you can see them
  {
    const toys = [...document.querySelectorAll('.toy')], seen = new Set(), t = {}; let timer = 0;
    const show = (e) => { const n = e.dataset.toy, last = n === 'smoke' ? 11 : 7; e.style.backgroundPosition = `${MOVE.frame(n, t[n]) / last * 100}% 0`; };
    const look = new IntersectionObserver((es) => { es.forEach((e) => { const n = e.target.dataset.toy; if (e.isIntersecting) { if (!seen.has(e.target)) t[n] = -9; seen.add(e.target); } else seen.delete(e.target); });
      clearInterval(timer); if (seen.size && !calm) timer = setInterval(() => seen.forEach((e) => { t[e.dataset.toy]++; show(e); }), 105); }, { threshold: .4 });
    toys.forEach((e) => { t[e.dataset.toy] = -9; show(e); look.observe(e); });
  }
  // arriving from another page's Work link
  addEventListener('load', () => { const t = location.hash.length > 1 && $(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant' }); });
}
