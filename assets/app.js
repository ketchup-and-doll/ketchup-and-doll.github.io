/**
 * Wiki 的互動：選單、篩選、互動地圖、首頁輪播、目錄、搜尋（/）、武器輪盤（按住 Q）、看大圖、圖表、Tier list 的小視窗
 * ---------------------------------------------------------------
 * 沒有這支程式網站照樣能看（全部都是一般的連結和文字），這裡只加上方便的東西。
 */
const D = document, H = D.documentElement, ROOT = H.dataset.root, L = H.dataset.l, BASE = `${ROOT}${L}/`;
const $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let data = null;
const load = () => (data ||= fetch(`${BASE}index.json`).then((r) => r.json()));
const go = (u) => { location.href = BASE + u; };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:861px)');
const keep = (l) => { try { localStorage.setItem('kdw.l', l); } catch { /* 無痕模式 */ } };
keep(L);
H.classList.add('js');

// ── 選單（窄螢幕）─────────────────────────────────────────
for (const a of $$('[data-lang]')) a.addEventListener('click', () => keep(a.dataset.lang));
const mb = $('[data-menu]'), tabs = $('#tabs');
const menu = (on) => { tabs.classList.toggle('show', on); mb.setAttribute('aria-expanded', on); };
mb.addEventListener('click', (e) => { e.stopPropagation(); menu(!tabs.classList.contains('show')); });
D.addEventListener('click', (e) => { if (tabs.classList.contains('show') && !tabs.contains(e.target)) menu(false); });

// ── 換頁：點到的那張照片長成下一頁的大圖（瀏覽器支援才有）──────
D.addEventListener('click', (e) => {
  const a = !still && e.target.closest('.card,.tl a'), im = a && $('.ph>img', a);
  if (!im) return;
  for (const x of $$('.ban>img,.ibox .ph>img')) x.style.viewTransitionName = 'none';
  im.style.viewTransitionName = 'hero';
});
addEventListener('pageshow', (e) => { if (e.persisted) for (const x of $$('.ph>img,.ban>img')) x.style.viewTransitionName = ''; });

// ── 分類頁的篩選：打字、點分類 ─────────────────────────────
const flt = $('.flt');
if (flt) {
  flt.hidden = false;
  const inp = $('input', flt), none = $('.none'), G = $$('.gp'), chips = $$('.chips button');
  let g = '';
  const run = () => {
    const q = inp.value.trim().toLowerCase();
    let n = 0;
    for (const s of G) {
      let m = 0;
      for (const c of $$('.card', s)) { const ok = (!g || s.dataset.g === g) && (!q || c.dataset.k.includes(q)); c.hidden = !ok; m += ok; }
      s.hidden = !m; n += m;
    }
    none.hidden = n > 0;
  };
  inp.addEventListener('input', run);
  for (const b of chips) b.addEventListener('click', () => { g = b.dataset.g; for (const x of chips) x.classList.toggle('on', x === b); run(); });
  run();   // 按上一頁回來的時候瀏覽器會記得打過的字
}

