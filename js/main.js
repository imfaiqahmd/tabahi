{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------
   ALBUM III: add the preview tracks here.
   Google Drive: share each file as "Anyone with the link", then copy the
   ID from https://drive.google.com/file/d/THIS_PART/view
   Or put MP3s in /audio and use src instead of drive.
   { t: 'Track title', d: '3:41', drive: '1AbCdEf...' },
   { t: 'Track title', d: '2:58', src: 'audio/02.mp3' },
------------------------------------------------------------------- */
const ALBUM3 = [];

/* Icons for the dock */
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3a9 9 0 0 1 9 9"/>',
  record: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  play: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
  bars: '<path d="M5 20v-8M12 20V4M19 20v-5"/>',
  paper: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M18 14c2.2.3 3.4 1.8 3.8 4.5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  bag: '<path d="M5 8h14l-1.2 13H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  horns: '<path d="M8.5 21v-4.2L6.2 13.6V4.8a1.3 1.3 0 0 1 2.6 0v5.4"/><path d="M8.8 10.2V8.6a1.1 1.1 0 0 1 2.2 0v1.6"/><path d="M11 10V8.8a1.1 1.1 0 0 1 2.2 0V10"/><path d="M13.2 10.4V4.8a1.3 1.3 0 0 1 2.6 0v8.6l-2 3.4V21"/><path d="M8.8 12.5c1.6-.8 3.2-.8 4.4 0"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* Embers rising inside the logo outlines */
const em = $('embers');
if (em && !reduce) {
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const ns = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 46; i++) {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', (60 + r() * 1280).toFixed(0));
    c.setAttribute('cy', (860 + r() * 80).toFixed(0));
    c.setAttribute('r', (3 + r() * 9).toFixed(1));
    c.setAttribute('fill', r() > .5 ? '#ffb38a' : '#ff4d2e');
    c.setAttribute('class', 'ember');
    c.style.animationDuration = (5 + r() * 7).toFixed(1) + 's';
    c.style.animationDelay = (-r() * 10).toFixed(1) + 's';
    em.appendChild(c);
  }
}

/* ---------------- Full-page deck ---------------- */
const root = document.documentElement, track = $('track');
const pages = [...document.querySelectorAll('.page')];
const N = pages.length;
let cur = 0, lock = false, unlockAt = 0, lastWheel = 0, acc = 0, accT;
const touchy = matchMedia('(pointer:coarse)').matches;
const DUR = reduce ? 10 : touchy ? 800 : 1050;
if (touchy) root.style.setProperty('--dur', '800ms');
root.classList.add('fp', 'entered');

const dock = $('dock');
dock.innerHTML = `<button type="button" class="home-btn" data-go="0" aria-label="Home">${svg('home')}</button><button type="button" id="upBtn" aria-label="Previous section">${svg('up')}</button><button type="button" id="downBtn" aria-label="Next section">${svg('down')}</button>` +
  `<span class="sep" aria-hidden="true"></span><button type="button" class="snd" id="snd" aria-label="Play Run For Your Life" hidden>${svg('mute')}</button>`;
const tip = document.createElement('div'); tip.className = 'dock-tip'; document.body.appendChild(tip);
dock.querySelectorAll('button:not(.snd)').forEach(b => {
  b.addEventListener('mouseenter', () => { const r = b.getBoundingClientRect(); tip.textContent = b.getAttribute('aria-label'); tip.style.left = (r.left + r.width / 2) + 'px'; tip.classList.add('show'); });
  b.addEventListener('mouseleave', () => tip.classList.remove('show'));
});
const upBtn = $('upBtn'), downBtn = $('downBtn');
upBtn.addEventListener('click', () => { lock = false; go(cur - 1); });
downBtn.addEventListener('click', () => { lock = false; go(cur + 1); });

