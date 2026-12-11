{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------
   ALBUM III: add the preview tracks here.
   Google Drive: share each file as "Anyone with the link", then copy the
   ID from https://drive.google.com/file/d/THIS_PART/view
   Or put MP3s in /audio and use src instead of drive.
   Example:
   { t: 'Track title', d: '3:41', drive: '1AbCdEf...' },
   { t: 'Track title', d: '2:58', src: 'audio/02.mp3' },
------------------------------------------------------------------- */
const ALBUM3 = [];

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


/* YouTube: poster first, player on click */
document.querySelectorAll('.yt').forEach(v => {
  const id = v.dataset.id;
  v.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  v.setAttribute('role', 'button'); v.tabIndex = 0;
  v.setAttribute('aria-label', 'Play ' + v.dataset.title);
  const go = () => {
    if (v.classList.contains('on')) return;
    v.classList.add('on');
    v.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${esc(v.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
  };
  v.addEventListener('click', go);
  v.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

/* Press list */
const P = [
  ['Marunouchi Muzik Magazine', 'Japan', '2023', 'Album review (10/10) and interview with Faiq Ahmed.', 'https://sin23ou.heavy.jp/?p=20115'],
  ['Sputnikmusic', 'US', '2025', 'User review, 4.0: old-school thrash with modern, organic production.', 'https://www.sputnikmusic.com/review/89435/Tabahi-Thrash-for-Justice'],
  ['Metal Archives', 'Worldwide', '2025', 'User review, 80%.', 'https://www.metal-archives.com/albums/Tabahi/Thrash_for_Justice/1166355'],
  ['Unite Asia', 'Asia', '2021–23', 'Six features, from “Hona Hai” to Thrash for Justice.', 'https://uniteasia.org/come-celebrate-pakistani-thrash-metal-act-tabahis-second-full-length-pakistan/'],
  ['Metal Temple', 'Greece', '2023', 'Album review.', 'https://metal-temple.com/?p=128476'],
  ['All Time Metal', 'Greece', '2023', 'Interview with Faiq Ahmed on making metal in Karachi.', 'https://alltimemetal.blogspot.com/2023/10/tabahi-name-means-destruction-only.html'],
  ['Concreteweb', 'Belgium', '2023', 'Album review.', 'https://concreteweb.be/reviews/tabahi'],
  ['Metal-Roos', 'Australia', '2023', 'Album release news.', 'https://metal-roos.com.au/tabahi-thrash-metal-from-pakistan-released-new-album-thrash-for-justice/'],
  ['Pete’s Rock News and Views', 'UK', '2023', 'Interview.', 'https://petesrocknewsandviews.com/tabahi-interview/'],
  ['Kronos Mortus', 'US', '2022', '“Survive or Die” premiere.', 'https://kronosmortusnews.com/2022/11/14/thrash-metal-from-pakistan-tabahi/'],
  ['The Metal Bulletin', 'US', '2014', 'Interview and free album.', 'https://metalbulletin.blogspot.com/2014/04/interview-and-free-album-by-thrashers.html'],
  ['The News on Sunday, Instep', 'Pakistan', '2014', '“Metal Messiahs”: Pakistan’s first thrash metal album.', 'https://www.thenews.com.pk/tns/detail/556116-metal-messiahs']
];
$('press').innerHTML = P.map(p => `<details><summary>${esc(p[0])}<span>${esc(p[1])}, ${esc(p[2])}</span></summary><p>${esc(p[3])} <a href="${esc(p[4])}">Read ↗</a></p></details>`).join('');

/* Gallery */
const G = [['photo-3','Both members walking an empty Karachi street'],['dsc00420','Daniyal shouting mid-pose in an alley'],['dsc00465','Faiq with the blue Explorer'],['dsc00442','Daniyal in a wired alley'],['photo-2','The band among electricity meters'],['dsc00612','The two of them, shot from above'],['dsc00450','Daniyal with the white bass'],['dsc00620','Faiq from above, guitar in hand'],['dsc00493','Seated in front of the meter wall'],['early-lineup','An early lineup under red light']];
const gal = $('gallery');
gal.innerHTML = G.map(g => `<figure><img src="img/${g[0]}.jpg" alt="${esc(g[1])}" loading="lazy"></figure>`).join('');
const step = d => gal.scrollBy({ left: d * Math.min(gal.clientWidth * .8, 600), behavior: reduce ? 'auto' : 'smooth' });
$('galPrev').onclick = () => step(-1); $('galNext').onclick = () => step(1);
gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

/* Album III player */
const pl = $('player');
if (!ALBUM3.length) {
  pl.innerHTML = `<div class="locked"><span class="t">Preview tracks coming online</span>The listening links are being added. To hear the album now, email <b>tabahithrash@gmail.com</b> and the band will send a private stream.<ol><li>Unreleased, mixed and mastered</li><li>Recorded at ShockStudios, Karachi</li></ol></div>`;
} else {
  const hasAudio = ALBUM3.some(a => a.src);
  pl.innerHTML = `<ol class="tracks">${ALBUM3.map((a, i) => `<li${a.drive ? ' class="drive"' : ''}><button type="button" data-i="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span>${esc(a.t)}</span><span class="d">${esc(a.d || '')}</span></button></li>`).join('')}</ol>` +
    (hasAudio ? `<div class="bar"><button type="button" id="pp" aria-label="Play">▶</button><input type="range" id="seek" min="0" max="100" value="0" aria-label="Position"><span id="tm">0:00</span></div>` : '');
  const au = new Audio(); let cur = -1;
  const fmt = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const mark = i => pl.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-current', b.dataset.i == i));
  const play = i => {
    const a = ALBUM3[i]; mark(i);
    if (a.drive) {
      const li = pl.querySelector(`[data-i="${i}"]`).parentElement;
      if (!li.querySelector('iframe')) li.insertAdjacentHTML('beforeend', `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(a.drive)}/preview" title="${esc(a.t)}" allow="autoplay"></iframe>`);
      au.pause(); return;
    }
    if (i !== cur) { cur = i; au.src = a.src; }
    au.play().catch(() => {});
  };
  pl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) play(+b.dataset.i); });
  if (hasAudio) {
    $('pp').onclick = () => { if (cur < 0) play(ALBUM3.findIndex(a => a.src)); else au.paused ? au.play() : au.pause(); };
    au.onplay = () => { $('pp').textContent = '❚❚'; $('pp').setAttribute('aria-label', 'Pause'); };
    au.onpause = () => { $('pp').textContent = '▶'; $('pp').setAttribute('aria-label', 'Play'); };
    au.ontimeupdate = () => { if (au.duration) { $('seek').value = au.currentTime / au.duration * 100; $('tm').textContent = fmt(au.currentTime); } };
    au.onended = () => { const n = ALBUM3.findIndex((a, j) => j > cur && a.src); if (n > -1) play(n); };
    $('seek').oninput = e => { if (au.duration) au.currentTime = e.target.value / 100 * au.duration; };
  }
}

/* Social links */
const S = [['Spotify','https://open.spotify.com/artist/0qx95WVvWqed2z34wQYYgc'],['Bandcamp','https://tabahi.bandcamp.com'],['Apple Music','https://music.apple.com/us/artist/tabahi/1552967491'],['Amazon Music','https://music.amazon.com/artists/B08WBNBDB9/tabahi'],['Deezer','https://www.deezer.com/en/artist/122967222'],['Anghami','https://play.anghami.com/artist/8727776'],['YouTube','https://www.youtube.com/channel/UCsjYhfhiqVqUNXXaq7zhK7w'],['Instagram','https://www.instagram.com/tabahithrash/'],['Facebook','https://www.facebook.com/tabahithrash'],['X / Twitter','https://twitter.com/tabahithrash']];
$('social').innerHTML = S.map(s => `<li><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('');
document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
$('copy').onclick = async () => { try { await navigator.clipboard.writeText('tabahithrash@gmail.com'); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'tabahithrash@gmail.com'; } };

/* Parallax: hero layers, framed photos, drifting headings, scrolling strip */
const hb = document.querySelector('[data-hero=bg]'), hf = document.querySelector('[data-hero=fg]');
const par = [...document.querySelectorAll('[data-par]')], drift = [...document.querySelectorAll('[data-x]')];
const fab = document.querySelector('.listen-fab');
let ticking = false;
const frame = () => {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  fab.classList.toggle('show', y > vh * .7);
  if (reduce) return;
  if (y < vh * 1.2) {
    hb.style.transform = `translate3d(0,${y * (innerWidth < 640 ? .18 : .38)}px,0)`;
    hf.style.transform = `translate3d(0,${y * -.16}px,0) scale(${1 - Math.min(y / vh, 1) * .08})`;
    hf.style.opacity = Math.max(0, 1 - y / (vh * .75));
  }
  for (const el of par) {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    const off = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.transform = `translate3d(0,${off * -100 * +el.dataset.par}%,0)`;
  }
  for (const el of drift) {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    const off = r.top + r.height / 2 - vh / 2;
    el.style.transform = `translate3d(${off * +el.dataset.x}px,0,0)`;
  }
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener('resize', frame); frame();

/* Reveal on scroll */
const rv = document.querySelectorAll('.statement .huge,.cols,.chap-body,.rel,.vgrid,.stats,.two,.three-grid,.shop,.book-row');
if ('IntersectionObserver' in window && !reduce) {
  rv.forEach(el => el.classList.add('rv'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(el => io.observe(el));
}
}
