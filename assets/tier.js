/**
 * Tier list 排名頁：拖曳 / 點選 / 鍵盤排 S~F，存成圖片分享
 * ---------------------------------------------------------------
 * 只有 <分區>/tier/ 用得到。跟 app.js 共用 $、$$、show、hide、ranks（每一區一份，中英文頁共用同一份）。
 * 滑鼠：按住就拖。手指：短按 = 選起來，長按 = 拖（不然沒辦法捲頁面）。
 */
const TM = $('[data-tier]'), TS = TM.dataset.tier, TT = JSON.parse(TM.dataset.t);
const trs = $$('.tr', TM), pool = $('.pool .tc', TM), tins = $('.tb input', TM), tis = $$('.ti', TM), byId = new Map(tis.map((x) => [x.dataset.id, x]));
const boxOf = (r) => (r ? $(`.tr[data-r="${r}"] .tc`, TM) : pool);
let grp = '', undo = null;

/** 存起來的 → 畫面 */
function place(st) {
  for (const x of tis) pool.append(x);
  for (const [r, L] of Object.entries(st.r || {})) for (const id of L) if (byId.has(id)) boxOf(r)?.append(byId.get(id));
  tins.value = st.n || '';
  sync(false);
}
const state = () => ({ n: tins.value.trim(), r: Object.fromEntries(trs.map((t) => [t.dataset.r, $$('.ti', t).map((x) => x.dataset.id)])) });
/** 畫面 → 存起來、更新數量 */
function sync(save = true) {
  const n = $$('.ti', pool).length, vis = $$('.ti', pool).filter((x) => !(x.hidden = !!grp && x.dataset.g !== grp)).length;
  for (const x of $$('.trs .ti', TM)) x.hidden = false;
  $('.pool h2 small', TM).textContent = `${n} / ${tis.length}`;
  $('.pool .none', TM).hidden = vis > 0;
  $('[data-img]', TM).disabled = n === tis.length;
  $('[data-img]', TM).title = n === tis.length ? TT.first : '';
  if (save) { ranks.set(TS, state()); undo = null; $('[data-reset]', TM).textContent = TT.reset; }
}

// ── 選起來之後選等級（手指 / 鍵盤）─────────────────────────
const bar = D.createElement('aside');
bar.className = 'tp on';
bar.hidden = true;
bar.innerHTML = `<div><b></b><button type="button" class="x" aria-label="${esc(TT.close)}"></button></div><p>${esc(TT.pick)}</p><div class="gb">${trs.map((t) => `<button type="button" data-r="${t.dataset.r}">${t.dataset.r}</button>`).join('')}<button type="button" data-r="" class="w">${esc(TT.out)}</button></div>`;
D.body.append(bar);
let sel = null;
function pick(x) {
  sel?.classList.remove('on');
  sel = x;
  bar.hidden = !x;
  D.body.classList.toggle('tpon', !!x);
  if (!x) return;
  x.classList.add('on');
  const r = x.closest('.tr')?.dataset.r || '';
  $('b', bar).textContent = $('b', x).textContent;
  for (const b of $$('.gb button', bar)) { b.classList.toggle('on', !!r && b.dataset.r === r); if (!b.dataset.r) b.hidden = !r; }
}
/** 放進某一級；從「還沒排的」拿走的話接著選下一個，可以一路排下去 */
function put(x, r, focus) {
  const from = x.parentNode, sib = $$('.ti', pool).filter((y) => !y.hidden), next = from === pool && r ? sib[sib.indexOf(x) + 1] || sib.find((y) => y !== x) : null;
  boxOf(r).append(x);
  sync();
  pick(next || null);
  if (focus) (next || x).focus({ preventScroll: !next });
}
bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x')) pick(null); else if (sel) put(sel, b.dataset.r); });
TM.addEventListener('keydown', (e) => {
  const x = e.target.closest('.ti'), k = e.key.toUpperCase();
  if (!x || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[SABCDF]$/.test(k)) put(x, k, true);
  else if (e.key === 'Backspace' || e.key === 'Delete') put(x, '', true);
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const L = $$('.ti', x.parentNode).filter((y) => !y.hidden); L[(L.indexOf(x) + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length].focus(); } else if (e.key === 'Escape') { pick(null); return; } else return;
  e.preventDefault();
});