const render = () => {
  track.style.setProperty('--cur', cur);
  pages.forEach((p, i) => {
    p.style.setProperty('--d', i - cur);
    p.classList.toggle('on', i === cur);
    p.inert = i !== cur;
    p.setAttribute('aria-hidden', i !== cur);
  });
  upBtn.disabled = cur === 0; downBtn.disabled = cur === N - 1;
  tip.classList.remove('show');
  const id = pages[cur].id;
  if (location.hash.slice(1) !== id) history.replaceState(null, '', cur === 0 ? location.pathname + location.search : '#' + id);
};
const go = n => {
  n = Math.max(0, Math.min(N - 1, n));
  if (n === cur) return;
  const dir = n > cur ? 1 : -1;
  cur = n; lock = true; unlockAt = performance.now() + DUR;
  riffCut(dir);
  render();
  onEnter(pages[cur]);
  const pin = pages[cur].querySelector('.pin'); if (pin) pin.scrollTop = 0;
  tip.classList.remove('show');
  if (typeof autoFans === 'function') autoFans();
  wake();
};
const scroller = () => pages[cur].querySelector('.pin');
/* load embeds only for the current and neighbouring sections */
function wake() { for (let i = Math.max(0, cur - 1); i <= Math.min(N - 1, cur + 1); i++) pages[i].querySelectorAll('iframe[data-src]').forEach(f => { f.src = f.dataset.src; f.removeAttribute('data-src'); }); }
setTimeout(wake, 0);
const canScroll = (el, dir) => false && el && el.scrollHeight > el.clientHeight + 30 && (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 4 : el.scrollTop > 4);
const markFits = () => pages.forEach(p => {
  const s = p.querySelector('.pin'); if (!s) return;
  const kids = [...s.children];
  kids.forEach(k => k.style.zoom = '');
  s.scrollTop = 0;
  for (let n = 0; n < 3; n++) {
    const over = s.scrollHeight - s.clientHeight;
    if (over <= 1) break;
    const cur = parseFloat(kids[0].style.zoom || 1);
    const z = Math.max(.6, cur * (s.clientHeight - 4) / s.scrollHeight);
    kids.forEach(k => k.style.zoom = z.toFixed(3));
  }
  s.classList.add('fits');
});
addEventListener('resize', markFits); addEventListener('load', markFits); setTimeout(markFits, 600);

addEventListener('wheel', e => {
  if (e.target.closest('.gallery,.map-scroll') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const dir = Math.sign(e.deltaY); if (!dir) return;
  if (!lock && canScroll(scroller(), dir)) return;
  e.preventDefault();
  const now = performance.now(), gap = now - lastWheel; lastWheel = now;
  if (lock) { if (now > unlockAt && gap > 160) lock = false; else return; }
  acc += e.deltaY; clearTimeout(accT); accT = setTimeout(() => acc = 0, 220);
  if (Math.abs(acc) >= 30) { acc = 0; go(cur + dir); }
}, { passive: false });

let ty = 0, tx = 0, tStart = 0, edgeOK = { up: true, down: true };
addEventListener('touchstart', e => {
  ty = e.touches[0].clientY; tx = e.touches[0].clientX; tStart = performance.now();
  const s = scroller(); edgeOK = { down: !canScroll(s, 1), up: !canScroll(s, -1) };
}, { passive: true });
addEventListener('touchend', e => {
  const dy = ty - e.changedTouches[0].clientY, dx = tx - e.changedTouches[0].clientX;
  if (Math.abs(dy) < 50 || Math.abs(dx) > Math.abs(dy) || performance.now() - tStart > 900) return;
  if (lock && performance.now() < unlockAt - 250) return;
  lock = false;
  if (dy > 0 && edgeOK.down) go(cur + 1);
  if (dy < 0 && edgeOK.up) go(cur - 1);
}, { passive: true });

addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select,[contenteditable]')) return;
  const k = e.key;
  let dir = 0;
  if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) dir = 1;
  else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) dir = -1;
  else if (k === 'Home') { e.preventDefault(); return go(0); }
  else if (k === 'End') { e.preventDefault(); return go(N - 1); }
  if (!dir) return;
  e.preventDefault();
  const s = scroller();
  if (canScroll(s, dir)) { s.scrollBy({ top: dir * s.clientHeight * .7, behavior: reduce ? 'auto' : 'smooth' }); return; }
  if (lock && performance.now() < unlockAt) return;
  lock = false; go(cur + dir);
});

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { lock = false; go(+g.dataset.go); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a) { const i = pages.findIndex(p => '#' + p.id === a.getAttribute('href')); if (i > -1) { e.preventDefault(); lock = false; go(i); } }
});
addEventListener('hashchange', () => { const i = pages.findIndex(p => '#' + p.id === location.hash); if (i > -1) { lock = false; go(i); } });
const start = pages.findIndex(p => '#' + p.id === location.hash);
if (start > 0) { track.style.transition = 'none'; cur = start; render(); requestAnimationFrame(() => requestAnimationFrame(() => track.style.transition = '')); } else render();

/* Slight mouse parallax on the hero */
const hb = document.querySelector('.hero-bg img'), hi = $('heroIn');
if (!reduce && matchMedia('(pointer:fine)').matches) {
  addEventListener('pointermove', e => {
    if (cur !== 0) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    hb.style.translate = `${x * -18}px ${y * -12}px`;
    hi.style.transform = `translate(${x * 10}px,${y * 6}px)`;
  });
}