// ── 互動地圖：編號和清單互相對應、放大、拖曳 ─────────────────
$$('[data-pm]').forEach((el, no) => {
  const pm = $('.pm', el), pz = $('.pz', el), ps = $('.ps', el), pins = $$('.pin', el), rows = $$('.ps li', el), how = still ? 'auto' : 'smooth';
  let k = 1, x = 0, y = 0, from = null;
  const put = () => {
    const w = pm.clientWidth, h = pm.clientHeight;
    x = Math.min(0, Math.max(w - w * k, x)); y = Math.min(0, Math.max(h - h * k, y));
    pz.style.transform = `translate(${x}px,${y}px) scale(${k})`;
    pz.style.setProperty('--k', k);
    pz.classList.toggle('in', k > 1);
  };
  /** 以 (cx, cy) 為中心放大到 z 倍 */
  const zoom = (z, cx = pm.clientWidth / 2, cy = pm.clientHeight / 2) => { z = Math.max(1, Math.min(4, z)); x = cx - (cx - x) * z / k; y = cy - (cy - y) * z / k; k = z; put(); };
  const pick = (i, by) => {
    const y0 = by === 'list' && rows[i] ? rows[i].getBoundingClientRect().top : 0;
    pins.forEach((p, j) => p.classList.toggle('on', j === i)); rows.forEach((r, j) => r.classList.toggle('on', j === i));
    const p = pins[i], r = rows[i];
    if (!p) return;
    if (by !== 'map' && k > 1) { x = pm.clientWidth * (0.5 - parseFloat(p.style.left) / 100 * k); y = pm.clientHeight * (0.5 - parseFloat(p.style.top) / 100 * k); put(); }
    if (by === 'list') {   // 上面那一格收起來：點到的這一格留在原地
      const d = r.getBoundingClientRect().top - y0;
      if (wide.matches) { ps.scrollTop += d; if (r.offsetTop + r.offsetHeight > ps.scrollTop + ps.clientHeight) ps.scrollTo({ top: r.offsetTop + r.offsetHeight - ps.clientHeight, behavior: how }); } else scrollBy({ top: d, behavior: 'instant' });
    } else { if (wide.matches) ps.scrollTo({ top: r.offsetTop, behavior: how }); else if (by) r.scrollIntoView({ block: 'nearest', behavior: how }); }
    if (!no && by) history.replaceState(null, '', `#${i + 1}`);
  };
  pins.forEach((p, i) => { p.classList.toggle('flip', parseFloat(p.style.left) > 62); p.addEventListener('click', () => pick(i, 'map')); });
  rows.forEach((r, i) => {
    $('button', r).addEventListener('click', () => pick(r.classList.contains('on') ? -1 : i, 'list'));
    r.addEventListener('pointerenter', () => pins[i].classList.add('hot'));
    r.addEventListener('pointerleave', () => pins[i].classList.remove('hot'));
  });
  for (const b of $$('[data-z]', el)) b.addEventListener('click', () => { const d = +b.dataset.z; if (d) zoom(k * (d > 0 ? 1.6 : 1 / 1.6)); else { k = 1; x = y = 0; put(); } });
  pm.addEventListener('dblclick', (e) => { if (e.target.closest('button')) return; const b = pm.getBoundingClientRect(); zoom(k * 1.8, e.clientX - b.left, e.clientY - b.top); });
  pm.addEventListener('pointerdown', (e) => { if (k > 1 && !e.target.closest('button')) { from = [e.clientX - x, e.clientY - y]; pm.setPointerCapture(e.pointerId); pz.classList.add('drag'); } });
  pm.addEventListener('pointermove', (e) => { if (from) { x = e.clientX - from[0]; y = e.clientY - from[1]; put(); } });
  for (const t of ['pointerup', 'pointercancel']) pm.addEventListener(t, () => { from = null; pz.classList.remove('drag'); });
  addEventListener('resize', put);
  const n = no ? 0 : +location.hash.slice(1);   // 網址帶 #3 = 直接選第 3 個地點
  if (n && rows[n - 1]) { pick(n - 1); el.scrollIntoView({ block: 'center', behavior: 'instant' }); } else if (wide.matches) pick(0);
});

// ── 條目頁的目錄：標出現在看到哪一段 ─────────────────────────
const toc = $$('.toc a');
if (toc.length) {
  const T = toc.map((a) => D.getElementById(a.hash.slice(1)));
  let q = 0;
  const mark = () => {
    q = 0;
    let i = -1;
    T.forEach((h, j) => { if (h.getBoundingClientRect().top < innerHeight * 0.3) i = j; });
    toc.forEach((a, j) => a.classList.toggle('on', j === i));
  };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(mark); }, { passive: true });
  mark();
}