// ── 拖曳 ──────────────────────────────────────────────────
let dr = null, late = 0;
const lift = () => {   // 真的開始拖：跟著手走的那一張 + 原本的變淡
  const b = dr.x.getBoundingClientRect();
  dr.on = true;
  pick(null);
  dr.gh = dr.x.cloneNode(true);
  dr.gh.className = 'ti gh';
  dr.gh.style.width = `${b.width}px`;
  dr.dx = dr.px - b.left; dr.dy = dr.py - b.top;
  D.body.append(dr.gh);
  dr.x.classList.add('lift');
  move();
  dr.t = setInterval(() => { const e = 70, v = dr.py < e + 50 ? -14 : dr.py > innerHeight - e ? 14 : 0; if (v) { scrollBy({ top: v, behavior: 'instant' }); move(); } }, 16);   // 拖到邊邊自己捲
};
const move = () => {
  dr.gh.style.transform = `translate(${dr.px - dr.dx}px,${dr.py - dr.dy}px)`;
  const at = D.elementFromPoint(dr.px, dr.py), box = at?.closest('.tr') ? $('.tc', at.closest('.tr')) : at?.closest('.pool') ? pool : null;
  if (!box) return;
  // 插在哪一張前面：同一排裡，中心在手右邊的第一張；整排都在上面的跳過
  const to = $$('.ti', box).find((y) => { if (y === dr.x || y.hidden) return false; const b = y.getBoundingClientRect(); return dr.py < b.top || (dr.py < b.bottom && dr.px < b.left + b.width / 2); }) || null;
  if (dr.x.parentNode !== box || dr.x.nextElementSibling !== to) box.insertBefore(dr.x, to);
};
const drop = (ok) => {
  if (!dr) return;
  const d = dr;
  dr = null;
  clearTimeout(d.wait); clearInterval(d.t);
  if (!d.on) return;
  d.gh.remove();
  d.x.classList.remove('lift');
  if (!ok) d.from.insertBefore(d.x, d.nx);
  late = performance.now();   // 放開的那一下瀏覽器還會送 click：不能當成點選
  sync();
};
TM.addEventListener('pointerdown', (e) => {
  const x = e.target.closest('.ti');
  if (!x || e.button || dr) return;
  dr = { x, id: e.pointerId, px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, from: x.parentNode, nx: x.nextSibling, mouse: e.pointerType === 'mouse' };
  if (!dr.mouse) dr.wait = setTimeout(() => { if (dr) lift(); }, 260);
});
addEventListener('pointermove', (e) => {
  if (!dr || e.pointerId !== dr.id) return;
  dr.px = e.clientX; dr.py = e.clientY;
  if (dr.on) { move(); return; }
  if (Math.hypot(dr.px - dr.sx, dr.py - dr.sy) > 6) { if (dr.mouse) lift(); else drop(false); }
});
addEventListener('pointerup', (e) => { if (dr && e.pointerId === dr.id) drop(true); });
addEventListener('pointercancel', (e) => { if (dr && e.pointerId === dr.id) drop(false); });
addEventListener('blur', () => drop(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && dr?.on) drop(false); });
TM.addEventListener('touchmove', (e) => { if (dr?.on) e.preventDefault(); }, { passive: false });   // 拖的時候頁面不要跟著捲
TM.addEventListener('contextmenu', (e) => { if (e.target.closest('.ti') && (dr && !dr.mouse)) e.preventDefault(); });
TM.addEventListener('dragstart', (e) => e.preventDefault());
TM.addEventListener('click', (e) => { const x = e.target.closest('.ti'); if (x && performance.now() - late > 350) pick(sel === x ? null : x); });

// ── 分類、標題、重來 ───────────────────────────────────────
for (const b of $$('.chips button', TM)) b.addEventListener('click', () => { grp = b.dataset.g; for (const x of $$('.chips button', TM)) x.classList.toggle('on', x === b); pick(null); sync(false); });
tins.addEventListener('input', () => sync());
$('[data-reset]', TM).addEventListener('click', (e) => {
  pick(null);
  if (undo) { const u = undo; place(u); sync(); return; }
  const was = state();
  if (!Object.values(was.r).some((L) => L.length)) return;
  place({ n: was.n });
  sync();
  undo = was;   // 按錯了可以馬上按回來，動了別的才算數
  e.target.textContent = TT.undo;
});