/* ---------------- Riff-cut, glitch, count-up, grain ---------------- */
const cut = document.createElement('div'); cut.className = 'cut'; cut.setAttribute('aria-hidden', 'true');
cut.innerHTML = '<div class="flash"></div><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path class="crack" pathLength="1"/><path class="core" pathLength="1"/></svg>';
document.body.appendChild(cut);
const crackPath = dir => {
  let s = Math.floor(Math.random() * 1e6) + 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const y0 = dir > 0 ? 180 + r() * 200 : 620 + r() * 200, y1 = dir > 0 ? 620 + r() * 200 : 180 + r() * 200;
  let d = `M-20 ${y0.toFixed(0)}`, x = -20;
  while (x < 1020) { x += 40 + r() * 70; const t = Math.min(1, (x + 20) / 1040); const y = y0 + (y1 - y0) * t + (r() - .5) * 120; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
  return d;
};
const riffCut = dir => {
  if (reduce) return;
  const d = crackPath(dir);
  cut.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
  cut.classList.remove('go'); void cut.offsetWidth; cut.classList.add('go');
  track.classList.remove('shake'); void track.offsetWidth; track.classList.add('shake');
};
document.querySelectorAll('.title').forEach(t => t.dataset.text = t.textContent.replace(/\s+/g, ' ').trim());
const glitched = new WeakSet();
const countUp = page => {
  page.querySelectorAll('.stats b').forEach((b, i) => {
    const raw = b.dataset.raw || (b.dataset.raw = b.textContent.trim());
    const m = raw.match(/^([\d.]+)(.*)$/); if (!m) return;
    const end = parseFloat(m[1]), suf = m[2], t0 = performance.now() + 420 + i * 120, dur = 1100;
    b.classList.remove('land'); b.textContent = '0' + suf;
    const tick = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      b.textContent = Math.round(end * e) + suf;
      if (p < 1) requestAnimationFrame(tick); else { b.textContent = raw; void b.offsetWidth; b.classList.add('land'); }
    };
    requestAnimationFrame(tick);
  });
};
function onEnter(page) {
  const t = page.querySelector('.title');
  if (t && !glitched.has(t) && !reduce) { glitched.add(t); t.classList.add('glitch', 'run'); setTimeout(() => t.classList.remove('run', 'glitch'), 1100); }
  if (page.id === 'numbers' && !reduce) countUp(page);
}
{ // film grain texture, drawn once
  const c = document.createElement('canvas'); c.width = c.height = 220;
  const x = c.getContext('2d'), im = x.createImageData(220, 220);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0);
  const g = document.createElement('div'); g.className = 'grain'; g.setAttribute('aria-hidden', 'true');
  g.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
  document.body.appendChild(g);
}

/* ---------------- Videos ---------------- */
const V = [
  ['-uMUWv5BdWM', 'Run For Your Life', 'Shot on Karachi’s streets, 2022'],
  ['Sm90jbFsGrc', 'Politricks', 'First music video, 2022'],
  ['qlOBKtFlohs', 'Obsidian', '350k+ views, 2023'],
  ['J1azB9PutYM', 'Survive or Die', 'Single, 2022'],
  ['YWmJhXq2wnM', 'Thrash for Justice', 'Full album stream']
];
const vm = $('vmain'), vl = $('vlist');
const thumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const big = (id, el) => {
  const im = new Image();
  im.onload = () => { if (im.naturalWidth > 200) el.style.backgroundImage = `url(${im.src})`; else el.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/sddefault.jpg)`; };
  im.onerror = () => { el.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/sddefault.jpg)`; };
  im.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
};
const setMain = (i, play) => {
  const [id, t] = V[i];
  vm.classList.toggle('on', !!play);
  vm.style.backgroundImage = `url(${thumb(id)})`; big(id, vm);
  vm.dataset.i = i;
  vm.innerHTML = play
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : '';
  vl.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', j === i));
  if (play) pauseBgm();
};
vl.innerHTML = V.map((v, i) => `<li><button type="button" data-v="${i}"><span class="th" style="background-image:url(${thumb(v[0])})"></span><span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span></button></li>`).join('');
vl.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setMain(+b.dataset.v, true); });
vm.setAttribute('role', 'button'); vm.tabIndex = 0; vm.setAttribute('aria-label', 'Play video');
vm.addEventListener('click', () => { if (!vm.classList.contains('on')) setMain(+vm.dataset.i, true); });
vm.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !vm.classList.contains('on')) { e.preventDefault(); e.stopPropagation(); setMain(+vm.dataset.i, true); } });
setMain(0, false);