// ── 首頁的大圖輪播 ─────────────────────────────────────────
const S = $$('.sl img');
if (S.length > 1) {
  const cap = $('.hero .cap'), dots = $('.dots'), B = $$('button', dots);
  let at = 0, tm = 0;
  const wait = () => { clearTimeout(tm); if (!still) tm = setTimeout(() => (D.hidden ? wait() : to(at + 1)), 7000); };
  const to = async (i) => {
    i = (i + S.length) % S.length;
    const im = S[i];
    if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
    try { await im.decode(); } catch { wait(); return; }   // 還沒載好就換 = 閃一下底色
    at = i;
    S.forEach((x, j) => x.classList.toggle('on', j === i));
    B.forEach((x, j) => x.classList.toggle('on', j === i));
    cap.textContent = im.dataset.n;
    cap.href = im.dataset.h;
    wait();
  };
  dots.hidden = false;
  B.forEach((b, i) => b.addEventListener('click', () => to(i)));
  wait();
}

// ── 彈出來的東西（一次一個）────────────────────────────────
let pop = null, back = null;
function show(el, onKey) {
  hide();
  back = D.activeElement;
  pop = { el, onKey };
  D.body.append(el);
}
function hide() { if (!pop) return; pop.el.remove(); pop = null; back?.focus?.({ preventScroll: true }); }

// ── 搜尋 ──────────────────────────────────────────────────
async function search() {
  const { q, t } = await load(), el = D.createElement('div');
  el.className = 'ask';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', t.search);
  el.innerHTML = `<div><div class="top"><input type="search" placeholder="${esc(t.hint)}" aria-label="${esc(t.search)}" autocomplete="off" spellcheck="false"><button type="button">${esc(t.close)}</button></div><ol></ol></div>`;
  const inp = $('input', el), ol = $('ol', el);
  let R = [], at = 0;
  const mark = () => { $$('a', ol).forEach((a, i) => a.classList.toggle('on', i === at)); $('a.on', ol)?.scrollIntoView({ block: 'nearest' }); };
  const run = () => {
    const W = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    at = 0;
    R = !W.length ? q.filter((x) => x.u.split('/').length === 2) : q.map((x) => {
      const n = x.n.toLowerCase(), a = (x.a || '').toLowerCase(), b = x.t.toLowerCase();
      let s = 0;
      for (const w of W) { const k = n === w ? 100 : n.startsWith(w) ? 60 : n.includes(w) ? 40 : a.startsWith(w) ? 35 : a.includes(w) ? 25 : b.includes(w) ? 5 : 0; if (!k) return [0, x]; s += k; }
      return [s, x];
    }).filter((x) => x[0]).sort((x, y) => y[0] - x[0]).slice(0, 40).map((x) => x[1]);
    ol.innerHTML = R.length ? R.map((x) => `<li><a href="${BASE}${x.u}"><span class="th">${x.i ? `<img src="${ROOT}assets/${x.i}" alt="" loading="lazy">` : ''}</span><span>${esc(x.n)}</span>${x.u.split('/').length > 2 ? `<small>${esc(t.sec[x.s] || '')}</small>` : ''}</a></li>`).join('') : `<li><p>${esc(t.none)}</p></li>`;
    mark();
  };
  inp.addEventListener('input', run);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.top button')) hide(); });
  ol.addEventListener('pointermove', (e) => { const A = $$('a', ol), i = A.indexOf(e.target.closest('a')); if (i >= 0 && i !== at) { at = i; A.forEach((a, k) => a.classList.toggle('on', k === at)); } });
  show(el, (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + R.length) % (R.length || 1); mark(); }
    else if (e.key === 'Enter' && !e.isComposing && e.target === inp && R[at]) { e.preventDefault(); go(R[at].u); }
  });
  run();
  inp.focus();
}

