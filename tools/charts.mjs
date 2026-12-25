/**
 * 槍的圖表（建站時畫成 SVG，不靠程式也看得到；滑過去的數字、靶子的距離在 assets/app.js）
 * ---------------------------------------------------------------
 * 數字全部照遊戲自己的公式算（weapons/weapon.js、weapons/bullets.js）：
 *   速度 = 初速 x e^(-k x 距離)，動能 = 1/2 m v^2；重力 9.81 x 倍率；有歸零的槍槍管先往上抬。
 *   散佈（度）：每開一發加 per、每秒收 rec，最小 = 腰射 / 開鏡的值，最大 10；子彈落在這個角度的圓裡，面積上均勻。
 *   散彈的彈丸再各自偏一次（pel）。
 */
import { esc } from './md.mjs';

const TXT = {
  zh: { ball: '彈道', keep: '威力剩多少', keepN: '子彈飛越遠越沒力。平的 = 不會衰減，飛到底才消失。', drop: '子彈掉多少', dropN: '準星對準的地方往下算。', zero: '（{z} 公尺歸零）', pel: '打中人的彈丸', pelN: '開鏡瞄胸口，{p} 顆裡平均打中幾顆。', grow: '連發越打越散', growN: '用最快的速度一直開。', tgt: '打得多準', tgtN: '瞄準胸口、站著不動。模擬結果，不含槍口上揚。', first: '第一發命中率', hip: '腰射', ads: '開鏡', others: '其他槍', shot: '第 {n} 發', deg: '度', m: '公尺', cm: '公分', nums: '看數字', dist: '距離', left: '剩餘威力', J: '焦耳', gone: '{m} 公尺後消失', d: '距離', hit: '命中率', ring: '散佈直徑', one: '打一發', ten: '連打 {n} 發', compare: '跟其他槍比',
    cE: '一發的威力', cEn: '槍口動能（焦耳）。散彈槍是整發彈丸加起來。', cF: '威力隨距離衰減', cFn: '有空氣阻力的只有這五把，其他的飛到 250 公尺都不會變弱。', cS: '準度', cSn: '散佈角度，越靠左越準。', cD: '100 公尺掉多少', cDn: '準星對準，子彈實際低了幾公分。', cP: '散彈槍打得到多遠', name: '武器', drop100: '100 公尺下墜', max: '最遠', half: '剩一半威力', never: '不衰減', none: '飛不到' },
  en: { ball: 'Ballistics', keep: 'Power left', keepN: 'Bullets get weaker as they fly. A flat line means no falloff until the bullet disappears.', drop: 'Bullet drop', dropN: 'How far below the crosshair the bullet lands.', zero: ' (zeroed at {z} m)', pel: 'Pellets on target', pelN: 'Aiming at the chest: how many of {p} pellets hit on average.', grow: 'Spread while firing', growN: 'Firing as fast as the gun allows.', tgt: 'Accuracy', tgtN: 'Aiming at the chest, standing still. Simulated, muzzle climb not included.', first: 'First shot hits', hip: 'Hip fire', ads: 'Aiming', others: 'Other guns', shot: 'Shot {n}', deg: 'deg', m: 'm', cm: 'cm', nums: 'Show numbers', dist: 'Distance', left: 'Power left', J: 'J', gone: 'Gone after {m} m', d: 'Distance', hit: 'Hit chance', ring: 'Spread width', one: 'One shot', ten: '{n} shots in a row', compare: 'Compare with other guns',
    cE: 'Power per shot', cEn: 'Muzzle energy in joules. Shotguns count every pellet in the shell.', cF: 'Falloff over distance', cFn: 'Only these five have air drag. Every other gun keeps full power out to 250 m.', cS: 'Accuracy', cSn: 'Spread angle. Further left is more accurate.', cD: 'Drop at 100 m', cDn: 'How many cm below the crosshair the bullet lands.', cP: 'How far shotguns reach', name: 'Weapon', drop100: 'Drop at 100 m', max: 'Range', half: 'Half power at', never: 'No falloff', none: 'Out of range' },
};
export const f1 = (n) => (Math.abs(n) >= 100 ? Math.round(n).toLocaleString('en-US') : String(+n.toFixed(1)));
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)), k = v / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 3 ? 3 : k <= 5 ? 5 : 10) * p; };