/* ---------------- Fans map ---------------- */
const PTS = [{"n": "United States", "x": 247.8, "y": 161.3}, {"n": "Canada", "x": 265.8, "y": 108}, {"n": "Mexico", "x": 223.9, "y": 210}, {"n": "Brazil", "x": 352.9, "y": 321.4}, {"n": "Argentina", "x": 330.4, "y": 398.5}, {"n": "Chile", "x": 313, "y": 393.5}, {"n": "Colombia", "x": 297.1, "y": 274.5}, {"n": "Peru", "x": 294.1, "y": 316.3}, {"n": "Venezuela", "x": 316.6, "y": 264.2}, {"n": "Ecuador", "x": 282.3, "y": 291.7}, {"n": "Uruguay", "x": 352.4, "y": 392.8}, {"n": "Bolivia", "x": 322.6, "y": 340.7}, {"n": "Costa Rica", "x": 267.2, "y": 255}, {"n": "Guatemala", "x": 251.9, "y": 236.6}, {"n": "Panama", "x": 278.2, "y": 259.7}, {"n": "Puerto Rico", "x": 318.2, "y": 228.4}, {"n": "Dominican Republic", "x": 307.4, "y": 226.3}, {"n": "United Kingdom", "x": 494.3, "y": 114.6}, {"n": "Ireland", "x": 480.6, "y": 116.6}, {"n": "Germany", "x": 525, "y": 123.2}, {"n": "France", "x": 505.7, "y": 137.4}, {"n": "Netherlands", "x": 512.7, "y": 119.6}, {"n": "Belgium", "x": 511.3, "y": 124.4}, {"n": "Luxembourg", "x": 514.8, "y": 127.1}, {"n": "Switzerland", "x": 520.3, "y": 136.4}, {"n": "Austria", "x": 534.8, "y": 133.9}, {"n": "Italy", "x": 531, "y": 146.9}, {"n": "Spain", "x": 490.9, "y": 156.9}, {"n": "Portugal", "x": 479.5, "y": 159.2}, {"n": "Denmark", "x": 521.9, "y": 107.3}, {"n": "Norway", "x": 520.3, "y": 93.2}, {"n": "Sweden", "x": 536.3, "y": 89.1}, {"n": "Finland", "x": 557.6, "y": 83.8}, {"n": "Iceland", "x": 459.4, "y": 81.7}, {"n": "Poland", "x": 546.7, "y": 119.9}, {"n": "Czechia", "x": 537.3, "y": 127.2}, {"n": "Slovakia", "x": 547.7, "y": 130.4}, {"n": "Hungary", "x": 547.9, "y": 135.3}, {"n": "Slovenia", "x": 536.8, "y": 138.6}, {"n": "Croatia", "x": 539.9, "y": 140.5}, {"n": "Serbia", "x": 552.3, "y": 144.6}, {"n": "Bosnia and Herzegovina", "x": 544.7, "y": 144.7}, {"n": "Montenegro", "x": 548.7, "y": 149.1}, {"n": "North Macedonia", "x": 555.2, "y": 153}, {"n": "Albania", "x": 551.1, "y": 154.4}, {"n": "Greece", "x": 558, "y": 159.8}, {"n": "Bulgaria", "x": 563.8, "y": 149.2}, {"n": "Romania", "x": 562.2, "y": 139.4}, {"n": "Moldova", "x": 570.4, "y": 135.2}, {"n": "Ukraine", "x": 576.6, "y": 128.9}, {"n": "Belarus", "x": 566.7, "y": 115.5}, {"n": "Lithuania", "x": 556.2, "y": 110.1}, {"n": "Latvia", "x": 558, "y": 105.4}, {"n": "Estonia", "x": 559.4, "y": 100}, {"n": "Russia", "x": 615.4, "y": 102}, {"n": "Georgia", "x": 610.4, "y": 151.1}, {"n": "Armenia", "x": 615, "y": 157.1}, {"n": "Turkey", "x": 591.1, "y": 161.1}, {"n": "Cyprus", "x": 586.3, "y": 174.4}, {"n": "Israel", "x": 592.6, "y": 185.5}, {"n": "Lebanon", "x": 594.2, "y": 177.7}, {"n": "Jordan", "x": 597.4, "y": 186.3}, {"n": "Egypt", "x": 580.3, "y": 201.8}, {"n": "Morocco", "x": 476.8, "y": 191.1}, {"n": "Tunisia", "x": 525.1, "y": 177.1}, {"n": "Algeria", "x": 507, "y": 196.6}, {"n": "Saudi Arabia", "x": 620.7, "y": 209.5}, {"n": "United Arab Emirates", "x": 646.8, "y": 210.1}, {"n": "Qatar", "x": 637.9, "y": 205.5}, {"n": "Bahrain", "x": 635.9, "y": 203.2}, {"n": "Kuwait", "x": 626.7, "y": 192.6}, {"n": "Oman", "x": 652.6, "y": 220.9}, {"n": "Iran", "x": 643.6, "y": 182.2}, {"n": "Iraq", "x": 615.3, "y": 180.6}, {"n": "Pakistan", "x": 684, "y": 190.7}, {"n": "India", "x": 715.5, "y": 213.6}, {"n": "Bangladesh", "x": 743.9, "y": 210.1}, {"n": "Sri Lanka", "x": 723.6, "y": 262.6}, {"n": "Nepal", "x": 724.4, "y": 196}, {"n": "Kazakhstan", "x": 665, "y": 132.6}, {"n": "Uzbekistan", "x": 660.9, "y": 152.4}, {"n": "Indonesia", "x": 804.9, "y": 309.6}, {"n": "Malaysia", "x": 783.1, "y": 274.2}, {"n": "Singapore", "x": 788.4, "y": 282.7}, {"n": "Philippines", "x": 833.3, "y": 235.8}, {"n": "Thailand", "x": 777.6, "y": 238.5}, {"n": "Vietnam", "x": 790.9, "y": 235.6}, {"n": "Japan", "x": 858.3, "y": 168.9}, {"n": "South Korea", "x": 832.5, "y": 169.5}, {"n": "Taiwan", "x": 827.1, "y": 210.6}, {"n": "China", "x": 768.4, "y": 168.5}, {"n": "Australia", "x": 861.3, "y": 369.7}, {"n": "New Zealand", "x": 943.9, "y": 419.3}, {"n": "South Africa", "x": 567.2, "y": 380.5}, {"n": "Kenya", "x": 605, "y": 285.1}, {"n": "Nigeria", "x": 522.3, "y": 256.2}, {"n": "Malta", "x": 537.6, "y": 171.3}];
const FAN = [
  'Now that’s something different from just reading negative things in the media about Pakistan.',
  'These boys seriously f*n ROCK! Stadiums heading your way, lads!',
  ['United States', 'I would absolutely pay to see them. Any day of the week. Much love from the US!'],
  'I’m a little bit surprised tbh, but in a good way! Awesome!! 🤘',
  'Tear it up. Music connects us all.',
  'Kind of sounded like Dark Angel in the beginning 🤘 Music is for ALL!!!',
  ['United States', 'OH F**K YEAH!!! JUST CRANKS!!! Chicago here!!!'],
  'What the hell!!! That’s so f*cking good 🤘🔥',
  'This is kick-ass metal! Subscribed and passing this on. You guys keep it up!!!',
  'The song in itself is pure thrash. Mosh on, boys. Metal is universal 🤘',
  'The next big thing.',
  'While Metallica continues to rot, in Pakistan boys are doing business… Tabahi!!!',
  'Metal has no skin color nor country. Amazed of them being a part of the metal community ❤️',
  'Hell yeah!!! This is some of the best thrash I’ve heard in a long time! And from Pakistan too?!',
  'Horns up! Pakistani old school thrash metal sound, hell yeah!',
  'Not even gonna lie, this is sick. These guys have that old 80s thrash sound and I’m loving it.',
  'This is an epic moment. The first time I like music from Pakistan 🤘',
  'Kreator, Pakistani version.',
  'They are pathfinders to their country 🤘',
  'This is dope. New tunes with compliments from 80’s thrash.',
  'Better than new Metallica, that’s fo sho.',
  'Kudos to our Pakistani metal brothers 🤘🤘🤘',
  'Metal has no borders, no passport needed to thrash it up.',
  'Pakistan could do with some home made metal heroes!',
  'Proper thrash. Finally bands from underrepresented countries getting the love and recognition they deserve.',
  'OMG this is killer!!! Metal has no boundaries.',
  'Wow, that’s awesome. I know what I’m gonna listen to in the truck today!!!',
  'So happy to see metal creativity coming from all parts of the globe. Well done boys, keep thrashing.',
  'No disrespect to Metallica, but musically better than Lux Æterna.'
];
const LOCAL = FAN.filter(f => Array.isArray(f)), POOL = FAN.filter(f => !Array.isArray(f));
const map = $('map'), pop = $('pop'), ms = $('mapScroll'), fanCard = $('fanCard');
const W0 = 1000, H0 = 500;
map.insertAdjacentHTML('beforeend', PTS.map((p, i) => `<button type="button" class="horn${p.n === 'Pakistan' ? ' home' : ''}" data-h="${i}" style="left:${(p.x / W0 * 100).toFixed(2)}%;top:${(p.y / H0 * 100).toFixed(2)}%;--dl:${(i * 0.37 % 2.6).toFixed(2)}s" aria-label="${esc(p.n)}">🤘</button>`).join(''));
const horns = [...map.querySelectorAll('.horn')];
let fanIdx = 0, fanTimer, popHide;
const showFan = (i, auto) => {
  const p = PTS[i], b = horns[i];
  horns.forEach(h => h.classList.toggle('on', h === b));
  const home = p.n === 'Pakistan';
  const own = LOCAL.filter(f => f[0] === p.n);
  const q = home ? 'Metal is our survival, our freedom.' : own.length && (fanIdx++ % 2 === 0) ? own[fanIdx % own.length][1] : POOL[fanIdx++ % POOL.length];
  pop.innerHTML = `<small>${esc(home ? 'Karachi, Pakistan' : p.n)}</small><q>${esc(q)}</q>${home ? '<span>Tabahi, in Courrier international, 2025</span>' : ''}`;
  const mw = map.clientWidth, mh = map.clientHeight, x = p.x / W0 * mw, y = p.y / H0 * mh;
  const pw = pop.offsetWidth, ph = pop.offsetHeight;
  let left = x + 18, top = y - ph - 14;
  if (left + pw > mw) left = x - pw - 18;
  if (left < 0) left = Math.max(0, Math.min(mw - pw, x - pw / 2));
  if (top < 0) top = y + 18;
  if (innerWidth < 640) { ms.scrollTo({ left: x - ms.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  pop.style.left = left + 'px'; pop.style.top = top + 'px';
  pop.classList.add('show');
  if (innerWidth < 640) {
    fanCard.classList.add('fade');
    setTimeout(() => { fanCard.innerHTML = `<small>${esc(home ? 'Karachi, Pakistan' : p.n)}</small><q>${esc(q)}</q>${home ? '<span>Tabahi, in Courrier international, 2025</span>' : ''}`; fanCard.classList.remove('fade'); }, 180);
  }
  clearTimeout(popHide); if (auto) popHide = setTimeout(() => pop.classList.remove('show'), 3600);
};
map.addEventListener('click', e => {
  const b = e.target.closest('.horn');
  if (b) { clearInterval(fanTimer); fanTimer = null; showFan(+b.dataset.h, false); }
  else { pop.classList.remove('show'); horns.forEach(h => h.classList.remove('on')); }
});
const fanPage = pages.findIndex(p => p.id === 'fans');
const fanOrder = [...horns.keys()].sort((a, b) => ((a * 7919) % 101) - ((b * 7919) % 101));
let fk = -1;
const fanStep = (d, auto) => { fk = (fk + d + fanOrder.length) % fanOrder.length; showFan(fanOrder[fk], auto && innerWidth >= 640); };
$('fanNext').addEventListener('click', () => { clearInterval(fanTimer); fanTimer = null; fanStep(1, false); });
$('fanPrev').addEventListener('click', () => { clearInterval(fanTimer); fanTimer = null; fanStep(-1, false); });
const centerMap = () => { if (ms.scrollWidth > ms.clientWidth) ms.scrollLeft = (680 / 1000) * map.clientWidth - ms.clientWidth / 2; };
const autoFans = () => {
  centerMap();
  clearInterval(fanTimer); fanTimer = null;
  if (cur !== fanPage || reduce) return;
  setTimeout(() => { if (cur === fanPage) fanStep(1, true); }, 1400);
  fanTimer = setInterval(() => { if (cur === fanPage) fanStep(1, true); }, innerWidth < 640 ? 5200 : 4200);
};
autoFans();

/* ---------------- Press ---------------- */
const P = [
  ['24.hu', 'Hungary, 2025', 'Feature: “People here think it’s Satan’s music”, a ride through Karachi with the only Pakistani thrash band.', 'https://24.hu/kultura/2025/05/01/pakisztan-egyetlen-thrash-metal-zenekara-riport-tabahi-karacsi-iszlam/'],
  ['Courrier international', 'France, 2025', '“Le metal est notre survie, notre liberté”: the 24.hu story, republished in print (no. 1807).', ''],
  ['Marunouchi Muzik Magazine', 'Japan, 2023', 'Album review (10/10) and interview with Faiq Ahmed.', 'https://sin23ou.heavy.jp/?p=20115'],
  ['Sputnikmusic', 'US, 2025', 'User review, 4.0: old-school thrash with modern, organic production.', 'https://www.sputnikmusic.com/review/89435/Tabahi-Thrash-for-Justice'],
  ['Metal Archives', 'Worldwide, 2025', 'User review, 80%.', 'https://www.metal-archives.com/albums/Tabahi/Thrash_for_Justice/1166355'],
  ['Terapija.net', 'Slovenia, 2014–22', 'Interview in 2014; “Run For Your Life” feature in 2022.', 'http://www.terapija.net/english.asp?ID=31518'],
  ['MHF Mag', 'Online, 2016', 'Review of the self-titled debut.', 'https://mhf-mag.com/tabahis-self-titled-debut-review/'],
  ['Unite Asia', 'Asia, 2021–23', 'Six features, from “Hona Hai” to Thrash for Justice.', 'https://uniteasia.org/come-celebrate-pakistani-thrash-metal-act-tabahis-second-full-length-pakistan/'],
  ['Metal Temple', 'Greece, 2023', 'Album review.', 'https://metal-temple.com/?p=128476'],
  ['All Time Metal', 'Greece, 2023', 'Interview with Faiq Ahmed on making metal in Karachi.', 'https://alltimemetal.blogspot.com/2023/10/tabahi-name-means-destruction-only.html'],
  ['Concreteweb', 'Belgium, 2023', 'Album review.', 'https://concreteweb.be/reviews/tabahi'],
  ['Metal-Roos', 'Australia, 2023', 'Album release news.', 'https://metal-roos.com.au/tabahi-thrash-metal-from-pakistan-released-new-album-thrash-for-justice/'],
  ['Pete’s Rock News and Views', 'UK, 2023', 'Interview.', 'https://petesrocknewsandviews.com/tabahi-interview/'],
  ['Kronos Mortus', 'US, 2022', '“Survive or Die” premiere.', 'https://kronosmortusnews.com/2022/11/14/thrash-metal-from-pakistan-tabahi/'],
  ['The Metal Bulletin', 'US, 2014', 'Interview and free album.', 'https://metalbulletin.blogspot.com/2014/04/interview-and-free-album-by-thrashers.html'],
  ['The News on Sunday, Instep', 'Pakistan, 2014', '“Metal Messiahs”: Pakistan’s first thrash metal album.', 'https://www.thenews.com.pk/tns/detail/556116-metal-messiahs']
];
$('plist').innerHTML = P.map(p => `<details><summary>${esc(p[0])}<span>${esc(p[1])}</span></summary><p>${esc(p[2])}${p[3] ? ` <a href="${esc(p[3])}">Read ↗</a>` : ''}</p></details>`).join('');

$('morePress').addEventListener('click', e => { $('plist').classList.add('all'); e.currentTarget.hidden = true; markFits(); });

/* ---------------- Gallery ---------------- */
const G = [['faiq-shirt','Faiq in the Politricks shirt'],['daniyal-band','Daniyal with the white bass'],['crowd','With kids in a Karachi neighbourhood'],['truck-yellow','Horns up in front of a painted truck'],['studio','In the studio with guitar and bass'],['truck-tree','Under a tree with painted trucks'],['dsc00612','Both members looking up from an alley'],['dsc00420','Daniyal mid-shout in an alley'],['dsc00465','Faiq with the blue Explorer'],['photo-3','Walking an empty Karachi street'],['dsc00442','Daniyal in a wired alley'],['photo-2','Among the electricity meters'],['dsc00620','Faiq from above'],['dsc00493','In front of the meter wall'],['photo-1','A street of closed shutters'],['early-lineup','An early lineup']];
const gal = $('gallery');
gal.innerHTML = G.map(g => `<figure><img src="img/${g[0]}.webp" alt="${esc(g[1])}" loading="lazy"></figure>`).join('');
const step = d => gal.scrollBy({ left: d * Math.min(gal.clientWidth * .8, 640), behavior: reduce ? 'auto' : 'smooth' });
$('galPrev').onclick = () => step(-1); $('galNext').onclick = () => step(1);
gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.stopPropagation(); step(1); } if (e.key === 'ArrowLeft') { e.stopPropagation(); step(-1); } });