// ── 武器輪盤（形狀跟遊戲 src/ui/weaponwheel.js 一樣）────────
const SIZE = 760, C = SIZE / 2, R0 = 92, R1 = 232, RO0 = R1 + 20, RO1 = R1 + 118, TAU = Math.PI * 2;
const arc = (a0, a1, r0, r1) => {
  const p = (a, r) => `${(C + Math.cos(a) * r).toFixed(1)} ${(C + Math.sin(a) * r).toFixed(1)}`, big = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${p(a0, r0)} L ${p(a0, r1)} A ${r1} ${r1} 0 ${big} 1 ${p(a1, r1)} L ${p(a1, r0)} A ${r0} ${r0} 0 ${big} 0 ${p(a0, r0)} Z`;
};
const icon = (it, x, y, k, col) => `<g transform="translate(${(x - 50 * k).toFixed(1)} ${(y - 25 * k).toFixed(1)}) scale(${k})" color="${col}" fill="none" stroke-miterlimit="6" pointer-events="none">${it.v || `<path fill="currentColor" fill-rule="${it.z ? 'nonzero' : 'evenodd'}" d="${it.p}"/>`}</g>`;
/** 一個名字放不下就拆兩行 */
const fit = (s, n) => { if (s.length <= n) return [s]; const m = s.lastIndexOf(' ', n); return m > 2 ? [s.slice(0, m), s.slice(m + 1)] : [s.slice(0, n), s.slice(n)]; };
let wheelOn = false;
async function wheel(held) {
  if (wheelOn) return;
  wheelOn = true;
  const { w: cats, t } = await load();
  if (!wheelOn) return;   // 還沒載完就放開了
  const el = D.createElement('div'), N = cats.length;
  el.className = 'wheel';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', t.wheel);
  let c = -1, g = 0, o = -1, sig = '', touch = false;
  // 手機：整個輪盤縮到一半，字要放大才看得到；一圈太多把的時候只畫剪影，名字看中間
  const small = Math.min(innerWidth, innerHeight) < 560, F = small ? 22 : 13, F2 = small ? 20 : 12;
  const G = () => (c < 0 ? null : cats[c].g[g]);
  const draw = () => {
    const s0 = `${c},${g},${o}`;
    if (s0 === sig) return;
    sig = s0;
    let s = '';
    cats.forEach((k, i) => {
      const m = i / N * TAU - Math.PI / 2, a0 = m - TAU / N / 2 + 0.018, a1 = m + TAU / N / 2 - 0.018, r = (R0 + R1) / 2 + 4, x = C + Math.cos(m) * r, y = C + Math.sin(m) * r, on = i === c;
      s += `<path data-c="${i}" d="${arc(a0, a1, R0, R1)}" fill="${on ? '#f2f2f2' : '#0a0a0b'}"/>${on ? `<path d="${arc(a0, a1, R1 + 4, R1 + 9)}" fill="#c8141e"/>` : ''}`;
      s += icon(on ? G().i[Math.max(0, o)] : k.g[0].i[0], x, y - 8, 1.04, on ? '#0a0a0b' : '#f2f2f2') + `<text x="${x.toFixed(1)}" y="${(y + 36).toFixed(1)}" text-anchor="middle" font-size="${F}" font-weight="${on ? 700 : 400}" fill="${on ? '#0a0a0b' : '#f2f2f2'}" pointer-events="none">${esc(k.n)}</text>`;
    });
    if (c >= 0) {
      const I = G().i, n = I.length, as = c / N * TAU - Math.PI / 2, gp = n > 1 ? 0.012 : 0.006, r = (RO0 + RO1) / 2;
      s += `<line x1="${C + Math.cos(as) * (R1 + 9)}" y1="${C + Math.sin(as) * (R1 + 9)}" x2="${C + Math.cos(as) * RO0}" y2="${C + Math.sin(as) * RO0}" stroke="#c8141e" stroke-width="3"/>`;
      I.forEach((it, j) => {
        const m = as + j * TAU / n, x = C + Math.cos(m) * r, y = C + Math.sin(m) * r, k = n > 10 ? 0.62 : 0.8;
        s += `<path data-i="${j}" d="${n === 1 ? arc(m - Math.PI + gp, m + Math.PI - gp, RO0, RO1) : arc(m - TAU / n / 2 + gp, m + TAU / n / 2 - gp, RO0, RO1)}" fill="${j === o ? '#c8141e' : '#0a0a0b'}"/>${icon(it, x, y - 12, k, '#f2f2f2')}`;
        if (!small || n < 8) fit(it.n, /[^\x00-\x7f]/.test(it.n) ? 8 : 14).forEach((p, q) => { s += `<text x="${x.toFixed(1)}" y="${(y + 24 + q * F2 * 1.15).toFixed(1)}" text-anchor="middle" font-size="${F2}" fill="#f2f2f2" pointer-events="none">${esc(p)}</text>`; });
      });
    }
    s += `<circle cx="${C}" cy="${C}" r="${R0 - 8}" fill="#0a0a0b"/>`;
    const it = c >= 0 && o >= 0 ? G().i[o] : null, big = it ? it.n : c >= 0 ? cats[c].n : t.wheel;
    fit(big, /[^\x00-\x7f]/.test(big) ? (small ? 6 : 9) : small ? 11 : 16).forEach((p, q) => { s += `<text x="${C}" y="${C - (small ? 16 : 6) + q * (small ? 26 : 18)}" text-anchor="middle" font-size="${small ? 23 : 15}" font-weight="700" fill="#f2f2f2">${esc(p)}</text>`; });
    if (touch && it) s += `<text x="${C}" y="${C + 42}" text-anchor="middle" font-size="${small ? 18 : 12}" fill="#a3a6ab">${esc(t.wclick)}</text>`;
    else if (c >= 0 && cats[c].g.length > 1) {
      s += `<text x="${C}" y="${C + 34}" text-anchor="middle" font-size="${small ? 18 : 12}" fill="#a3a6ab">${esc(G().n)}</text>`;
      cats[c].g.forEach((_, i, a) => { s += `<rect x="${C - a.length * 7 + i * 14 + 2}" y="${C + 46}" width="10" height="4" fill="${i === g ? '#f2f2f2' : '#44484e'}"/>`; });
    }
    el.firstChild.innerHTML = s;
  };
  el.innerHTML = `<svg class="w" viewBox="0 0 ${SIZE} ${SIZE}" xmlns="http://www.w3.org/2000/svg"></svg><button type="button">${esc(t.close)}</button>`;
  const turn = (d) => { if (c < 0) return; const n = cats[c].g.length; if (n < 2) return; g = (g + d + n) % n; o = o >= 0 ? 0 : -1; draw(); };
  /** 滑鼠在哪：中心 = 沒選、內圈 = 哪一類、外圈 = 哪一把（往外推的時候那一類不變）*/
  const aim = (e) => {
    const b = el.firstChild.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * SIZE - C, y = (e.clientY - b.top) / b.height * SIZE - C, r = Math.hypot(x, y), a = Math.atan2(y, x) + Math.PI / 2;
    if (r < R0 - 8) { if (e.type === 'pointerdown') { turn(1); return false; } o = -1; if (held) c = -1; } else if (r < RO0 - 4 || c < 0) {
      const k = ((Math.round(a / TAU * N) % N) + N) % N;
      if (k !== c) { c = k; g = 0; }
      o = -1;
    } else { const n = G().i.length; o = ((Math.round((a - c / N * TAU) / TAU * n) % n) + n) % n; }
    draw();
    return o >= 0;
  };
  const take = () => { const it = c >= 0 && o >= 0 ? G().i[o] : null; if (it) go(it.u); return !!it; };
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') aim(e); });
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); touch = e.pointerType !== 'mouse'; const o0 = o; if (aim(e) && (!touch || o === o0)) take(); });   // 手指沒有「滑過去」：第一下選、同一把再一下才開
  el.addEventListener('wheel', (e) => { e.preventDefault(); turn(Math.sign(e.deltaY)); }, { passive: false });
  $('button', el).addEventListener('click', shut);
  show(el, (e) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft') {   // 只用鍵盤：左右選、下 = 進外圈、上 = 回內圈
      const d = k === 'ArrowRight' ? 1 : -1;
      if (o >= 0) o = (o + d + G().i.length) % G().i.length; else { c = c < 0 ? 0 : (c + d + N) % N; g = 0; }
    } else if (k === 'ArrowDown') { if (c < 0) c = 0; else if (o < 0) o = 0; else turn(1); } else if (k === 'ArrowUp') o = -1;
    else if (k === 'Enter') { take(); return; } else return;
    e.preventDefault();
    draw();
  });
  pop.wheel = { held, take };
  draw();
  if (!held) $('button', el).focus({ preventScroll: true });
}
function shut() { wheelOn = false; if (pop?.wheel) hide(); }

for (const b of $$('[data-search]')) b.addEventListener('click', search);
for (const b of $$('[data-wheel]')) b.addEventListener('click', () => wheel(false));

// ── 版本對照：兩張圖疊在一起，拖中間的線 ───────────────────────
for (const w of $$('[data-cmp]')) {
  const box = $('.cs', w), bar = $('i', box), [ib, ia] = $$('img', box), st = { p: 'bones', a: '010', b: 'new' };
  let n = 0;
  const put = (x) => { x = Math.max(0, Math.min(100, x)); box.style.setProperty('--x', `${x}%`); bar.setAttribute('aria-valuenow', Math.round(x)); };
  const at = (e) => { const b = box.getBoundingClientRect(); put((e.clientX - b.left) / b.width * 100); };
  const btn = (s) => $(`[data-s="${s}"] [data-k="${st[s]}"]`, w);
  /** 兩張都載好才一起換，不會閃一下空的 */
  const draw = async () => {
    const k = ++n, A = new Image(), B = new Image();
    for (const g of $$('[data-s]', w)) for (const b of $$('button', g)) { const on = b.dataset.k === st[g.dataset.s]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    A.src = `${w.dataset.cmp}${st.p}-${st.a}.webp`; B.src = `${w.dataset.cmp}${st.p}-${st.b}.webp`;
    await Promise.all([A.decode(), B.decode()]).catch(() => {});
    if (k !== n) return;
    ia.src = A.src; ib.src = B.src;
    ia.alt = $('.va', box).textContent = btn('a').textContent;
    ib.alt = $('.vb', box).textContent = btn('b').textContent;
    box.style.setProperty('--ar', btn('p').dataset.ar);
  };
  for (const g of $$('[data-s]', w)) g.addEventListener('click', (e) => {
    const b = e.target.closest('button'), s = g.dataset.s;
    if (!b || st[s] === b.dataset.k) return;
    const o = s === 'a' ? 'b' : 'a';
    if (s !== 'p' && st[o] === b.dataset.k) st[o] = st[s];   // 選到另一邊正在看的版本：兩邊對調
    st[s] = b.dataset.k;
    if (s === 'p') put(50);
    draw();
  });
  box.addEventListener('pointerdown', (e) => { if (e.button) return; box.setPointerCapture(e.pointerId); at(e); bar.focus({ preventScroll: true }); });
  box.addEventListener('pointermove', (e) => { if (box.hasPointerCapture(e.pointerId)) at(e); });
  box.addEventListener('dragstart', (e) => e.preventDefault());
  bar.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key];
    if (d) { e.preventDefault(); put(+bar.getAttribute('aria-valuenow') + d); }
  });
  for (const e of $$('[hidden]', w)) e.hidden = false;
}

// ── 看大圖 ────────────────────────────────────────────────
for (const a of $$('.zoom')) a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const el = D.createElement('div'), im = $('img', a).cloneNode();
  im.removeAttribute('loading');
  el.className = 'big';
  el.append(im);
  el.addEventListener('click', hide);
  show(el);
});
// 短片：瀏覽器自己的控制列會蓋住畫面 → 換成一顆方的播放鈕，點畫面 = 播 / 停
for (const v of $$('.clip video')) {
  const b = D.createElement('button');
  b.type = 'button';
  b.className = 'pb';
  b.setAttribute('aria-label', v.getAttribute('aria-label') || 'Play');
  v.controls = false;
  v.after(b);
  b.addEventListener('click', () => { if (v.paused) v.play().catch(() => { v.controls = true; }); else v.pause(); });
  for (const e of ['play', 'pause']) v.addEventListener(e, () => b.classList.toggle('on', !v.paused));
}
// 一次只放一支
D.addEventListener('play', (e) => { for (const v of $$('video')) if (v !== e.target) v.pause(); }, true);

// ── 圖表：滑過去看數字 ─────────────────────────────────────
for (const pl of $$('[data-ch]')) {
  const C = JSON.parse(pl.dataset.ch), svg = $('svg', pl), shot = pl.dataset.shot, NS = 'http://www.w3.org/2000/svg', ln = D.createElementNS(NS, 'line'), tip = D.createElement('div');
  ln.setAttribute('class', 'cur'); ln.setAttribute('y1', C.T); ln.setAttribute('y2', C.B); ln.style.display = 'none';
  svg.append(ln);
  tip.className = 'tip'; tip.hidden = true;
  pl.append(tip);
  const val = (p, x) => { if (x < p[0][0] - 1e-6 || x > p[p.length - 1][0] + 1e-6) return null; const i = Math.max(1, p.findIndex((q) => q[0] >= x)), a = p[i - 1], b = p[i]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const off = () => { tip.hidden = true; ln.style.display = 'none'; };
  const at = (e) => {
    const b = svg.getBoundingClientRect(), k = b.width / svg.viewBox.baseVal.width, u = ((e.clientX - b.left) / k - C.L) / (C.R - C.L);
    if (u < -0.05 || u > 1.05) { off(); return; }
    const x = Math.max(C.x[0], Math.min(C.x[1], Math.round((C.x[0] + u * (C.x[1] - C.x[0])) / C.st) * C.st)), px = C.L + (x - C.x[0]) / (C.x[1] - C.x[0]) * (C.R - C.L);
    ln.setAttribute('x1', px); ln.setAttribute('x2', px); ln.style.display = '';
    const R = C.s.map((s) => [s, val(s.p, x)]).filter((r) => r[1] !== null);
    if (!R.length) { off(); return; }
    tip.innerHTML = `<b>${esc(shot ? shot.replace('{n}', x) : `${x} ${C.xu}`)}</b>` + R.map(([s, v]) => `<span><i class="${s.c}"></i>${C.s.length > 1 ? esc(s.n) + ' ' : ''}<em>${Math.abs(v) >= 100 ? Math.round(v) : +v.toFixed(1)}${C.yu === '%' ? '%' : C.yu ? ' ' + esc(C.yu) : ''}</em></span>`).join('');
    tip.hidden = false;
    const w = tip.offsetWidth, l = px * k;
    tip.style.left = `${l + 12 + w > b.width ? Math.max(0, l - w - 12) : l + 12}px`;
  };
  svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') off(); });
}

// ── 靶子：散佈的圓 + 模擬的彈著點，算平均打中幾成 ─────────────
for (const w of $$('[data-tgt]')) {
  const C = JSON.parse(w.dataset.tgt), svg = $('svg', w), rg = $('.rg', svg), dots = $('.dots', svg), sl = $('input', w), out = $('output', w), res = $('.res', w), PX = 110, rad = Math.PI / 180;
  let mode = 'ads';
  // 跟 tools/charts.mjs inBody 同一個輪廓（公尺，胸口 1.3）
  const body = (x, y) => Math.hypot(x, y - 1.62) < 0.12 || (Math.abs(x) < 0.21 && y > 0.92 && y < 1.5) || (Math.abs(x) >= 0.21 && Math.abs(x) < 0.3 && y > 0.8 && y < 1.46) || (Math.abs(x) > 0.02 && Math.abs(x) < 0.19 && y > 0 && y <= 0.92);
  const fire = (d, r) => {
    const P = [];
    for (const s of C[mode]) {
      const a = r() * 6.2832, q = d * Math.tan(Math.sqrt(r()) * s * rad), x0 = Math.cos(a) * q, y0 = 1.3 + Math.sin(a) * q;
      for (let i = 0; i < C.n; i++) { const b = r() * 6.2832, p = d * Math.tan(Math.sqrt(r()) * C.pel * rad); P.push([x0 + Math.cos(b) * p, y0 + Math.sin(b) * p]); }
    }
    return P;
  };
  const draw = () => {
    const d = +sl.value; let s = 7 + d * 31;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647, m = Math.max(...C[mode]) + C.pel, R = d * Math.tan(m * rad);
    for (let i = 0; i < 5; i++) r();
    out.textContent = `${d} ${C.t.m}`;
    rg.setAttribute('r', (R * PX).toFixed(1));
    dots.innerHTML = fire(d, r).map(([x, y]) => `<circle cx="${(180 + x * PX).toFixed(1)}" cy="${(216 - y * PX).toFixed(1)}" r="3.5"${body(x, y) ? ' class="in"' : ''}/>`).join('');
    let h = 0, n = 0, f = 0;
    for (let i = 0; i < 400; i++) fire(d, r).forEach(([x, y], j) => { n++; if (body(x, y)) { h++; if (!j) f++; } });
    res.innerHTML = `${C[mode].length > 1 ? `${esc(C.t.first)} <b>${Math.round(f / 4)}%</b><br>` : ''}${esc(C.t.hit)} <b>${Math.round(100 * h / n)}%</b><br>${esc(C.t.ring)} <b>${R * 2 >= 1 ? `${(R * 2).toFixed(1)} ${esc(C.t.m)}` : `${Math.round(R * 200)} ${esc(C.t.cm)}`}</b>`;
  };
  sl.addEventListener('input', draw);
  for (const b of $$('[data-m]', w)) b.addEventListener('click', () => { mode = b.dataset.m; for (const x of $$('[data-m]', w)) x.classList.toggle('on', x === b); draw(); });
  draw();
}

// ── Tier list：記住排好的（每一區一份）、逛的時候下面那一小塊 ────
const ranks = {
  get(s) { try { return JSON.parse(localStorage.getItem(`kdw.t.${s}`)) || { r: {} }; } catch { return { r: {} }; } },
  set(s, v) { try { localStorage.setItem(`kdw.t.${s}`, JSON.stringify(v)); } catch { /* 無痕模式 */ } },
};
const tp = $('[data-tp]');
let quiet = false;
try { quiet = sessionStorage.getItem('kdw.tp') === '0'; } catch { /* 無痕模式 */ }
if (tp && !quiet) {
  const s = tp.dataset.tp, id = tp.dataset.id, B = $$('.gb button', tp);
  const paint = () => {
    const R = ranks.get(s).r || {};
    $('[data-n]', tp).textContent = `${Object.values(R).flat().length} / ${tp.dataset.c}`;
    for (const b of B) { const on = !!R[b.dataset.r]?.includes(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  };
  for (const b of B) b.addEventListener('click', () => {
    const v = ranks.get(s), R = v.r ||= {}, was = R[b.dataset.r]?.includes(id);
    for (const k of Object.keys(R)) R[k] = R[k].filter((x) => x !== id);
    if (!was) (R[b.dataset.r] ||= []).push(id);   // 再按一次同一級 = 拿掉
    ranks.set(s, v);
    paint();
  });
  const far = () => { if (scrollY > 240) up(); };
  const up = () => { clearTimeout(tm); removeEventListener('scroll', far); if (tp.hidden) { paint(); tp.hidden = false; D.body.classList.add('tpon'); } };
  const tm = setTimeout(up, 2500);   // 開始往下看，或停了一下才出現
  addEventListener('scroll', far, { passive: true });
  $('.x', tp).addEventListener('click', () => { tp.hidden = true; D.body.classList.remove('tpon'); try { sessionStorage.setItem('kdw.tp', '0'); } catch { /* 無痕模式 */ } });
  addEventListener('pageshow', paint);   // 從排名頁按上一頁回來
}

// ── 鍵盤 ──────────────────────────────────────────────────
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (pop) { wheelOn = false; hide(); } else if (tabs.classList.contains('show')) { menu(false); mb.focus(); } return; }
  if (pop) { pop.onKey?.(e); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(e.target.tagName)) return;
  if (e.key === '/') { e.preventDefault(); search(); } else if (e.code === 'KeyQ' && !e.repeat) wheel(true);
});
// 放開 Q：有指到就過去，沒有就收起來
addEventListener('keyup', (e) => { if (e.code !== 'KeyQ') return; if (pop?.wheel ? pop.wheel.held : wheelOn) { if (!pop?.wheel?.take()) shut(); } });
addEventListener('blur', () => { if (pop?.wheel?.held) shut(); });