/** 縱軸：最大值至少 v，刻度都是整齊的數字；回傳 [最大, 幾格] */
export const axis = (v) => { const p = 10 ** Math.floor(Math.log10(v / 5)); for (const k of [1, 2, 5, 10, 20, 50]) { const n = Math.ceil(v / (k * p) - 1e-9); if (n <= 5) return [k * p * Math.max(n, 2), Math.max(n, 2)]; } return [v, 4]; };

// ── 遊戲的公式 ────────────────────────────────────────────
export const energy = (w, d = 0) => 0.5 * w.bal.m * (w.stat.v * Math.exp(-w.bal.k * d)) ** 2;
/** 比準星低幾公分（正 = 往下）：照遊戲一小步一小步算，回傳每公尺一個 */
function dropAt(w, far) {
  const B = w.bal, dt = 1 / 960, out = [];
  let v = w.stat.v, x = 0, y = 0, a = B.zero ? 0.5 * 9.81 * B.g * (B.zero / v) ** 2 / B.zero : 0, n = 0;
  let c = Math.cos(Math.atan(a)), s = Math.sin(Math.atan(a));
  while (x < far + 1) {
    while (x >= n) out[n++] = -y * 100;
    let vx = c * v, vy = s * v - 9.81 * B.g * dt;
    const L = Math.hypot(vx, vy);
    c = vx / L; s = vy / L; v = L * Math.exp(-B.k * v * dt);
    x += c * v * dt; y += s * v * dt;
  }
  return out;
}
/** 用最快的速度連發，每一發開火時的散佈（度）*/
export function bloom(w, ads, n) {
  const B = w.bal, rest = ads ? B.ads : B.hip, R = [];
  for (let i = 0, s = rest; i < n; i++) { R.push(s); s = Math.max(rest, Math.min(s + B.per, 10) - B.rec * 60 / w.stat.rpm); }
  return R;
}
/** 人的輪廓（公尺，胸口 1.3 = 瞄準點）：頭、身體、手、腿 */
export const inBody = (x, y) => Math.hypot(x, y - 1.62) < 0.12 || (Math.abs(x) < 0.21 && y > 0.92 && y < 1.5) || (Math.abs(x) < 0.3 && y > 0.8 && y < 1.46 && Math.abs(x) > 0.21) || (Math.abs(x) > 0.02 && Math.abs(x) < 0.19 && y > 0 && y <= 0.92);
function pelletsHit(w, d) {
  let s = 12345, n = 0; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 9000, D = Math.PI / 180;
  for (let i = 0; i < N; i++) {
    let x = 0, y = 1.3;
    for (const deg of [w.bal.ads, w.bal.pel]) { const a = r() * 2 * Math.PI, q = d * Math.tan(Math.sqrt(r()) * deg * D); x += Math.cos(a) * q; y += Math.sin(a) * q; }
    if (inBody(x, y)) n++;
  }
  return n / N * w.stat.pellets;
}

// ── 畫圖 ──────────────────────────────────────────────────
/**
 * 折線圖。S = [{ n 名稱, p [[x, y]…], c 樣式（hot / main / dim）, tag 線尾的字, at 'r' | 'b' | 't', stop 線到這裡就斷 }]
 */
