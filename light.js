// The window, the leaves and the time of day. Used by every page.
{
  const $ = (i) => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  /* ---------- the light: [hour, wall, light, leaf shadow, slant, reach, dark text?] ---------- */
  const DAY = [
    [0, '#1E2523', '#34403F', '#1B211F', -.55, .9, 0], [4.8, '#222A2B', '#3A4748', '#1E2526', -.55, .9, 0], [5.4, '#C6CACB', '#E3DDD6', '#BABFC0', .95, 1.25, 1], [7, '#DADCD5', '#FBEFD8', '#CDD1CB', .75, 1.15, 1],
    [10, '#DFE2DB', '#FBF8EC', '#CFD4CD', .4, .95, 1], [13, '#E1E4DE', '#FCFBF4', '#D0D6D0', -.05, .8, 1], [16, '#DEDED5', '#FBF1D9', '#CECFC5', -.55, 1, 1], [17.8, '#D9D0C5', '#F8DDB2', '#C8BDB1', -.95, 1.25, 1],
    [18.8, '#CBC0BF', '#E9C3AC', '#BCB0B1', -1.15, 1.35, 1], [19.3, '#2A3032', '#4A4744', '#24292B', -.7, .95, 0], [20.5, '#1E2523', '#4B4437', '#1A201E', -.4, .85, 0], [24, '#1E2523', '#34403F', '#1B211F', -.55, .9, 0]];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, a = 1) => `rgb(${c.map(Math.round).join(' ')}/${a})`, mix = (a, b, t) => a + (b - a) * t, mixc = (a, b, t) => rgb(a).map((v, i) => mix(v, rgb(b)[i], t));
  const cv = $('light'), c = cv.getContext('2d'), sm = document.createElement('canvas'), s = sm.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sheet = document.querySelector('.sheet'), hid = () => { if (!sheet) return false; const q = sheet.getBoundingClientRect(); return q.top < -40 && q.bottom > innerHeight + 40; };
  let sky, W = 480, H = 270;
  // while you scroll the leaves hold still, so the browser only has the page to move; they pick up where they stopped
  let moving = false, still = 0; addEventListener('scroll', () => { moving = true; clearTimeout(still); still = setTimeout(() => { moving = false; }, 160); }, { passive: true });
  // the light falling on the home page's shelf has to follow it, so that keeps going while the shelf is in view
  const shelfSeen = () => { const q = $('shelf')?.getBoundingClientRect(); return !!q && q.bottom > 0; };
  const here = () => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Johannesburg', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':'); return +p[0] * 60 + +p[1]; };
  function set(min) {
    const h = min / 60; let i = 0; while (i < DAY.length - 2 && h >= DAY[i + 1][0]) i++; const a = DAY[i], b = DAY[i + 1], t = (h - a[0]) / (b[0] - a[0]);
    sky = { wall: mixc(a[1], b[1], t), light: mixc(a[2], b[2], t), leaf: mixc(a[3], b[3], t), slant: .4, reach: .95 };
    const sun = Math.max(0, Math.min(1, (h - 5.2) / 1.6, (19.1 - h) / 1)), late = Math.max(0, Math.min(1, (h - 15.5) / 2.5)); sky.glow = [mix(204, 233, late), mix(214, 190, late), mix(112, 92, late)].map((v, i) => mix(sky.leaf[i], v, sun * .9));   // sun through a leaf
    const day = (sky.wall[0] + sky.wall[1] + sky.wall[2]) / 3 > 128, r = document.documentElement.style;
    r.setProperty('--wall', css(sky.wall)); r.setProperty('--lift', day ? '#FFFFFF' : '#2C3532'); r.setProperty('--leaf', day ? '#4B5520' : '#77812F'); r.setProperty('--ink', day ? '#20251F' : '#F0EFE8'); r.setProperty('--soft', day ? '#454C43' : '#BDC2BA'); r.setProperty('--dark', day ? 'rgb(40 44 38/.3)' : 'rgb(0 0 0/.5)');
    r.setProperty('--sx', `${(sky.slant * -34).toFixed(1)}px`); r.setProperty('--sy', `${(20 + 16 * sky.reach).toFixed(1)}px`);
    r.setProperty('--mood', day ? 'none' : 'brightness(.74) saturate(.82)'); r.setProperty('--fall', day ? .62 : .3);
    // by day the sun comes through the leaves; late on they turn amber, after dark they are silhouettes
    r.setProperty('--leafy', `brightness(${mix(.2, 1.02, sun).toFixed(2)}) saturate(${mix(.45, .9, sun).toFixed(2)}) hue-rotate(${(-9 * late * sun).toFixed(0)}deg)`); sky.sun = sun;
    // the slider in the header: a sun rolls along the bar, and after dark a moon takes its place
    if ($('hour')) {
      const hour = $('hour'), clock = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`, dial = $('sundial'); $('clock').textContent = clock; hour.value = min; hour.setAttribute('aria-valuetext', clock);
      dial.style.setProperty('--at', (hour.value - hour.min) / (hour.max - hour.min)); dial.style.setProperty('--roll', `${((min - 720) * .62).toFixed(0)}deg`); dial.classList.toggle('dusk', min < 330 || min > 1145);
    }
  }
  // the window: two panes across. It stays put; the slider only changes the light. Both the light and the leaves outside use it.
  // The window: a tall arched bay with a smaller one either side; a phone gets the middle bay alone.
  // Each bay is [centre x, width, columns, rows]; they all share one springing line and one sill.
  function bays(W, H) {
    if (H > W) { const w = W * .84, top = H * .115; return { list: [[W * .5, w, 4, 5]], spring: top + w / 2, sill: H * .95, t: w * .036 }; }
    const top = H * .125, sill = H * .925, w = Math.min(W * .78 / 2.38, (sill - top) * .95), s = w * .6, t = w * .042, off = w / 2 + s / 2 + t * 2.1;
    return { list: [[W * .5 - off, s, 2, 3], [W * .5, w, 4, 3], [W * .5 + off, s, 2, 3]], spring: top + w / 2, sill, t };
  }
  const arch = (c, x, w, y, b) => { c.moveTo(x - w / 2, b); c.lineTo(x - w / 2, y); c.arc(x, y, w / 2, Math.PI, 0); c.lineTo(x + w / 2, b); c.closePath(); };
  function panes(c, W, H) { const { list, spring, sill } = bays(W, H); c.beginPath(); for (const [x, w] of list) arch(c, x, w, spring, sill); }
  function paint(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = css(sky.wall); c.fillRect(0, 0, W, H);
    c.save(); panes(c, W, H);
    c.fillStyle = css(sky.light); c.fill(); c.clip();
    c.restore();
    // out of focus, the way a shadow is when the tree is far away
    s.drawImage(cv, 0, 0, sm.width, sm.height); c.globalAlpha = .82; c.drawImage(sm, 0, 0, W, H); c.globalAlpha = 1;
    const f = $('fall'); if (!f) return; const q = $('shelf').getBoundingClientRect(); if (q.bottom > 0) { if (f.width !== 480) { f.width = 480; } const fh = Math.round(480 * q.height / q.width); if (f.height !== fh) f.height = fh; const g = f.getContext('2d'), k = W / innerWidth; g.clearRect(0, 0, 480, fh); g.drawImage(cv, q.left * k, q.top * k, q.width * k, q.height * k, 0, 0, 480, fh); }
  }
  function size() { const k = innerWidth / innerHeight; W = cv.width = k > 1 ? 480 : Math.round(480 * k * 1.1); H = cv.height = Math.round(W / k); sm.width = W >> 2; sm.height = H >> 2; s.imageSmoothingQuality = c.imageSmoothingQuality = 'high'; paint(2); }
  // real time by day; after dark it opens in morning sun, because that's when the leaves glow
  // the light you choose stays with you from page to page
  const kept = (() => { try { return sessionStorage.getItem('hour'); } catch { return null; } })(), now = here(); set(kept !== null ? +kept : now > 400 && now < 1080 ? now : 510); size(); addEventListener('resize', size); $('hour')?.addEventListener('input', (e) => { set(+e.target.value); try { sessionStorage.setItem('hour', e.target.value); } catch {} if (calm) paint(2); });
  if (calm) addEventListener('scroll', () => paint(2), { passive: true }); else { let last = 0; const go = (t) => { requestAnimationFrame(go); if (t - last < 38 || document.hidden || hid() || (moving && !shelfSeen())) return; last = t; paint(t / 1000); }; requestAnimationFrame(go); }

  /* ---------- the leaves: painted, lit from behind, multiplied where they overlap, the way light passes through two leaves ---------- */
  {
    const bc = $('branch'), g = bc.getContext('2d'), art = new Image(), far = document.createElement('canvas'), fx = far.getContext('2d'), mid = document.createElement('canvas'), mx = mid.getContext('2d'), pane = document.createElement('canvas'), px = pane.getContext('2d'); let bw, bh, u, tall;
    let sd = 23; const Q = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    // twigs: start (share of the window), direction, length, bend, leaf size
    const WIDE = [[1.0, -.05, 2.75, .50, -.3, .125], [.86, -.10, 2.5, .36, .3, .12], [.97, .10, 2.9, .30, -.5, .115], [.70, -.12, 2.2, .30, .5, .115], [.52, -.12, 2.2, .16, .5, .10], [.93, .24, 3.0, .24, .4, .105], [.22, -.10, 1.6, .16, -.5, .10]];
    const TALL = [[.98, -.04, 2.3, .44, .4, .16], [.62, -.06, 2.1, .22, .5, .14], [1.02, .18, 2.7, .30, .4, .14], [1.02, .40, 3.0, .30, -.4, .14], [-.04, .42, .2, .20, .5, .13]];
    let lv = [], tw = [], soft = [], near = [], keep = [];
    // the words keep clear sky around them
    const clear = (x, y, r) => keep.every(([a, b, c, d]) => { const dx = Math.max(a - x, 0, x - c), dy = Math.max(b - y, 0, y - d); return dx * dx + dy * dy > r * r; });
    function grow() {
      sd = 23; lv = []; const k = bw / innerWidth / u, box = (e, p) => { const m = document.createRange(); m.selectNodeContents(e); const q = m.getBoundingClientRect(), down = e.closest('header') ? 0 : scrollY; return [(q.left - p) * k, (q.top + down - p) * k, (q.right + p) * k, (q.bottom + down + p) * k]; };
      keep = [...document.querySelectorAll('header nav,.top h1,.top p,.time,#tags a,.hero h1,.hero p,.hero .btns')].map((e) => box(e, 6)); const q = shelfBox(); keep.push([(q.left + q.width * (tall ? .06 : .17)) * k, (q.top + scrollY + q.height * .1) * k, (q.right - q.width * (tall ? .06 : .10)) * k, (q.bottom + scrollY) * k]);
      tw = (tall ? TALL : WIDE).map(([x, y, a, len, bend, L], b) => {
        x *= bw / u; y *= bh / u; const pts = [[x, y]], n = Math.max(9, Math.round(len * 44)); let last = 0;
        for (let k = 1; k <= n; k++) {
          x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; a += bend / n; pts.push([x, y]);
          if ((k > 1 && k % 2 === 0) || k === n) { const side = (k / 2 | 0) % 2 ? 1 : -1; const an = k === n ? a : a + side * (.7 + Q() * .55), Lf = L * (1.15 - .45 * k / n) * (.8 + Q() * .45); if (clear(x + Math.cos(an) * Lf * .5, y + Math.sin(an) * Lf * .5, Lf * .44) && (last = k)) lv.push({ x, y, a: an, L: Lf, v: Q() < .16 ? 5 + (Q() * 3 | 0) : Q() * 5 | 0, d: k / n, b, p: Q() * 6.3, f: Q() < .5 ? -1 : 1 }); }
        }
        return { pts: pts.slice(0, last + 1), b };   // no bare ends
      });
      const strew = (n, L, amber) => Array.from({ length: n }, () => ({ x: Q() * 1.1 - .05, y: Math.pow(Q(), 1.2) * 1.15 - .05, a: Q() * 6.3, L: L * (.7 + Q() * .7), v: Q() < amber ? 6 + (Q() * 2 | 0) : Q() * 5 | 0 })); soft = strew(18, .12, .3); const sharp = keep.pop(); near = strew(tall ? 34 : 24, tall ? .15 : .11, .22).filter((l) => clear(l.x * bw / u, l.y * 1.2 * bh / u, l.L * .4)); keep.push(sharp);
      for (let i = 0; i < (tall ? 9 : 11); i++) near.push({ x: (i + .2 + Q() * .6) / (tall ? 9 : 11), y: .42 + Q() * .36, a: Q() * 6.3, L: (tall ? .11 : .075) * (.8 + Q() * .4), v: Q() * 5 | 0 });
    }
    const put = (x, l, px, py, a, L, sy = 1) => { const C = Math.cos(a) * L / 330, S = Math.sin(a) * L / 330; x.setTransform(C, S, -S * sy, C * sy, px, py); x.drawImage(art, l.v % 4 * 400, (l.v >> 2) * 400, 400, 400, -5, -200, 400, 400); };
    const shelfBox = () => ($('shelf') || document.querySelector('.hero>:last-child')).getBoundingClientRect();
    const wind = (b, t) => (Math.sin(t * .6 + b * 1.7) * .6 + Math.sin(t * .27 + b) * .5) * .009;
    function hang(t) {
      const lift = 0;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bw, bh); g.imageSmoothingQuality = 'high';
      g.globalAlpha = .5; g.drawImage(far, Math.sin(t * .3) * u * .005 - u * .02, lift * .5 - u * .02, bw + u * .04, bh * 1.2); g.globalAlpha = .6; g.drawImage(mid, Math.sin(t * .37 + 1) * u * .004 - u * .01, lift * .75 + Math.sin(t * .29) * u * .002 - u * .01, bw + u * .02, bh * 1.2); g.globalAlpha = 1;
      g.globalCompositeOperation = 'multiply'; g.lineCap = g.lineJoin = 'round';
      for (const l of lv) { const w = wind(l.b, t) * l.d * 1.6, flut = Math.sin(t * 1.1 + l.p) * .05 + Math.sin(t * 2.3 + l.p * 2) * .018; put(g, l, (l.x + w * .5) * u, (l.y + w) * u + lift, l.a + flut, l.L * u, l.f * (.92 + Math.sin(t * .8 + l.p) * .08)); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#4E3E1E';
      for (const w of tw) { const o = wind(w.b, t), n = w.pts.length; for (let k = 1; k < n; k++) { const a = w.pts[k - 1], b = w.pts[k], d = k / n, e = (k - 1) / n; g.beginPath(); g.moveTo((a[0] + o * .8 * e) * u, (a[1] + o * 1.6 * e) * u + lift); g.lineTo((b[0] + o * .8 * d) * u, (b[1] + o * 1.6 * d) * u + lift); g.lineWidth = u * (.0052 * (1 - d) + .0014) * (w.b ? .8 : 1); g.stroke(); } }
      // low sun behind the leaves: a wide, soft bloom, no hard edge anywhere
      const s = sky.sun; if (s > .02) { const X = bw * .86, Y = bh * .1 + lift, R = u * .5, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgb(255 226 120/${.6 * s})`); q.addColorStop(.18, `rgb(255 214 96/${.5 * s})`); q.addColorStop(.5, `rgb(255 206 90/${.16 * s})`); q.addColorStop(1, 'rgb(255 228 150/0)'); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(0, 0, bw, bh); }
      // the leaves are outside: keep only what shows through the window panes, with the same soft edge as the light on the wall
      px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, pane.width, pane.height); px.fillStyle = '#000'; panes(px, pane.width, pane.height); px.fill(); px.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(pane, 0, 0, bw, bh); g.globalCompositeOperation = 'source-over';
    }
    // the joinery, in the wall's own tone so it stays in the background: glazing bars, then moulded casings, imposts, keystone and sill
    const fc = $('frame'), whole = document.createElement('canvas'), rub = document.createElement('canvas'); let rubEnd = 0, at = -1;
    // the frame is rubbed out a little behind the words; those soft patches travel with the words while the window itself stays put
    const lay = (again) => {
      const y = Math.min(scrollY, rubEnd); if (y === at && !again) return; at = y; const x = fc.getContext('2d'), k = fc.width / innerWidth;
      x.globalCompositeOperation = 'copy'; x.drawImage(whole, 0, 0); if (y < rubEnd) { x.globalCompositeOperation = 'destination-out'; x.drawImage(rub, 0, Math.round(-y * k)); }
    };
    const dimmed = () => { fc.style.opacity = Math.max(.16, 1 - scrollY / innerHeight * 1.3).toFixed(2); };
    function frame() {
      const k = Math.min(2, devicePixelRatio || 1), W = fc.width = whole.width = rub.width = Math.round(innerWidth * k), H = fc.height = whole.height = Math.round(innerHeight * k), f = whole.getContext('2d'), { list, spring, sill, t } = bays(W, H), day = sky.wall[0] + sky.wall[1] + sky.wall[2] > 384;
      const blend = (a, b, n) => css(a.map((v, i) => mix(v, b[i], n))), wood = day ? [150, 118, 78] : [122, 108, 84], base = blend(sky.wall, wood, .15), low = blend(sky.wall, wood, .37), high = blend(sky.wall, day ? [255, 253, 246] : [150, 144, 128], day ? .6 : .22);
      const line = (path, wide, tone) => { f.beginPath(); path(); f.lineWidth = wide; f.strokeStyle = tone; f.stroke(); }, bar = (path, wide) => { line(path, wide, low); line(path, wide - 1.6 * k, base); };
      const block = (x, y, w, h) => { f.fillStyle = low; f.fillRect(x - w / 2, y, w, h); f.fillStyle = base; f.fillRect(x - w / 2 + k, y + k, w - 2 * k, h - 2 * k); f.fillStyle = high; f.fillRect(x - w / 2 + k, y + k, w - 2 * k, Math.max(1, k)); };
      f.lineCap = 'butt';
      for (const [x, w, cols, rows] of list) {
        const R = w / 2, big = cols > 2, fine = Math.max(3 * k, t * .3), ray = (n, a, b) => { for (let i = 1; i < n; i++) { const q = Math.PI * (1 + i / n), C = Math.cos(q) * R, S = Math.sin(q) * R; bar(() => { f.moveTo(x + C * a, spring + S * a); f.lineTo(x + C * b, spring + S * b); }, fine); } }, ring = (r, wide) => bar(() => f.arc(x, spring, R * r, Math.PI, 0), wide);
        f.save(); f.beginPath(); arch(f, x, w, spring, sill); f.clip();
        // the fan
        ray(big ? 8 : 4, big ? .54 : .44, 1); ray(big ? 4 : 2, big ? .22 : 0, big ? .54 : .44); if (big) { ring(.78, fine); ring(.22, fine); } ring(big ? .54 : .44, big ? t * .62 : fine * 1.3);
        // the doors
        for (let r = 1; r < rows; r++) { const y = spring + (sill - spring) * r / rows; bar(() => { f.moveTo(x - R, y); f.lineTo(x + R, y); }, fine); }
        for (let q = 1; q < cols; q++) { const X = x - R + w * q / cols; bar(() => { f.moveTo(X, spring); f.lineTo(X, sill); }, big && q === cols / 2 ? t * .8 : fine); }
        bar(() => { f.moveTo(x - R, spring); f.lineTo(x + R, spring); }, t * .7); f.restore();
        // the casing, moulded: dark edge, face, a bright bead, face again
        const edge = () => arch(f, x, w + t * .7, spring, sill);
        f.save(); f.shadowColor = day ? 'rgb(60 50 30/.16)' : 'rgb(0 0 0/.3)'; f.shadowBlur = t; f.shadowOffsetX = t * .25; f.shadowOffsetY = t * .4; line(edge, t * 1.25, low); f.restore();
        line(edge, t * 1.25 - 2 * k, base); line(edge, t * .5, low); line(edge, t * .5 - 1.6 * k, high); line(edge, t * .22, base);
        for (const d of [-1, 1]) block(x + d * (R + t * .35), spring - t * .5, t * 1.7, t);                         // imposts
        if (big) { const y = spring - R - t * 1.35; f.beginPath(); f.moveTo(x - t * .85, y); f.lineTo(x + t * .85, y); f.lineTo(x + t * .55, y + t * 2.1); f.lineTo(x - t * .55, y + t * 2.1); f.closePath(); f.fillStyle = base; f.fill(); f.lineWidth = k; f.strokeStyle = low; f.stroke(); }   // keystone
      }
      const a = list[0], b = list[list.length - 1], l = a[0] - a[1] / 2, r = b[0] + b[1] / 2; block((l + r) / 2, sill, r - l + t * 3.4, t * .9); block((l + r) / 2, sill + t * .9, r - l + t * 2.2, t * .5);
      // quieter still behind the words
      const words = [...document.querySelectorAll('.top h1,.top p,.spot,header .time,.hero h1,.hero p')].filter((e) => !(e.closest('header') && $('spot'))).map((e) => { const m = document.createRange(); m.selectNodeContents(e); const q = (e.id === 'spot' ? e : m).getBoundingClientRect(); return [q.left - 8, q.top + (e.closest('header') ? 0 : scrollY) + 2, q.width + 16, q.height - 4]; });
      rubEnd = Math.ceil(Math.max(0, ...words.map((w) => w[1] + w[3])) + 50); rub.height = Math.round(rubEnd * k) || 1; const r2 = rub.getContext('2d'); r2.filter = `blur(${14 * k}px)`; r2.fillStyle = 'rgb(0 0 0/.62)';
      for (const w of words) { r2.beginPath(); r2.roundRect(...w.map((v) => v * k), 16 * k); r2.fill(); }
      lay(true);
    }
    frame(); dimmed(); document.fonts?.ready.then(frame); addEventListener('resize', frame); addEventListener('scroll', () => { dimmed(); lay(); }, { passive: true }); $('hour')?.addEventListener('input', frame);
    const dim = () => { bc.style.opacity = Math.max(.26, 1 - scrollY / innerHeight * 1.1).toFixed(2); };
    function fit() {
      const k = innerWidth < 700 ? .8 : .46; bw = bc.width = Math.round(innerWidth * k); bh = bc.height = Math.round(innerHeight * k); tall = bw < bh; u = tall ? bw * 1.05 : Math.min(bw, bh * 2.1); grow(); pane.width = 150; pane.height = Math.round(150 * bh / bw);
      // leaves far behind, out of focus: drawn tiny, then stretched back up
      far.width = 72; far.height = Math.round(72 * bh * 1.2 / bw); fx.globalCompositeOperation = 'multiply'; for (const l of soft) put(fx, l, l.x * 72, l.y * far.height, l.a, l.L * 72 * u / bw);
      // a nearer layer, just out of focus; it thins out behind the words
      const mw = tall ? 190 : 420, mr = mw / bw * u; mid.width = mw; mid.height = Math.round(mw * bh * 1.2 / bw); mx.globalCompositeOperation = 'multiply'; for (const l of near) put(mx, l, l.x * mw, l.y * mid.height, l.a, l.L * mr);
      { const cp = document.createElement('canvas'); cp.width = mw; cp.height = mid.height; cp.getContext('2d').drawImage(mid, 0, 0); mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, mw, mid.height); mx.globalCompositeOperation = 'lighter'; mx.globalAlpha = 1 / 12; for (let k = 0; k < 12; k++) { const R = k % 2 ? 1.9 : 1, a = k * 2.6; mx.drawImage(cp, Math.cos(a) * R, Math.sin(a) * R); } mx.globalAlpha = 1; }
      for (const x of [mx, fx]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; const w = x === mx ? mw : 72, e = w / bw * u; for (const [a, b, c, d] of keep.slice(0, -1)) { const X = (a + c) / 2 * e, Y = (b + d) / 2 * e, rx = (c - a) * .72 * e, ry = Math.max((d - b) * 1.15 * e, w * .035); x.save(); x.translate(X, Y); x.scale(rx, ry); const q = x.createRadialGradient(0, 0, 0, 0, 0, 1), m = x === mx ? .92 : .6; q.addColorStop(0, `rgb(0 0 0/${m})`); q.addColorStop(.6, `rgb(0 0 0/${m * .85})`); q.addColorStop(1, 'rgb(0 0 0/0)'); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore(); } }
      dim(); hang(2);
    }
    art.onload = () => {
      fit(); addEventListener('resize', fit); addEventListener('scroll', () => { dim(); if (calm) hang(2); }, { passive: true }); $('hour')?.addEventListener('input', () => calm && hang(2)); if (calm) return;
      let last = 0, breeze = 2, pace = 1; const go = (t) => { requestAnimationFrame(go); if (moving) { pace = 0; last = t; return; } if (document.hidden || hid() || t - last < 38) return; const gone = Math.min(.1, (t - last) / 1000); last = t; pace = Math.min(1, pace + gone * 1.6); breeze += gone * pace; hang(breeze); }; requestAnimationFrame(go);
    };
    art.src = 'img/leaves.webp';
  }
}