/* ---------------- Album III ---------------- */
const pl = $('player');
if (!ALBUM3.length) {
  pl.innerHTML = `<div class="locked"><span class="t">Preview on request</span><p>Email <b>tabahithrash@gmail.com</b> and the band will send a private stream of the full album.</p><ul><li>Unreleased</li><li>Mixed and mastered</li><li>ShockStudios, Karachi</li></ul></div>`;
} else {
  const hasAudio = ALBUM3.some(a => a.src);
  pl.innerHTML = `<ol class="tracks">${ALBUM3.map((a, i) => `<li><button type="button" data-i="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span>${esc(a.t)}</span><span class="d">${esc(a.d || '')}</span></button></li>`).join('')}</ol>` +
    (hasAudio ? `<div class="bar"><button type="button" id="pp" aria-label="Play">▶</button><input type="range" id="seek" min="0" max="100" value="0" aria-label="Position"><span id="tm">0:00</span></div>` : '');
  const au = new Audio(); let c = -1;
  const fmt = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const mark = i => pl.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-current', b.dataset.i == i));
  const play = i => {
    const a = ALBUM3[i]; mark(i); pauseBgm();
    if (a.drive) {
      const li = pl.querySelector(`[data-i="${i}"]`).parentElement;
      if (!li.querySelector('iframe')) li.insertAdjacentHTML('beforeend', `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(a.drive)}/preview" title="${esc(a.t)}" allow="autoplay"></iframe>`);
      au.pause(); return;
    }
    if (i !== c) { c = i; au.src = a.src; }
    au.play().catch(() => {});
  };
  pl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) play(+b.dataset.i); });
  if (hasAudio) {
    $('pp').onclick = () => { if (c < 0) play(ALBUM3.findIndex(a => a.src)); else au.paused ? au.play() : au.pause(); };
    au.onplay = () => { $('pp').textContent = '❚❚'; $('pp').setAttribute('aria-label', 'Pause'); };
    au.onpause = () => { $('pp').textContent = '▶'; $('pp').setAttribute('aria-label', 'Play'); };
    au.ontimeupdate = () => { if (au.duration) { $('seek').value = au.currentTime / au.duration * 100; $('tm').textContent = fmt(au.currentTime); } };
    $('seek').oninput = e => { if (au.duration) au.currentTime = e.target.value / 100 * au.duration; };
  }
}