export function lines({ title, note, cls = '', S, x, y, xu, yu, w = 360, h = 220, right = 14, step = 1, key, xt, inv, ny = 4 }) {
  const L = 40, T = 14, B = h - 30, Rr = w - right, X = (v) => L + (v - x[0]) / (x[1] - x[0]) * (Rr - L), Y = (v) => (inv ? T + (v - y[0]) / (y[1] - y[0]) * (B - T) : B - (v - y[0]) / (y[1] - y[0]) * (B - T)), r = (v) => +v.toFixed(1);
  const ticks = Array.from({ length: ny + 1 }, (_, i) => y[0] + (y[1] - y[0]) * i / ny), xs = xt || Array.from({ length: 5 }, (_, i) => x[0] + (x[1] - x[0]) * i / 4);
  let s = ticks.map((v) => `<line class="gr" x1="${L}" x2="${Rr}" y1="${r(Y(v))}" y2="${r(Y(v))}"/><text x="${L - 6}" y="${r(Y(v) + 4)}" text-anchor="end">${f1(v)}</text>`).join('');
  s += xs.map((v, i) => `<text x="${r(X(v))}" y="${h - 12}" text-anchor="${i === xs.length - 1 && right < 30 ? 'end' : 'middle'}">${f1(v)}${i === xs.length - 1 ? ' ' + xu : ''}</text>`).join('');
  s += S.map((q) => {
    const e = q.p[q.p.length - 1], ex = r(X(e[0])), ey = r(Y(e[1]));
    return `<polyline class="${q.c}" points="${q.p.map(([a, b]) => `${r(X(a))},${r(Y(b))}`).join(' ')}"/>${q.stop ? `<circle class="${q.c}" cx="${ex}" cy="${ey}" r="4"/>` : ''}${q.tag ? `<text class="tg-l" x="${q.at === 'r' ? ex + 8 : ex}" y="${q.at === 'b' ? ey + 18 + (q.dy || 0) : q.at === 't' ? ey - 9 : ey + 4 + (q.dy || 0)}" text-anchor="${q.at === 'r' ? 'start' : q.at === 'e' || ex > w - 60 ? 'end' : 'middle'}">${esc(q.tag)}</text>` : ''}`;
  }).join('');
  const data = { L, R: Rr, T, B, x, st: step, xu, yu, s: S.filter((q) => q.c !== 'dim').map((q) => ({ n: q.n, c: q.c, p: q.p.map(([a, b]) => [+a.toFixed(1), +b.toFixed(2)]) })) };
  return `<figure class="ch${w > 500 ? ' wide' : ''}${cls}"><figcaption><b>${esc(title)}</b>${note ? `<small>${esc(note)}</small>` : ''}${key ? `<span class="key">${key.map(([c, n]) => `<span><i class="${c}"></i>${esc(n)}</span>`).join('')}</span>` : ''}</figcaption><div class="pl" data-ch="${esc(JSON.stringify(data))}"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">${s}</svg></div></figure>`;
}
export const range = (a, b, k) => Array.from({ length: Math.floor((b - a) / k + 1e-6) + 1 }, (_, i) => a + i * k);