// Case studies: mark where you are in the steps on the left (along the top on a phone).
{
  const nav = document.querySelector('.where');
  if (nav) {
    const links = [...nav.children], parts = links.slice(1).map((a) => document.querySelector(a.hash)); let now = -1;
    const mark = () => {
      const line = Math.min(170, innerHeight * .3), end = scrollY + innerHeight > document.documentElement.scrollHeight - 4;
      let i = 0; parts.forEach((p, k) => { if (p.getBoundingClientRect().top < line) i = k + 1; }); if (end) i = links.length - 1; if (i === now) return; now = i;
      links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: links[i].offsetLeft - (nav.clientWidth - links[i].offsetWidth) / 2, behavior: 'smooth' });
    };
    addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  }
}

// The header stays at the top; it gets a background once the page has moved under it.
{ const h = document.querySelector('header'), on = () => h.classList.toggle('stuck', scrollY > 8); addEventListener('scroll', on, { passive: true }); on(); }

// Small screens: the wooden boards open and close the menu.
{
  const b = document.querySelector('.menu'), set = (on) => b.setAttribute('aria-expanded', on), open = () => b.getAttribute('aria-expanded') === 'true';
  b.addEventListener('click', () => set(!open())); document.addEventListener('click', (e) => { if (open() && !b.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open()) { set(false); b.focus(); } });
}