/* ---------------- Background song ----------------
   Plays quietly (25%). Browsers decide whether sound may start before the
   visitor interacts: if they block it, the song starts on the first click,
   tap or key press instead. */
const bgm = $('bgm'), snd = $('snd');
const VOL = .25;
let wantSound = true, gainReady = false, actx = null;
function pauseBgm() { if (bgm && !bgm.paused) { bgm.pause(); wantSound = false; setSnd(); } }
const setSnd = () => { const on = !bgm.paused; snd.classList.toggle('on', on); snd.innerHTML = svg(on ? 'sound' : 'mute'); snd.setAttribute('aria-label', on ? 'Pause Run For Your Life' : 'Play Run For Your Life'); };
const lower = () => {
  if (gainReady) return; gainReady = true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = actx = new AC(), src = ctx.createMediaElementSource(bgm), g = ctx.createGain();
    g.gain.value = VOL; src.connect(g).connect(ctx.destination); bgm.volume = 1;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (e) { bgm.volume = VOL; }
};
bgm.volume = VOL;
snd.hidden = false; dock.classList.add('has-snd'); setSnd();
bgm.addEventListener('pause', setSnd); bgm.addEventListener('play', setSnd);
bgm.addEventListener('error', () => { snd.hidden = true; dock.classList.remove('has-snd'); });
const startSong = () => { lower(); if (actx && actx.state === 'suspended') actx.resume().catch(() => {}); if (!wantSound || !bgm.paused) return Promise.resolve(); return bgm.play().then(setSnd); };
snd.addEventListener('click', () => { if (bgm.paused) { wantSound = true; startSong().catch(() => {}); } else { bgm.pause(); wantSound = false; setSnd(); } });
/* "Thrash it up" prompt: the song only plays when the visitor asks for it */
const nudge = document.createElement('button');
nudge.type = 'button'; nudge.className = 'nudge'; nudge.innerHTML = 'Thrash it up <span aria-hidden="true">🤘</span>';
nudge.setAttribute('aria-label', 'Play Run For Your Life');
document.body.appendChild(nudge);
const placeNudge = () => { const r = snd.getBoundingClientRect(); nudge.style.left = (r.left + r.width / 2) + 'px'; nudge.style.bottom = (innerHeight - r.top + 12) + 'px'; };
const hideNudge = () => { nudge.classList.remove('show'); setTimeout(() => nudge.hidden = true, 300); };
wantSound = false;
setTimeout(() => { if (bgm.paused && !snd.hidden) { placeNudge(); nudge.classList.add('show'); setTimeout(() => { if (!nudge.hidden) hideNudge(); }, 3000); } }, 2200);
addEventListener('resize', placeNudge);
nudge.addEventListener('click', () => { wantSound = true; startSong().catch(() => {}); hideNudge(); });
snd.addEventListener('click', hideNudge);