export const ok = (w) => w.stat && w.bal;
/** 一把槍的頁面：衰減 / 下墜 / 連發 / 靶子 */
export function gunCharts(w, all, l, name) {
  if (!ok(w)) return '';
  const t = TXT[l], B = w.bal, X1 = 300, end = Math.min(B.max, X1), n = name(w);
  const keepL = (q) => range(0, Math.min(q.bal.max, X1), 5).map((d) => [d, 100 * energy(q, d) / energy(q)]);
  const out = [];
  out.push(lines({ title: t.keep, note: t.keepN, xu: t.m, yu: '%', x: [0, X1], xt: [0, 100, 200, 300], y: [0, 100], step: 5,
    S: [...all.filter((q) => ok(q) && q !== w).map((q) => ({ n: name(q), c: 'dim', p: keepL(q) })), { n, c: 'hot', p: keepL(w), stop: B.max <= X1, tag: B.max <= X1 ? t.gone.replace('{m}', B.max) : '', at: B.k ? (B.max < 100 ? 'b' : 't') : 'b' }],
    key: [['hot', n], ['dim', t.others]] }));
  if (w.stat.pellets > 1) {
    out.push(lines({ title: t.pel, note: t.pelN.replace('{p}', w.stat.pellets), xu: t.m, yu: '', x: [0, 60], xt: [0, 20, 40, 60], y: [0, 10], step: 2, S: [{ n, c: 'hot', p: range(2, 60, 2).map((d) => [d, pelletsHit(w, d)]) }] }));
  }
  const far = Math.min(200, end), dr = dropAt(w, far), hi = Math.max(...dr), lo = Math.min(...dr);
  const q = nice(Math.max(hi, 6) / 3), [pos, cnt] = axis(Math.max(hi, 5)), top = lo < -2 ? Math.max(q, nice(-lo)) * 3 : pos, bot = lo < -2 ? -top / 3 : 0;
  out.push(lines({ title: t.drop, note: t.dropN + (B.zero ? t.zero.replace('{z}', B.zero) : ''), xu: t.m, yu: t.cm, inv: true, x: [0, far], xt: range(0, far, far / 4), y: [bot, top], ny: lo < -2 ? 4 : cnt, step: far > 100 ? 5 : 2, S: [{ n, c: 'hot', p: range(0, far, far > 100 ? 5 : 2).map((d) => [d, dr[Math.round(d)]]) }] }));
  const N = Math.min(w.stat.mag, 12);
  if (N > 1) {
    const H = bloom(w, false, N), A = bloom(w, true, N), [mx, ny] = axis(Math.max(...H, ...A));
    out.push(lines({ title: t.grow, note: t.growN, xu: '', yu: t.deg, x: [1, N], xt: [...new Set([1, Math.round((N + 1) / 2), N])], y: [0, mx], ny, step: 1,
      S: [{ n: t.hip, c: 'main', p: H.map((v, i) => [i + 1, v]) }, { n: t.ads, c: 'hot', p: A.map((v, i) => [i + 1, v]) }], key: [['main', t.hip], ['hot', t.ads]] }).replace('data-ch="', `data-shot="${esc(t.shot)}" data-ch="`));
  }
  // 靶子：距離拉桿 + 腰射 / 開鏡（app.js 重畫；沒有程式 = 25 公尺開鏡的圓）
  const shots = w.stat.pellets > 1 ? 1 : Math.min(w.stat.mag, 10), T = { hip: bloom(w, false, shots), ads: bloom(w, true, shots), pel: B.pel, n: w.stat.pellets || 1, max: B.max, t: { hit: t.hit, first: t.first, ring: t.ring, m: t.m, cm: t.cm } };
  out.push(`<figure class="ch tgt"><figcaption><b>${esc(t.tgt)}</b><small>${esc(t.tgtN)} ${esc(shots > 1 ? t.ten.replace('{n}', shots) : t.one)}</small></figcaption>
<div class="tgw" data-tgt="${esc(JSON.stringify(T))}"><svg viewBox="0 0 360 220" role="img" aria-label="${esc(t.tgt)}"><g class="man"><circle cx="180" cy="38" r="13"/><path d="M157 51H203V56H213V128H204V115H201V216H182V118H178V216H159V115H156V128H147V56H157Z"/></g><circle class="rg" cx="180" cy="73" r="${(110 * 25 * Math.tan((B.ads + B.pel) * Math.PI / 180)).toFixed(1)}"/><g class="dots"></g></svg>
<div class="tgc"><div class="seg"><button type="button" data-m="hip">${esc(t.hip)}</button><button type="button" data-m="ads" class="on">${esc(t.ads)}</button></div><label><span>${esc(t.dist)} <output>25 ${esc(t.m)}</output></span><input type="range" min="5" max="${Math.min(B.max, 150)}" step="5" value="25" aria-label="${esc(t.dist)}"></label><p class="res"></p></div></div></figure>`);
  const D = [10, 25, 50, 100, 150, 200].filter((d) => d <= end);
  const table = `<details class="nums"><summary>${esc(t.nums)}</summary><div class="tbl"><table><thead><tr><th>${esc(t.dist)}</th><th>${esc(t.left)}</th><th>${esc(t.J)}</th><th>${esc(t.drop)}</th></tr></thead><tbody>${D.map((d) => `<tr><td>${d} ${t.m}</td><td>${Math.round(100 * energy(w, d) / energy(w))}%</td><td>${f1(energy(w, d) * (w.stat.pellets || 1))}</td><td>${f1(dropAt(w, d)[d])} ${t.cm}</td></tr>`).join('')}</tbody></table></div></details>`;
  return `<div class="charts">${out.join('')}</div>${table}`;
}

/** 橫條：R = [{ href, n, v, txt }] */
export const bars = (title, note, R) => { const mx = Math.max(...R.map((r) => Math.abs(r.v))); return `<figure class="ch bars"><figcaption><b>${esc(title)}</b><small>${esc(note)}</small></figcaption><div>${R.map((r) => `<a href="${r.href}"${r.on ? ' class="on"' : ''}><span>${esc(r.n)}</span><i><u style="width:${(100 * Math.max(0, r.v) / mx).toFixed(1)}%"></u></i><b>${esc(r.txt)}</b></a>`).join('')}</div></figure>`; };