// The penguins: each one stands, looks at you, and now and then waddles along its bit of shelf. Same strip of poses as the first one.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const b of document.querySelectorAll('.waddle')) {
  const at0 = () => b.offsetLeft / b.offsetParent.clientWidth * 100; let at = null, to = null, wait = 20 + Math.random() * 30, beat = 0, timer = 0;
  const range = () => (innerWidth <= 1000 && b.dataset.small || b.dataset.walk).split(' ').map(Number);
  const tick = () => {
    beat++; if (at === null) at = at0(); const [a, z] = range(), step = b.offsetWidth / b.offsetParent.clientWidth * 7; let pose = 0;
    if (to === null) { if (--wait < 0) { const far = z - a, pick = a + Math.random() * far; to = Math.abs(pick - at) < far * .3 ? (at > (a + z) / 2 ? a : z) : pick; } else pose = beat % 44 > 34 ? 1 : 0; }
    else if (Math.abs(to - at) <= step) { at = to; to = null; wait = 35 + Math.random() * 60; }
    else { at += Math.sign(to - at) * step; pose = (to > at ? 2 : 6) + beat % 4; }
    b.style.left = `${at}%`; b.style.backgroundPosition = `${pose / 9 * 100}% 0`;
  };
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(tick, 105); }).observe(b);
  addEventListener('resize', () => { at = to = null; b.style.left = ''; });
  b.addEventListener('click', () => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
}