/* Social links */
const S = [['Spotify','https://open.spotify.com/artist/0qx95WVvWqed2z34wQYYgc','M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z'],['Bandcamp','https://tabahi.bandcamp.com','M0 18.75l7.437-13.5H24l-7.438 13.5H0z'],['Apple Music','https://music.apple.com/us/artist/tabahi/1552967491','M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z'],['YouTube','https://www.youtube.com/channel/UCsjYhfhiqVqUNXXaq7zhK7w','M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],['Instagram','https://www.instagram.com/tabahithrash/','M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'],['Facebook','https://www.facebook.com/tabahithrash','M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'],['Deezer','https://www.deezer.com/en/artist/122967222','M.693 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807C.312 4.41 0 5.666 0 7.217s.312 2.808.693 2.808ZM21.038 1.56c-.364 0-.684.805-.91 2.096C19.765 1.446 19.184 0 18.526 0c-.78 0-1.464 2.036-1.784 5-.312-2.158-.788-3.536-1.325-3.536-.745 0-1.386 2.704-1.62 6.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35 1.213-1.793 3.145c-.242-3.76-.874-6.463-1.628-6.463-.537 0-1.013 1.378-1.325 3.535C6.938 2.036 6.262 0 5.474 0c-.658 0-1.247 1.447-1.602 3.665-.217-1.291-.546-2.105-.91-2.105-.675 0-1.221 2.807-1.221 6.272 0 3.466.546 6.273 1.221 6.273.277 0 .537-.476.736-1.273.32 2.928.996 4.938 1.776 4.938.606 0 1.143-1.204 1.507-3.11.251 3.622.875 6.195 1.602 6.195.46 0 .875-1.023 1.187-2.677C10.142 21.6 11 24 12.004 24c1.005 0 1.863-2.4 2.235-5.822.312 1.654.727 2.677 1.186 2.677.728 0 1.352-2.573 1.603-6.195.364 1.906.9 3.11 1.507 3.11.78 0 1.455-2.01 1.775-4.938.208.797.46 1.273.737 1.273.675 0 1.22-2.807 1.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807-.381 0-.693 1.256-.693 2.807s.312 2.808.693 2.808Z']];
$('social').innerHTML = S.map(s => `<li><a href="${esc(s[1])}" aria-label="${esc(s[0])}" title="${esc(s[0])}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s[2]}"/></svg></a></li>`).join('');
document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
$('copy').onclick = async () => { try { await navigator.clipboard.writeText('tabahithrash@gmail.com'); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'tabahithrash@gmail.com'; } };
}
