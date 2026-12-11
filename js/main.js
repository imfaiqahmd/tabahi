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
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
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
const DUR = reduce ? 10 : 1050;
root.classList.add('fp');

const dock = $('dock');
dock.innerHTML = pages.map((p, i) => `<button type="button" data-go="${i}" aria-label="${esc(p.dataset.label)}">${svg(p.dataset.icon)}</button>`).join('') +
  `<span class="sep" aria-hidden="true"></span><button type="button" class="snd" id="snd" aria-label="Play Run For Your Life" hidden>${svg('mute')}</button>`;
const tip = document.createElement('div'); tip.className = 'dock-tip'; document.body.appendChild(tip);
dock.querySelectorAll('[data-go]').forEach(b => {
  b.addEventListener('mouseenter', () => { const r = b.getBoundingClientRect(); tip.textContent = b.getAttribute('aria-label'); tip.style.left = (r.left + r.width / 2) + 'px'; tip.classList.add('show'); });
  b.addEventListener('mouseleave', () => tip.classList.remove('show'));
});
const dockBtns = [...dock.querySelectorAll('[data-go]')];

const render = () => {
  track.style.setProperty('--cur', cur);
  pages.forEach((p, i) => {
    p.style.setProperty('--d', i - cur);
    p.classList.toggle('on', i === cur);
    p.inert = i !== cur;
    p.setAttribute('aria-hidden', i !== cur);
  });
  dockBtns.forEach((b, i) => b.setAttribute('aria-current', i === cur));
  const act = dockBtns[cur]; if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  const id = pages[cur].id;
  if (location.hash.slice(1) !== id) history.replaceState(null, '', cur === 0 ? location.pathname + location.search : '#' + id);
};
const go = n => {
  n = Math.max(0, Math.min(N - 1, n));
  if (n === cur) return;
  cur = n; lock = true; unlockAt = performance.now() + DUR;
  render();
  const pin = pages[cur].querySelector('.pin'); if (pin) pin.scrollTop = 0;
  tip.classList.remove('show');
};
const scroller = () => pages[cur].querySelector('.pin');
const canScroll = (el, dir) => el && el.scrollHeight > el.clientHeight + 2 && (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2);

addEventListener('wheel', e => {
  if (e.target.closest('.gallery') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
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
  if (lock && performance.now() < unlockAt) return;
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

/* ---------------- Videos ---------------- */
const V = [
  ['-uMUWv5BdWM', 'Run For Your Life', 'Shot on Karachi’s streets, 2022'],
  ['Sm90jbFsGrc', 'Politricks', 'First music video, 2022'],
  ['qlOBKtFlohs', 'Obsidian', '350k+ views, 2023'],
  ['J1azB9PutYM', 'Survive or Die', 'Single, 2022'],
  ['YWmJhXq2wnM', 'Thrash for Justice', 'Full album stream']
];
const vm = $('vmain'), vl = $('vlist');
const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const setMain = (i, play) => {
  const [id, t] = V[i];
  vm.classList.toggle('on', !!play);
  vm.style.backgroundImage = `url(${thumb(id)})`;
  vm.dataset.i = i;
  vm.innerHTML = play
    ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : `<span class="cap">${esc(t)}</span>`;
  vl.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-current', j === i));
  if (play) pauseBgm();
};
vl.innerHTML = V.map((v, i) => `<li><button type="button" data-v="${i}"><span class="th" style="background-image:url(${thumb(v[0])})"></span><span><b>${esc(v[1])}</b><small>${esc(v[2])}</small></span></button></li>`).join('');
vl.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setMain(+b.dataset.v, true); });
vm.setAttribute('role', 'button'); vm.tabIndex = 0; vm.setAttribute('aria-label', 'Play video');
vm.addEventListener('click', () => { if (!vm.classList.contains('on')) setMain(+vm.dataset.i, true); });
vm.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !vm.classList.contains('on')) { e.preventDefault(); e.stopPropagation(); setMain(+vm.dataset.i, true); } });
setMain(0, false);