// ── 存成圖片 ──────────────────────────────────────────────
const COL = { S: ['#c8141e', '#f2f2f2'], A: ['#f2f2f2', '#0a0a0b'], B: ['#b9bcc1', '#0a0a0b'], C: ['#868a90', '#0a0a0b'], D: ['#565a61', '#f2f2f2'], F: ['#2d3034', '#f2f2f2'] };
const FONT = getComputedStyle(H).getPropertyValue('--font'), HEAD = getComputedStyle(H).getPropertyValue('--head'), MONO = getComputedStyle(H).getPropertyValue('--mono');
const image = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
/** 一張卡的圖：照片直接用；沒有照片的（剪影）轉成圖 */
const thumbOf = (x) => {
  const im = $('.th img', x);
  if (im) return image(im.src);
  const s = $('.th svg', x).cloneNode(true);
  s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 400); s.setAttribute('height', 200); s.setAttribute('color', '#f2f2f2');
  return image(`data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`);
};
/** 名字放不下就拆兩行：英文照字拆、中文照字數拆 */
function lines(g, s, w) {
  if (g.measureText(s).width <= w) return [s];
  const W = s.match(/[\x21-\x7e]+\s*|\s+|[^\x00-\x7f]/g) || [s], out = [''];
  for (const p of W) { if (out[out.length - 1] && g.measureText(out[out.length - 1] + p.trimEnd()).width > w) out.push(''); out[out.length - 1] += p; }
  if (out.length > 2) { let b = out[1]; while (b && g.measureText(`${b}...`).width > w) b = b.slice(0, -1); return [out[0].trim(), `${b.trim()}...`]; }
  return out.map((p) => p.trim());
}
async function draw() {
  const W = 1600, P = 44, LB = 128, TW = 152, IH = 95, TH = 144, GAP = 8, per = Math.floor((W - P * 2 - LB - GAP) / (TW + GAP));
  const st = trs.map((t) => [t.dataset.r, $$('.ti', t)]), hs = st.map(([, L]) => Math.max(1, Math.ceil(L.length / per)) * (TH + GAP) + GAP), top = 168;
  const c = D.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = top + hs.reduce((a, b) => a + b + 6, 0) + 64;
  const [logo, ...ims] = await Promise.all([image(`${ROOT}assets/img/ui/logo_w.webp`), ...st.flatMap(([, L]) => L.map(thumbOf))]);
  g.fillStyle = '#141517'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#0a0a0b'; g.fillRect(0, 0, W, top - 28);
  if (logo) g.drawImage(logo, P, 24, 92 * logo.width / logo.height, 92);
  g.textBaseline = 'middle'; g.fillStyle = '#f2f2f2';
  const tt = tins.value.trim() || TT.my, tx = P + 236;
  for (let z = 52; z > 26; z -= 2) { g.font = `800 ${z}px ${HEAD}`; if (g.measureText(tt).width <= W - tx - P) break; }
  g.fillText(tt, tx, 71);
  let y = top, i = 0;
  st.forEach(([r, L], n) => {
    g.fillStyle = '#1f2124'; g.fillRect(P, y, W - P * 2, hs[n]);
    g.fillStyle = COL[r][0]; g.fillRect(P, y, LB, hs[n]);
    g.fillStyle = COL[r][1]; g.font = `800 60px ${HEAD}`; g.textAlign = 'center'; g.fillText(r, P + LB / 2, y + hs[n] / 2 + 3);
    L.forEach((x, k) => {
      const X = P + LB + GAP + (k % per) * (TW + GAP), Y = y + GAP + Math.floor(k / per) * (TH + GAP), im = ims[i++];
      g.fillStyle = '#0a0a0b'; g.fillRect(X, Y, TW, TH);
      if (im) {
        const cover = !!$('.th img', x), s = (cover ? Math.max : Math.min)(TW / im.width, IH / im.height) * (cover ? 1 : 0.7), w = im.width * s, h = im.height * s;
        g.save(); g.beginPath(); g.rect(X, Y, TW, IH); g.clip(); g.drawImage(im, X + (TW - w) / 2, Y + (IH - h) / 2, w, h); g.restore();
      }
      g.fillStyle = '#f2f2f2'; g.font = `600 15px ${FONT}`;
      const T = lines(g, $('b', x).textContent, TW - 12);
      T.forEach((s, j) => g.fillText(s, X + TW / 2, Y + IH + (TH - IH) / 2 + (j - (T.length - 1) / 2) * 19 + 1));
    });
    g.textAlign = 'left';
    y += hs[n] + 6;
  });
  g.fillStyle = '#a3a6ab'; g.font = `18px ${MONO}`; g.fillText(TT.url, P, y + 26);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
$('[data-img]', TM).addEventListener('click', async (e) => {
  const b = e.currentTarget;
  b.disabled = true;
  pick(null);
  const blob = await draw().catch((er) => { console.error(er); return null; });
  b.disabled = false;
  if (!blob) return;
  const file = new File([blob], `tier-list-${TS}.png`, { type: 'image/png' }), url = URL.createObjectURL(blob), el = D.createElement('div');
  el.className = 'tshot';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', TT.img);
  el.innerHTML = `<div><img src="${url}" alt="${esc(tins.value.trim() || TT.my)}"><div><a class="btn go" href="${url}" download="${file.name}">${esc(TT.save)}</a>${navigator.canShare?.({ files: [file] }) ? `<button type="button" class="btn" data-a="share">${esc(TT.share)}</button>` : ''}${window.ClipboardItem && navigator.clipboard?.write ? `<button type="button" class="btn" data-a="copy">${esc(TT.copy)}</button>` : ''}<button type="button" class="btn" data-a="x">${esc(TT.close)}</button></div></div>`;
  el.addEventListener('click', async (ev) => {
    const a = ev.target.closest('[data-a]')?.dataset.a;
    if (ev.target === el || a === 'x') hide();
    else if (a === 'share') navigator.share({ files: [file], title: tins.value.trim() || TT.my }).catch(() => {});   // 使用者自己取消也會進來
    else if (a === 'copy') { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); ev.target.textContent = TT.copied; } catch { ev.target.hidden = true; } }
  });
  show(el);
  $('a', el).focus({ preventScroll: true });
});

place(ranks.get(TS));
