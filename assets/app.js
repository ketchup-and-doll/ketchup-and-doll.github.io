/**
 * Wiki 的互動：選單格子、搜尋（/）、武器輪盤（按住 Q）、數字鍵換頁、Esc 回上一層、看大圖
 * ---------------------------------------------------------------
 * 沒有這支程式網站照樣能看（格子本來就是連結），這裡只是讓它操作起來像遊戲。
 */
const D = document, H = D.documentElement, ROOT = H.dataset.root, L = H.dataset.l, BASE = `${ROOT}${L}/`;
const $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let data = null;
const load = () => (data ||= fetch(`${BASE}index.json`).then((r) => r.json()));
const go = (u) => { location.href = BASE + u; };
const narrow = matchMedia('(max-width:860px)');
const keep = (l) => { try { localStorage.setItem('kdw.l', l); } catch { /* 無痕模式 */ } };
keep(L);

// ── 選單 ──────────────────────────────────────────────────
for (const a of $$('[data-lang]')) a.addEventListener('click', () => keep(a.dataset.lang));
const mb = $('[data-menu]');
mb?.addEventListener('click', () => { const on = $('#tabs').classList.toggle('show'); mb.setAttribute('aria-expanded', on); });

// ── 照片格子：點一下 = 選到（右邊換成它），再點一下 = 進去；窄螢幕直接進去 ──
const side = $('#side'), tiles = $$('.u-mt');
const pick = (t) => {
  if (t.classList.contains('on')) return;
  for (const x of tiles) x.classList.toggle('on', x === t);
  side.replaceChildren($(`template[data-t="${CSS.escape(t.dataset.t)}"]`).content.cloneNode(true));
  side.scrollTop = 0;
  history.replaceState(null, '', '#' + t.dataset.t);
};
if (side) {
  for (const t of tiles) t.addEventListener('click', (e) => {
    if (narrow.matches || e.metaKey || e.ctrlKey || e.shiftKey || t.classList.contains('on')) return;
    e.preventDefault();
    pick(t);
  });
  const fromHash = () => { const h = location.hash.slice(1), t = h && tiles.find((x) => x.dataset.t === h); if (t) { pick(t); t.scrollIntoView({ block: 'center' }); } };
  addEventListener('hashchange', fromHash);
  fromHash();
}
/** 方向鍵：往那個方向最近的一格 */
function step(dx, dy) {
  const a = $('.u-mt.on'), r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let best = null, bd = Infinity;
  for (const t of tiles) {
    if (t === a) continue;
    const q = t.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
    if ((dx && (x * dx <= 1 || Math.abs(y) > r.height / 2)) || (dy && y * dy <= r.height / 2)) continue;
    const d = Math.hypot(x, y) + (dy ? Math.abs(x) : 0);
    if (d < bd) { bd = d; best = t; }
  }
  if (best) { pick(best); best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest' }); }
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
    ol.innerHTML = R.length ? R.map((x) => `<li><a href="${BASE}${x.u}"><span>${esc(x.n)}</span>${x.u.split('/').length > 2 ? `<small>${esc(t.sec[x.s] || '')}</small>` : ''}</a></li>`).join('') : `<li><p>${esc(t.none)}</p></li>`;
    mark();
  };
  inp.addEventListener('input', run);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.top button')) hide(); });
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

// ── 主選單的槍：點下去開一槍再換頁 ─────────────────────────
for (const a of $$('.guns a')) a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  e.preventDefault();
  a.classList.add('fire');
  setTimeout(() => { location.href = a.href; }, 130);
});
addEventListener('pageshow', () => { for (const a of $$('.fire')) a.classList.remove('fire'); });

// ── 鍵盤 ──────────────────────────────────────────────────
const SECS = ['maps', 'scen', 'weapons', 'tools', 'vehicles', 'items', 'weather', 'guide', 'lore', 'controls', 'history'];
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (pop) { wheelOn = false; hide(); } else if ($('#tabs.show')) mb.click(); else if (H.dataset.up) location.href = H.dataset.up;
    return;
  }
  if (pop) { pop.onKey?.(e); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || (/^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(e.target.tagName) && e.target.type !== 'range') || (e.target.type === 'range' && /^Arrow/.test(e.key))) return;
  if (e.key === '/') { e.preventDefault(); search(); } else if (e.code === 'KeyQ') { if (!e.repeat) wheel(true); } else if (/^Digit\d$/.test(e.code)) go(SECS[(+e.code[5] + 9) % 10] + '/');
  else if (side && !narrow.matches && /^Arrow/.test(e.key)) { e.preventDefault(); step((e.key === 'ArrowRight') - (e.key === 'ArrowLeft'), (e.key === 'ArrowDown') - (e.key === 'ArrowUp')); }
});
// 放開 Q：有指到就過去，沒有就收起來
addEventListener('keyup', (e) => { if (e.code !== 'KeyQ') return; if (pop?.wheel ? pop.wheel.held : wheelOn) { if (!pop?.wheel?.take()) shut(); } });
addEventListener('blur', () => { if (pop?.wheel?.held) shut(); });