/* ---------------- Press ---------------- */
const P = [
  ['Marunouchi Muzik Magazine', 'Japan, 2023', 'Album review (10/10) and interview with Faiq Ahmed.', 'https://sin23ou.heavy.jp/?p=20115'],
  ['Sputnikmusic', 'US, 2025', 'User review, 4.0: old-school thrash with modern, organic production.', 'https://www.sputnikmusic.com/review/89435/Tabahi-Thrash-for-Justice'],
  ['Metal Archives', 'Worldwide, 2025', 'User review, 80%.', 'https://www.metal-archives.com/albums/Tabahi/Thrash_for_Justice/1166355'],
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
$('plist').innerHTML = P.map(p => `<details><summary>${esc(p[0])}<span>${esc(p[1])}</span></summary><p>${esc(p[2])} <a href="${esc(p[3])}">Read ↗</a></p></details>`).join('');

/* ---------------- Gallery ---------------- */
const G = [['dsc00612','Both members looking up from an alley'],['dsc00420','Daniyal mid-shout in an alley'],['dsc00465','Faiq with the blue Explorer'],['photo-3','Walking an empty Karachi street'],['dsc00442','Daniyal in a wired alley'],['photo-2','Among the electricity meters'],['dsc00450','Daniyal with the white bass'],['dsc00620','Faiq from above'],['dsc00493','In front of the meter wall'],['photo-1','A street of closed shutters'],['early-lineup','An early lineup']];
const gal = $('gallery');
gal.innerHTML = G.map(g => `<figure><img src="img/${g[0]}.jpg" alt="${esc(g[1])}" loading="lazy"></figure>`).join('');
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
   Browsers only allow sound after the visitor clicks, taps or presses a key,
   so the song starts on the first interaction. Put the file at
   audio/run-for-your-life.mp3 and the sound button appears in the dock. */
const bgm = $('bgm'), snd = $('snd');
let wantSound = true;
function pauseBgm() { if (bgm && !bgm.paused) { bgm.pause(); wantSound = false; setSnd(); } }
const setSnd = () => { const on = !bgm.paused; snd.classList.toggle('on', on); snd.innerHTML = svg(on ? 'sound' : 'mute'); snd.setAttribute('aria-label', on ? 'Pause Run For Your Life' : 'Play Run For Your Life'); };
fetch(bgm.getAttribute('src'), { method: 'HEAD' }).then(r => {
  if (!r.ok) return;
  snd.hidden = false; bgm.volume = .55;
  const first = e => {
    if (e.target.closest && e.target.closest('#snd')) return;
    removeEventListener('pointerdown', first); removeEventListener('keydown', first);
    if (wantSound) bgm.play().then(setSnd).catch(() => {});
  };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  snd.addEventListener('click', () => { if (bgm.paused) { wantSound = true; bgm.play().then(setSnd).catch(() => {}); } else { bgm.pause(); wantSound = false; setSnd(); } });
  bgm.addEventListener('pause', setSnd); bgm.addEventListener('play', setSnd);
}).catch(() => {});

/* Social links */
const S = [['Spotify','https://open.spotify.com/artist/0qx95WVvWqed2z34wQYYgc'],['Bandcamp','https://tabahi.bandcamp.com'],['Apple Music','https://music.apple.com/us/artist/tabahi/1552967491'],['YouTube','https://www.youtube.com/channel/UCsjYhfhiqVqUNXXaq7zhK7w'],['Instagram','https://www.instagram.com/tabahithrash/'],['Facebook','https://www.facebook.com/tabahithrash'],['Deezer','https://www.deezer.com/en/artist/122967222'],['X / Twitter','https://twitter.com/tabahithrash']];
$('social').innerHTML = S.map(s => `<li><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join('');
document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
$('copy').onclick = async () => { try { await navigator.clipboard.writeText('tabahithrash@gmail.com'); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'tabahithrash@gmail.com'; } };
}