/** 全部的槍放在一起比 */
export function compare(all, l, name, href) {
  const t = TXT[l], G = all.filter(ok), E = (w) => energy(w) * (w.stat.pellets || 1), by = (f) => [...G].sort(f), row = (w, v, txt) => ({ href: href(w), n: name(w), v, txt });
  const d100 = (w) => (w.bal.max < 100 ? null : dropAt(w, 100)[100]);
  const drag = G.filter((w) => w.bal.k), pos = { sawnoff: ['b'], aa12: ['b'], musket: ['r'], vss: ['r', 6], barrett: ['r', -2] };
  // 寬版給電腦、窄版給手機（style.css 只留一張；同一張縮小的話字會看不見）
  const two = (f) => f(false) + f(true);
  const fall = two((sm) => lines({ title: t.cF, note: t.cFn, ...(sm ? { cls: ' sm', right: 96 } : { cls: ' lg', w: 720, h: 280, right: 130 }), xu: t.m, yu: '%', x: [0, 300], xt: sm ? [0, 100, 200, 300] : [0, 50, 100, 150, 200, 250, 300], y: [0, 100], step: 5,
    S: drag.map((w) => { const e = Math.min(300, w.bal.max), [at, dy] = pos[w.id] || ['r']; return { n: name(w), c: 'main', tag: name(w), at, dy: sm && w.id === 'sawnoff' ? 8 : dy, stop: w.bal.max < 300, p: range(0, e, 5).map((d) => [d, 100 * energy(w, d) / energy(w)]) }; }) }));
  const sh = G.filter((w) => w.stat.pellets > 1), sc = { shotgun: 'main', aa12: 'hot', sawnoff: 'mid' };
  const pel = two((sm) => lines({ title: t.cP, note: t.pelN.replace('{p}', 9), ...(sm ? { cls: ' sm' } : { cls: ' lg', w: 720, h: 260, right: 24 }), xu: t.m, yu: '', x: [0, 60], xt: [0, 10, 20, 30, 40, 50, 60], y: [0, 10], step: 2, key: sh.map((w) => [sc[w.id], name(w)]), S: sh.map((w) => ({ n: name(w), c: sc[w.id], p: range(2, 60, 2).map((d) => [d, pelletsHit(w, d)]) })) }));
  const S5 = 5, spread = `<figure class="ch bars dumb"><figcaption><b>${esc(t.cS)}</b><small>${esc(t.cSn)}</small><span class="key"><span><i class="hot"></i>${esc(t.ads)}</span><span><i class="main"></i>${esc(t.hip)}</span></span></figcaption><div>${by((a, b) => a.bal.ads + a.bal.pel - b.bal.ads - b.bal.pel).map((w) => { const a = w.bal.ads + w.bal.pel, h = w.bal.hip + w.bal.pel, P = (v) => (100 * Math.min(v, 6) / 6).toFixed(1); return `<a href="${href(w)}"><span>${esc(name(w))}</span><i><s style="left:${P(a)}%;width:${(P(h) - P(a)).toFixed(1)}%"></s><em class="hot" style="left:${P(a)}%"></em><em class="main" style="left:${P(h)}%"></em></i><b>${f1(+a.toFixed(2))} - ${f1(h)}</b></a>`; }).join('')}</div></figure>`;
  const D = G.filter((w) => d100(w) !== null).sort((a, b) => d100(a) - d100(b));
  const half = (w) => (w.bal.k ? Math.log(2) / 2 / w.bal.k : Infinity);
  const table = `<details class="nums"><summary>${esc(t.nums)}</summary><div class="tbl"><table><thead><tr>${[t.name, t.cE + ' (J)', t.half, t.max, t.drop100, t.ads, t.hip].map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${by((a, b) => E(b) - E(a)).map((w) => `<tr><td><a href="${href(w)}">${esc(name(w))}</a></td><td>${f1(E(w))}</td><td>${half(w) < w.bal.max ? `${Math.round(half(w))} ${t.m}` : t.never}</td><td>${w.bal.max} ${t.m}</td><td>${d100(w) === null ? t.none : `${f1(d100(w))} ${t.cm}`}</td><td>${w.bal.ads}</td><td>${w.bal.hip}</td></tr>`).join('')}</tbody></table></div></details>`;
  return `<div class="charts one">${bars(t.cE, t.cEn, by((a, b) => E(b) - E(a)).map((w) => row(w, E(w), f1(E(w)))))}${fall}${spread}${pel}${bars(t.cD, t.cDn, D.map((w) => row(w, d100(w), f1(d100(w)))))}</div>${table}`;
}
export const chartTitle = (l) => TXT[l].ball;
export const compareTitle = (l) => TXT[l].compare;
