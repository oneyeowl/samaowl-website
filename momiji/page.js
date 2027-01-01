{
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const press = (buttons, on) => buttons.forEach(b => b.setAttribute('aria-pressed', on(b)));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let still = calm;
const seen = (el, run, options) => new IntersectionObserver(es => es.forEach(e => run(e.isIntersecting, e.target)), options).observe(el);

/* ---- The kanji on the moon. Shapes are "f<colour> path" (filled) or "n<colour>,<width> path" (a line). ---- */
const TINT = ['#d9452b', '#3346a8', '#b87a06'];
const shape = s => {
  const [, kind, colour, width, d] = s.match(/^(\w)([0-9A-F]+),?([\d.]*) (.*)$/);
  return kind === 'f' ? `<path fill="#${colour}" d="${d}"/>` : `<path fill="none" stroke="#${colour}" stroke-width="${width}" d="${d}"/>`;
};
const picture = (a, more = '') => `<g class="pic in" ${more} transform="scale(1.09)" stroke-linecap="round" stroke-linejoin="round">${a.shapes.map(shape).join('')}</g>`;
const ink = (a, gap, name = 'ink draw') => `<g class="${name}">${a.strokes.map((d, i) => `<path pathLength="1" stroke="${TINT[a.parts.findIndex(p => p.includes(i))]}" style="animation-delay:${(.5 + i * gap).toFixed(2)}s" d="${d}"/>`).join('')}</g>`;
let now = 0, view = 'both', touched = false;
const show = () => {
  $('#art .pic').style.opacity = { picture: 1, both: .5, kanji: 0 }[view];
  $('#art .ink').style.display = view === 'picture' ? 'none' : '';
  press(all('[data-view]'), b => b.dataset.view === view);
};
const pick = i => {
  const a = ART[now = i];
  $('#art').innerHTML = picture(a) + ink(a, .17);
  let part = 0;
  $('#line').innerHTML = a.line.replace(/\{(.*?)\}/g, (_, t) => `<b class="p${part++}">${t}</b>`).replace(/\*(.*?)\*/g, '<b>$1</b>');
  $('#word').innerHTML = `<span lang="ja">${a.kana}</span>${a.mean}`;
  press(all('#picks button'), b => b.textContent === a.k);
  show();
};
const touch = () => { touched = true; $('#line').setAttribute('aria-live', 'polite'); };
$('#picks').innerHTML = ART.map(a => `<button type="button" lang="ja" aria-label="${a.k}, ${a.mean}">${a.k}</button>`).join('');
all('#picks button').forEach((b, i) => b.onclick = () => { touch(); pick(i); });
all('[data-view]').forEach(b => b.onclick = () => { touch(); view = b.dataset.view; show(); });
pick(0);
let heroOn = true;
seen($('.hero'), on => heroOn = on);
setInterval(() => { if (!touched && !still && heroOn && !document.hidden && !$('.scene').contains(document.activeElement)) pick((now + 1) % ART.length); }, 7000);

/* ---- Falling leaves. The pointer makes a breeze. ---- */
const LEAF = 'M54 61.1C51.56 65.87 43.31 66.03 40.32 65.73C41.16 62.84 44.4 55.25 44.84 58.61C41.12 64.38 31.03 56.18 27.76 52.81C31.83 50.48 43.79 45.37 43.81 50.96C36.91 52.99 33.83 38.14 33.33 32.73C38.63 33.97 52.91 39.09 49.66 44.89C43.2 41.76 50.76 27.69 54 23C57.24 27.69 64.8 41.76 58.34 44.89C55.09 39.09 69.37 33.97 74.67 32.73C74.17 38.14 71.09 52.99 64.19 50.96C64.21 45.37 76.17 50.48 80.24 52.81C76.97 56.18 66.88 64.38 63.16 58.61C63.6 55.25 66.84 62.84 67.68 65.73C64.69 66.03 56.44 65.87 54 61.1Z';
const STEM = 'M52.9 58.5Q53.6 71.5 57.6 83.5L59.4 83.2Q56.3 71.5 55.3 58.5Z';
const sprites = [['#f6c04a', '#e0852c'], ['#f39a45', '#d9452b'], ['#ee6a3a', '#b92a17'], ['#d9452b', '#8f1f12']].map(([a, b]) => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 68, 4, 64, 60, 62);
  g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.scale(2, 2); x.translate(-22, -22);
  x.fill(new Path2D(LEAF)); x.fill(new Path2D(STEM)); return c;
});
all('.leaves').forEach(canvas => {
  const x = canvas.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
  let w, h, on = false, last = 0, breeze = 0, px = null, running = false;
  const fresh = high => ({ x: rnd(-.1, 1.05), y: high ? rnd(-.25, -.05) : rnd(-.1, 1), z: Math.random() ** 1.6, t: rnd(0, 9), turn: rnd(0, 6.3), spin: rnd(-.7, .7), c: sprites[Math.random() * 4 | 0] });
  const count = Math.round(canvas.dataset.count * (innerWidth < 700 ? .55 : 1));
  const leaves = Array.from({ length: count }, () => fresh(false));
  const draw = dt => {
    x.clearRect(0, 0, w, h);
    breeze *= .97;
    for (const l of leaves) {
      const near = .35 + l.z;
      l.t += dt; l.turn += (l.spin + breeze * .6) * dt;
      l.y += dt * (.035 + .05 * near); l.x += dt * (.012 + .022 * Math.sin(l.t * 1.3) + breeze * .16 * near);
      if (l.y > 1.1 || l.x > 1.15 || l.x < -.15) Object.assign(l, fresh(true));
      const size = 15 + 46 * l.z;
      x.save(); x.translate(l.x * w, l.y * h); x.rotate(l.turn); x.scale(1, .35 + .65 * Math.abs(Math.cos(l.t * 1.1)));
      x.globalAlpha = .5 + .5 * l.z; x.drawImage(l.c, -size / 2, -size / 2, size, size); x.restore();
    }
  };
  const size = () => { const r = Math.min(devicePixelRatio, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * r; canvas.height = h * r; x.setTransform(r, 0, 0, r, 0, 0); draw(0); };
  const frame = t => {
    if (!on || still || document.hidden) { running = false; return; }
    draw(Math.min((t - last) / 1000, .05)); last = t; requestAnimationFrame(frame);
  };
  const start = () => { if (!running && on && !still && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  new ResizeObserver(size).observe(canvas);
  seen(canvas, v => { on = v; start(); });
  document.addEventListener('visibilitychange', start); document.addEventListener('motion', start);
  canvas.parentElement.addEventListener('pointermove', e => { if (px !== null) breeze = Math.max(-1.6, Math.min(1.6, breeze + (e.clientX - px) / 260)); px = e.clientX; });
  canvas.parentElement.addEventListener('pointerleave', () => px = null);
});
$('#pause').onclick = e => {
  still = !still; document.body.classList.toggle('still', still);
  e.target.textContent = still ? 'Play motion' : 'Pause motion';
  document.dispatchEvent(new Event('motion'));
};

/* ---- One leaf, six reviews: each turns as the page scrolls. ---- */
const X = [45, 120, 230, 385, 610, 930], HUE = ['#aeb3c8', '#ecc566', '#f0b43c', '#ee8a2e', '#dc4a26', '#b92a17'];
const bough = x => 62 - 34 * Math.sin(x / 1000 * Math.PI);
$('#branch').innerHTML = `<path d="M0 62${Array.from({ length: 50 }, (_, i) => `L${(i + 1) * 20} ${bough((i + 1) * 20).toFixed(1)}`).join('')}" fill="none" stroke="#6b4a3a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
  + X.map((x, i) => `<g class="leaf" transform="translate(${x} ${bough(x)})"><g class="sway" style="animation-delay:-${i * 1.3}s"><path d="M0 0q5 14 0 30" fill="none" stroke="#6b4a3a" stroke-width="2.5"/><g transform="translate(0 26) rotate(${[186, 174, 188, 176, 185, 177][i]}) scale(${1.25 + i * .22}) translate(-54 -61)"><path d="${LEAF}" fill="#d3d4dc"/><path class="hue" d="${LEAF}" fill="${HUE[i]}"/></g></g></g>`).join('');

/* ---- The phone. ---- */
const rest = ART[0], top = `<div class="top"><i lang="ja">休</i><span><b>Rest</b>N5 · Strokes: 6</span></div>`;
const GRID = '<path class="grid" d="M54.500 4V105M4 54.500H105"/>';
const mini = (c, i) => `<svg viewBox="24 20 60 50" style="--i:${i}"><path d="${LEAF}" fill="${c}"/></svg>`;
const hold = (name, a, b, c) => `<div class="hold">${name}<div><i style="--w:${a}%;--c:#aeb9ea"></i><i style="--w:${b}%;--c:#6478cf"></i><i style="--w:${c}%;--c:#26347f"></i></div></div>`;
const SCREENS = [
  `${top}<div class="card"><svg viewBox="-3 -3 115 115" aria-hidden="true">${picture(rest, 'opacity=".55"')}${ink(rest, 0, 'ink')}</svg><p class="cap">A <b>person</b> leans on a <b>tree</b> to rest.</p></div>`,
  `${top}<div class="tabs"><span class="now">Trace</span><span>Copy</span><span>From memory</span></div><div class="card"><svg viewBox="0 0 109 109" aria-hidden="true">${GRID}<g class="ink" opacity=".16">${rest.strokes.map(d => `<path stroke="#3346a8" pathLength="1" d="${d}"/>`).join('')}</g><g class="ink loop">${rest.strokes.map((d, i) => `<path stroke="#3346a8" pathLength="1" style="animation-delay:${i * .5}s" d="${d}"/>`).join('')}</g></svg></div>`,
  `<div class="card"><p class="ask" lang="ja">休む</p><p class="q">How is it read, and what does it mean?</p><p class="ans"><b lang="ja" style="font-size:24px">やすむ</b><br>to rest</p></div><button type="button" class="show">Show answer</button><div class="rate"><button type="button">Again</button><button type="button">Hard</button><button type="button" class="good">Good</button><button type="button">Easy</button></div>`,
  `<div class="card"><div class="stats"><span><b>58</b>cards studied</span><span><b>86%</b>remembered</span></div><b style="font-size:17px">This week</b><div class="week">${['#d3d4dc', '#f0b43c', '#dc4a26', '#dc4a26', '#f0b43c', '#dc4a26', '#b92a17'].map(mini).join('')}</div>${hold('Words', 42, 32, 26)}${hold('Kanji', 50, 32, 18)}<div class="key"><span style="--c:#aeb9ea">Learning</span><span style="--c:#6478cf">Familiar</span><span style="--c:#26347f">Long-term</span></div></div>`
].map(html => { const s = document.createElement('div'); s.className = 'screen'; s.innerHTML = `<div>${html}</div>`; return s; });
const steps = all('.steps li'), phone = $('#phone');
const ask = SCREENS[2].firstChild;
ask.querySelector('.show').onclick = () => { ask.classList.add('known'); ask.querySelector('.good').focus({ preventScroll: true }); };
ask.querySelectorAll('.rate button').forEach(b => b.onclick = () => { ask.classList.remove('known'); ask.querySelector('.show').focus({ preventScroll: true }); });
const step = i => {
  SCREENS.forEach((s, j) => s.classList.toggle('on', j === i));
  steps.forEach((s, j) => s.style.opacity = j === i ? 1 : .35);
  phone.style.setProperty('--turn', i % 2 ? '8deg' : '-9deg');
  phone.parentElement.style.setProperty('--glow', ['#ffe3a0', '#d5dcff', '#ffd3c6', '#ffcf9e'][i]);
};
const narrow = matchMedia('(max-width:900px)');
const place = () => {
  all('.steps .phone').forEach(p => p.remove());
  if (narrow.matches) SCREENS.forEach((s, i) => {
    const p = document.createElement('div'); p.className = 'phone'; p.append(s); steps[i].append(p);
    steps[i].style.opacity = ''; s.classList.add('on');
  }); else { phone.append(...SCREENS); step(0); }
};
narrow.onchange = place; place();
steps.forEach((s, i) => seen(s, on => { if (on && !narrow.matches) step(i); }, { rootMargin: '-50% 0px -49% 0px' }));

/* ---- Write a kanji: a stroke counts when it runs the right way, close enough to the true one. ---- */
const TREE = ["M19.5,39.86c2.45,0.57,5.23,0.8,8.04,0.57C40.75,39.38,63,36.5,79.78,36.15c2.8-0.06,4.54,0.1,7.34,0.5", "M51.75,10.5c1.19,1.19,2,3,2,5c0,8.65,0,55.15-0.14,74.75c-0.03,4.19-0.07,7.15-0.11,8.25", "M50.75,39.5c0,1.12-0.61,2.44-1.42,3.95C41.75,57.5,26.7,73.93,15.75,80.25", "M54.5,39c4.62,6,23,25.75,31.76,34.61c2.27,2.29,4.61,4.39,7.49,5.64"];
const pad = $('#pad'), tell = t => $('#pad-say').textContent = t, N = 14;
const SVG = (name, at) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in at) e.setAttribute(k, at[k]); return e; };
pad.innerHTML = GRID + TREE.map(d => `<path class="hint" d="${d}"/>`).join('') + '<g id="wrote"></g><circle class="dot" r="3"/>';
const truth = [...pad.querySelectorAll('.hint')].map(p => { const l = p.getTotalLength(); return Array.from({ length: N }, (_, i) => p.getPointAtLength(l * i / (N - 1))); });
const wrote = $('#wrote'), dot = pad.querySelector('.dot');
let done = 0, mine = null, pts = [];
const aim = () => { dot.style.display = done < 4 ? '' : 'none'; if (done < 4) { dot.setAttribute('cx', truth[done][0].x); dot.setAttribute('cy', truth[done][0].y); } pad.classList.toggle('won', done === 4); };
const accept = shown => {
  wrote.append(SVG('path', { class: shown ? 'done show' : 'done', d: TREE[done], pathLength: 1 })); done++; aim();
  tell(done === 4 ? 'You wrote 木 (き), tree.' : `Stroke ${done} of 4. Go on from the dot.`);
};
const even = p => {
  const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  const all = at.at(-1); let j = 1;
  return Array.from({ length: N }, (_, i) => { const t = all * i / (N - 1); while (j < p.length - 1 && at[j] < t) j++; const k = (t - at[j - 1]) / (at[j] - at[j - 1] || 1); return { x: p[j - 1].x + (p[j].x - p[j - 1].x) * k, y: p[j - 1].y + (p[j].y - p[j - 1].y) * k }; });
};
const spot = e => { const r = pad.getBoundingClientRect(); return { x: (e.clientX - r.left) * 109 / r.width, y: (e.clientY - r.top) * 109 / r.height }; };
pad.onpointerdown = e => { if (done === 4 || mine) return; pad.setPointerCapture(e.pointerId); pts = [spot(e)]; mine = SVG('path', { class: 'mine' }); wrote.append(mine); };
pad.onpointermove = e => { if (!mine) return; pts.push(spot(e)); mine.setAttribute('d', 'M' + pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')); };
pad.onpointerup = pad.onpointercancel = () => {
  if (!mine) return;
  const line = mine; mine = null;
  const off = pts.length > 2 ? even(pts).reduce((s, p, i) => s + Math.hypot(p.x - truth[done][i].x, p.y - truth[done][i].y), 0) / N : 99;
  line.style.opacity = 0; setTimeout(() => line.remove(), 400);
  if (off < 13) accept(); else tell('Not quite. Start at the dot and follow the pale stroke.');
};
$('#pad-show').onclick = () => { if (done === 4) again(); accept(true); };
const again = () => { wrote.replaceChildren(); done = 0; aim(); tell('Start at the dot and draw each stroke.'); };
$('#pad-again').onclick = again;
aim();

/* ---- Small demos ---- */
const replay = (el, name) => { el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); };
const SWAP = [['は', 'As for me, I’m going. (Others may not be.)'], ['が', 'I’m the one who will go. (Not someone else.)']];
const swap = i => { [$('#swap').textContent, $('#swap-en').textContent] = SWAP[i]; replay($('#swap'), 'flip'); press(all('[data-swap]'), b => +b.dataset.swap === i); };
all('[data-swap]').forEach(b => b.onclick = () => swap(+b.dataset.swap));
swap(0);
const POLITE = [['<ruby>食<rt>た</rt></ruby>べる？', 'Want to eat? To a friend.'], ['<ruby>食<rt>た</rt></ruby>べますか。', 'Will you eat? To someone you don’t know well.'], ['<ruby>召<rt>め</rt></ruby>し<ruby>上<rt>あ</rt></ruby>がりますか。', 'Would you care to eat? To a guest or customer.']];
const level = $('#level');
const polite = () => { [$('#polite').innerHTML, $('#polite-en').textContent] = POLITE[level.value]; replay($('#polite'), 'swapin'); level.setAttribute('aria-valuetext', ['Casual', 'Polite', 'Very polite'][level.value]); };
level.oninput = polite; polite();
all('[data-read]').forEach(b => b.onclick = () => { $('#read').className = 'big ' + b.dataset.read; press(all('[data-read]'), x => x === b); });
$('#wave').innerHTML = Array.from({ length: 30 }, (_, i) => `<i style="--i:${i};--h:${Math.round(28 + 70 * Math.abs(Math.sin(i * .9) * Math.cos(i * .31)))}"></i>`).join('');

/* ---- Courses ---- */
$('#drift').innerHTML = ['日一国人年大本中長出時行見月分後前生間上東今新金入立手学高円', '子目外言来気小山話女北午書名川水男電土木聞車何南白天母火花'].map(r => `<div>${r + r + r + r}</div>`).join('');
const STOPS = [['N5', 25, 62, 352], ['N4', 25, 262, 268], ['N3', 32, 206, 178], ['N2', 30, 336, 84]];
$('#mountain').innerHTML = `<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa0ec"/><stop offset="1" stop-color="#4a5dc4"/></linearGradient></defs>
  <path fill="#2b3a91" d="M250 400C380 300 440 220 486 196C540 226 610 340 720 400Z"/>
  <path fill="url(#m)" d="M-30 400C130 320 240 170 302 62Q336 44 372 62C420 160 480 300 620 400Z"/>
  <path fill="#3a4cb0" d="M352 50Q362 54 372 62C420 160 480 300 620 400H430C420 260 372 150 352 50Z"/>
  <path fill="#fff" d="M258 134C276 108 290 84 302 62Q336 44 372 62C382 84 392 106 404 130L384 118 366 144 342 116 318 146 296 120 276 142Z"/>
  <path id="trail" pathLength="1" d="M62 352C140 350 250 330 262 268S190 226 206 178 322 150 336 84"/>`
  + STOPS.map(([n, c, x, y]) => `<g class="stop" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="11" fill="#d9452b" stroke="#fff" stroke-width="4"/>${n === 'N2' ? `<text x="400" y="62">${n}</text><text class="u" x="444" y="62">${c} units</text>` : n === 'N3' ? `<text x="62" y="150">${n}</text><text class="u" x="106" y="150">${c} units</text>` : `<text x="${x + 22}" y="${y + (n === 'N5' ? 34 : 9)}">${n}</text><text class="u" x="${x + 66}" y="${y + (n === 'N5' ? 34 : 9)}">${c} units</text>`}</g>`).join('');

/* ---- Things that follow the scroll ---- */
const branch = $('#branch'), leaves = all('#branch .leaf'), mountain = $('#mountain'), stops = all('.stop');
const along = (el, from, to) => { const r = el.getBoundingClientRect(), v = (r.top + r.height / 2) / innerHeight; return Math.max(0, Math.min(1, (from - v) / (from - to))); };
let due = false;
const follow = () => {
  due = false;
  const b = calm ? 1 : along(branch, .95, .5), m = calm ? 1 : along(mountain, .95, .5);
  leaves.forEach((l, i) => l.classList.toggle('on', b >= (i + .6) / 6.6));
  $('#trail').style.setProperty('--left', 1.02 * (1 - m));
  stops.forEach((s, i) => s.classList.toggle('off', m < [.02, .36, .64, .97][i]));
};
const later = () => { if (!due) { due = true; requestAnimationFrame(follow); } };
addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); follow();

if (!calm) all('dd').forEach(d => {
  const to = +d.dataset.to, more = d.dataset.more || '', o = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    o.disconnect(); const t0 = performance.now();
    const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1400)); d.textContent = Math.round(to * (1 - (1 - k) ** 4)).toLocaleString('en') + (k === 1 ? more : ''); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }); o.observe(d);
});
}
