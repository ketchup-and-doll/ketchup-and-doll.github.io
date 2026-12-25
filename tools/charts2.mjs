/**
 * 第二批圖表：配件裝上去前後的差別、子彈打穿什麼、護甲擋不擋得住、槍聲傳多遠、物品幾發會壞、爆炸多遠
 * ---------------------------------------------------------------
 * 公式都照遊戲：
 *   護甲（body/armor.js）：擋住的機率 = 1 / (1 + e^((E - T) / 0.15T))，T = 那一塊的防護（焦耳），穿甲彈 T / 3
 *   槍聲（main.js onGunshot）：60 公尺 x 大小；滅音器剩 65% 的距離（alert）
 *   牆 / 門 / 車（weapons/bullets.js、world/build/builder.js）
 *   物品（world/items.js shot）：一發的銳器傷害 = 動能 / 15
 *   爆炸（weapons/explosion.js）：超壓 = 1772 / Z^3 - 114 / Z^2 + 108 / Z（kPa），Z = 距離 / 炸藥重量的立方根
 *   人體（body/ballistics.js traceShot）：data/pen.json 是在遊戲裡對一個站著的人，每 2 公分打一條射線量出來的
 */
import { esc } from './md.mjs';
import { energy, bloom, lines, bars, range, axis, f1, ok, inBody } from './charts.mjs';

const T = {
  zh: {
    m: '公尺', cm: '公分', s: '秒', J: '焦耳', rounds: '發', deg: '度', shot: '第 {n} 發', nums: '看數字', name: '武器', wo: '沒裝', w: '裝上', before: '沒裝', after: '裝上之後', dist: '距離', x: '倍',
    hear: 'NPC 聽得到多遠', hearN: '在這個距離裡的人會聽到槍聲、開始緊張。越靠左越安靜。', hearT: '槍聲傳多遠', fear: '聽到的人有多緊張', fearN: '一聲槍響讓旁邊的 NPC 增加多少恐懼。超過 0.12 就會從平靜變成警覺。', fearL: '警覺線', en: '子彈的威力', enN: '槍口動能（焦耳）。滅音器讓初速快 3%，威力多大約 6%。',
    climb: '連開 10 發，槍口往上跑多少', climbN: '每一發的上揚加起來，還沒算你自己往下壓。', side: '每一發往旁邊晃多少', grow: '連發越打越散', growN: '用最快的速度一直開，開鏡。', dumbK: '度，越短越好壓',
    pel: '打中人的彈丸', pelN: '開鏡瞄胸口，9 顆裡平均打中幾顆。', pat: '一發散彈打在人身上的樣子', patN: '每一格都是同一把槍的 5 發疊在一起，紅點 = 打中，灰點 = 飛過去。',
    hit: '第一發打中人的機率', hitN: '開鏡瞄胸口。{g}。', adsT: '舉槍要多久', cap: '一個彈匣打多久不用停', capN: '按住不放，打光為止（秒）。', capR: '彈匣幾發',
    drop: '子彈掉多少', keep: '威力剩多少', keepN: '跟原本的 12 鉛徑鹿彈比。', armor: '防彈裝備擋得住嗎', armorN: '10 公尺、正面打中。數字 = 被擋下來的機率。', armorA: '一般彈和穿甲彈', blast: '40mm 榴彈的爆炸範圍', blastN: '空曠地的爆炸壓力（kPa）。35 以上耳膜會破，100 以上會傷到肺。',
    body: '子彈的力氣有多少留在身體裡', bodyN: '正面打一個站著的人。留得越多，那裡傷得越重；剩下的會跟著子彈從背後穿出去。', lv: ['不到 15%', '15% 起', '30% 起', '50% 起', '停在裡面'], row: '打胸口穿得過 {n} 個人', row0: '停在胸口裡', part: '每個部位留下多少力氣', partN: '平均值。剩下的會穿出去。', parts: ['頭', '胸口', '肚子', '大腿', '小腿', '手臂'],
    thr: '打得穿什麼', thrN: '這把槍在 10 公尺打一發，穿過去之後還剩多少速度。', stop: '擋住', sure: '穿過去，剩 {p}% 的速度', chance: '{p}% 的機會打穿', fly: '打不穿的時候會跳彈或停住。',
    things: { door: '木門', frame: '木門框', steel: '鐵門', win: '窗戶玻璃', carwin: '車窗', car: '車身鈑金', cont: '貨櫃', brick: '磚牆（一格）', conc: '水泥牆（一格）', ball: '籃球', ground: '地面、大樓的牆' },
    vest: ['警用背心（前後）', '警用背心（側面）', '軍用背心（插板）', '軍用背心（側面）', '軍用背心（肩、胯）', '工地帽', '鋼盔', '戰術頭盔', '戰術頭盔面罩', '安全帽', '中世紀頭盔', '鑽石頭盔、鎖鏈甲'],
    brk: '開幾槍會壞', brkN: '打在同一個東西上要幾發才會有反應。散彈槍算彈丸全中。', react: '反應', one: '1 發', hurtT: '要多大力', kind: '受到', blunt: '重擊、撞擊', sharp: '開槍、刀割', fire: '火燒', always: '每一下都有', pts: '{n} 點', radius: '範圍 {r} 公尺', tnt: '相當於 {n} 公斤炸藥', no: '沒反應', floats: '浮在水上', sinks: '沉下去', water: '放進水裡', drag: '拖得動', dragNo: '太重，拖不動', dragK: '魔杖',
    hearAll: '每把槍的槍聲傳多遠', hearAllN: '單位公尺。白色是平常，紅色是裝了滅音器。VSS 一出廠就是消音的。', bone: '打穿身體的代價', boneN: '肌肉和器官每 1 公分扣 1 公分的穿透力，骨頭另外扣。以 AK 打穿一根大腿骨（8 公分）為基準。', bones: ['大腿骨、頭骨（進出各一次）', '腰椎', '胸椎', '骨盆', '頸椎', '胸骨', '鎖骨', '肩胛骨', '上顎', '肋骨', '肋軟骨'],
    blastG: '爆炸壓力隨距離下降', blastGN: '空曠地的壓力（kPa）。中間有牆擋住只剩 15%。', guns: '武器',
  },
  en: {
    m: 'm', cm: 'cm', s: 's', J: 'J', rounds: 'rounds', deg: 'deg', shot: 'Shot {n}', nums: 'Show numbers', name: 'Weapon', wo: 'Without', w: 'With', before: 'Without', after: 'With it on', dist: 'Distance', x: 'x',
    hear: 'How far NPCs hear it', hearN: 'Anyone inside this distance hears the shot and gets nervous. Further left is quieter.', hearT: 'How far the shot carries', fear: 'How nervous a listener gets', fearN: 'Fear added to a nearby NPC by one shot. Above 0.12 they go from calm to alert.', fearL: 'Alert', en: 'Bullet power', enN: 'Muzzle energy in joules. A suppressor makes bullets 3% faster, which is about 6% more power.',
    climb: 'Muzzle rise over 10 shots', climbN: 'The rise of every shot added up, before you pull down.', side: 'Side kick per shot', grow: 'Spread while firing', growN: 'Firing as fast as the gun allows, aiming.', dumbK: 'degrees, shorter is easier to control',
    pel: 'Pellets on target', pelN: 'Aiming at the chest: how many of 9 pellets hit on average.', pat: 'What one shell does to a person', patN: 'Each picture stacks 5 shells from the same gun. Red dots hit, gray dots fly past.',
    hit: 'Chance that the first shot hits', hitN: 'Aiming at the chest. {g}.', adsT: 'Time to aim', cap: 'How long one magazine lasts', capN: 'Holding the trigger until it runs dry, in seconds.', capR: 'Magazine size',
    drop: 'Bullet drop', keep: 'Power left', keepN: 'Compared with standard 12 gauge buckshot.', armor: 'Does armor stop it?', armorN: 'At 10 m, hit straight on. The number is the chance that the armor stops the bullet.', armorA: 'Standard and armor-piercing rounds', blast: 'Blast of the 40 mm grenade', blastN: 'Pressure in the open (kPa). Above 35 eardrums burst, above 100 lungs are hurt.',
    body: 'How much of the bullet stays in the body', bodyN: 'Shots from the front at a standing person. The more a spot takes, the worse the wound. The rest leaves through the back with the bullet.', lv: ['Under 15%', 'From 15%', 'From 30%', 'From 50%', 'Stops inside'], row: 'Chest shots go through {n}', row0: 'Stops in the chest', part: 'How much each body part takes', partN: 'Averages. The rest goes out the other side.', parts: ['Head', 'Chest', 'Belly', 'Thigh', 'Shin', 'Arm'],
    thr: 'What it goes through', thrN: 'One shot at 10 m, and how much speed is left on the other side.', stop: 'Stopped', sure: 'Goes through with {p}% of its speed', chance: '{p}% chance to go through', fly: 'When it does not go through, the bullet ricochets or stops.',
    things: { door: 'Wooden door', frame: 'Wooden door frame', steel: 'Steel door', win: 'Window glass', carwin: 'Car window', car: 'Car body', cont: 'Shipping container', brick: 'Brick wall (one cell)', conc: 'Concrete wall (one cell)', ball: 'Basketball', ground: 'Ground and buildings' },
    vest: ['Police vest (front, back)', 'Police vest (sides)', 'Military vest (plates)', 'Military vest (sides)', 'Military vest (shoulders, groin)', 'Hard hat', 'Steel helmet', 'Combat helmet', 'Combat helmet visor', 'Motorcycle helmet', 'Medieval helmet', 'Diamond helmet, chainmail'],
    brk: 'How many shots break it', brkN: 'Shots into the same object before it reacts. Shotguns count every pellet as a hit.', react: 'Reaction', one: '1 shot', hurtT: 'How much it takes', kind: 'Damage', blunt: 'Heavy hits', sharp: 'Shots and cuts', fire: 'Fire', always: 'Every hit', pts: '{n} points', radius: '{r} m radius', tnt: 'like {n} kg of TNT', no: 'Nothing', floats: 'Floats', sinks: 'Sinks', water: 'In water', drag: 'Can be dragged', dragNo: 'Too heavy to drag', dragK: 'Wand',
    hearAll: 'How far each gun is heard', hearAllN: 'In meters. White is normal, red is with a suppressor. The VSS is silenced from the factory.', bone: 'What a body costs a bullet', boneN: 'Every centimeter of muscle or organ takes 1 cm of penetration, and bones take extra. Based on an AK going through a thigh bone, which costs 8 cm.', bones: ['Thigh bone, skull (on the way in and out)', 'Lower spine', 'Upper spine', 'Pelvis', 'Neck', 'Breastbone', 'Collarbone', 'Shoulder blade', 'Upper jaw', 'Ribs', 'Rib cartilage'],
    blastG: 'Blast pressure over distance', blastGN: 'Pressure in the open (kPa). A wall in between leaves only 15%.', guns: 'Weapon',
  },
};
/** 護甲每一塊的防護（焦耳），順序照上面的 vest */
const ARMOR = [1000, 300, 3000, 2600, 1000, 120, 650, 1300, 300, 260, 480, Infinity];
const BONES = [1, 0.8, 0.7, 0.7, 0.6, 0.5, 0.4, 0.35, 0.35, 0.25, 0.12];
const pStop = (E, t, k = 1) => (t === Infinity ? 1 : 1 / (1 + Math.exp((E - t / k) / (0.15 * t / k))));
const pc = (p) => (p > 0.995 ? '100%' : p < 0.005 ? '0%' : `${Math.round(100 * p)}%`);
const wrap = (h) => `<div class="charts">${h.filter(Boolean).join('')}</div>`;
const tbl = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const nums = (t, head, rows) => `<details class="nums"><summary>${esc(t.nums)}</summary>${tbl(head, rows)}</details>`;

/** 兩點之間一條線：沒裝（白）→ 裝上（紅）。R = [{ href, n, a, b, txt }] */
function dumb(title, note, keys, R) {
  const mx = Math.max(...R.flatMap((r) => [r.a, r.b])) * 1.04, P = (v) => (100 * v / mx).toFixed(1);
  return `<figure class="ch bars dumb"><figcaption><b>${esc(title)}</b><small>${esc(note)}</small><span class="key"><span><i class="main"></i>${esc(keys[0])}</span><span><i class="hot"></i>${esc(keys[1])}</span></span></figcaption><div>${R.map((r) => { const lo = Math.min(r.a, r.b), hi = Math.max(r.a, r.b); return `<a href="${r.href}"><span>${esc(r.n)}</span><i><s style="left:${P(lo)}%;width:${(P(hi) - P(lo)).toFixed(1)}%"></s><em class="main" style="left:${P(r.a)}%"></em>${r.a === r.b ? '' : `<em class="hot" style="left:${P(r.b)}%"></em>`}</i><b>${esc(r.txt)}</b></a>`; }).join('')}</div></figure>`;
}
const seed = (n) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const RAD = Math.PI / 180;
/** 散彈一發：每顆落在哪（公尺，瞄胸口 1.3）*/
function pattern(ads, pel, n, d, r) {
  const R = [], a0 = r() * 2 * Math.PI, q0 = d * Math.tan(Math.sqrt(r()) * ads * RAD), cx = Math.cos(a0) * q0, cy = 1.3 + Math.sin(a0) * q0;
  for (let i = 0; i < n; i++) { const a = r() * 2 * Math.PI, q = d * Math.tan(Math.sqrt(r()) * pel * RAD); R.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  return R;
}
function pelHit(ads, pel, n, d) { const r = seed(4242), N = 900; let k = 0; for (let i = 0; i < N; i++) for (const [x, y] of pattern(ads, pel, n, d, r)) if (inBody(x, y)) k++; return k / N; }
/** 單發：打中人的機率 */
function hitP(deg, d) { const r = seed(99), N = 6000; let k = 0; for (let i = 0; i < N; i++) { const a = r() * 2 * Math.PI, q = d * Math.tan(Math.sqrt(r()) * deg * RAD); if (inBody(Math.cos(a) * q, 1.3 + Math.sin(a) * q)) k++; } return 100 * k / N; }

const MAN = '<path class="mn" d="M-.12 1.62A.12 .12 0 1 0 .12 1.62A.12 .12 0 1 0 -.12 1.62ZM-.21 1.5H.21V1.46H.3V.8H.21V.92H.19V0H.02V.92H-.02V0H-.19V.92H-.21V.8H-.3V1.46H-.21Z"/>';
/** 人形 + 彈著點，一格一個距離 */
function patterns(t, title, note, cols) {
  const W = 1.5, H = 2;
  return `<figure class="ch pats"><figcaption><b>${esc(title)}</b><small>${esc(note)}</small></figcaption><div class="pg">${cols.map((c) => { const r = seed(c.seed || 7), P = []; for (let i = 0; i < 5; i++) P.push(...pattern(c.ads, c.pel, c.n, c.d, r)); return `<div><svg viewBox="${-W / 2} ${-H + 0.02} ${W} ${H}" role="img" aria-label="${esc(c.cap)}"><g transform="scale(1 -1)">${MAN}${P.filter(([x, y]) => Math.abs(x) < W / 2 && y > 0 && y < H).map(([x, y]) => `<circle class="${inBody(x, y) ? 'in' : 'off'}" cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r=".017"/>`).join('')}</g></svg><small>${esc(c.cap)}</small></div>`; }).join('')}</div></figure>`;
}

const hearM = (w, k = 1) => 60 * w.bal.alert * k;
const mod = (w, r) => ({ ...w, stat: { ...w.stat, v: w.stat.v * (r.v || 1), kick: w.stat.kick * (r.up || 1) }, bal: { ...w.bal, m: w.bal.m * (r.m || 1), per: w.bal.per * (r.per || 1), ads: w.bal.ads * (r.ads || 1) } });
const e10 = (w, k = 1) => energy(w, 10) * k;

/** 一種配件的圖：x = 配件、W = 全部的槍 */
export function attCharts(x, W, l, name, href) {
  const t = T[l], on = x.guns.map((g) => W.find((w) => w.id === g)).filter(ok), E = x.eff, H = [], K = [t.wo, t.w], row = (w, a, b, txt) => ({ href: href(w), n: name(w), a, b, txt }), d1 = (v) => f1(+v.toFixed(2));
  let end = '';
  if (x.id === 'suppressor') {
    const R = [...on].sort((a, b) => hearM(b) - hearM(a));
    H.push(dumb(t.hear, t.hearN, K, R.map((w) => row(w, hearM(w), hearM(w, 0.65), `${f1(hearM(w))} > ${f1(hearM(w, 0.65))} ${t.m}`))));
    const ak = W.find((w) => w.id === 'ak'), pi = W.find((w) => w.id === 'pistol'), fe = (w, k) => range(0, 90, 3).map((d) => [d, d <= hearM(w, k) ? w.bal.loud * k * 0.5 * Math.exp(-d / 14) : 0]);
    H.push(lines({ title: t.fear, note: t.fearN, xu: t.m, yu: '', x: [0, 90], xt: [0, 30, 60, 90], y: [0, 0.8], step: 3, key: [['main', name(ak)], ['hot', `${name(ak)} + ${nm1(x, l)}`], ['dim', t.fearL]], S: [{ n: t.fearL, c: 'dim', p: [[0, 0.12], [90, 0.12]] }, { n: K[0], c: 'main', p: fe(ak, 1) }, { n: K[1], c: 'hot', p: fe(ak, 0.65) }] }));
    H.push(dumb(t.en, t.enN, K, R.filter((w) => !w.stat.pellets).map((w) => row(w, energy(w), energy(w) * 1.03 ** 2, `${f1(energy(w))} > ${f1(energy(w) * 1.03 ** 2)}`))));
    H.push(dumb(t.climb, t.climbN, K, R.map((w) => { const n = Math.min(10, w.stat.mag); return row(w, w.stat.kick * n, w.stat.kick * n * 0.9, `${d1(w.stat.kick * n)} > ${d1(w.stat.kick * n * 0.9)}`); })));
    end = nums(t, [t.name, `${t.hearT} (${t.m})`, t.after, `${t.en} (${t.J})`, t.after], R.map((w) => [link(w, name, href), f1(hearM(w)), f1(hearM(w, 0.65)), f1(energy(w)), f1(energy(w) * 1.0609)]));
    void pi;
  }
  if (x.id === 'comp') {
    const R = [...on].sort((a, b) => b.stat.kick - a.stat.kick), n10 = (w) => Math.min(10, w.stat.mag);
    H.push(dumb(t.climb, t.climbN, K, R.map((w) => row(w, w.stat.kick * n10(w), w.stat.kick * n10(w) * 0.68, `${d1(w.stat.kick * n10(w))} > ${d1(w.stat.kick * n10(w) * 0.68)}`))));
    H.push(dumb(t.side, t.dumbK, K, R.map((w) => row(w, w.stat.side, w.stat.side * 0.6, `${d1(w.stat.side)} > ${d1(w.stat.side * 0.6)}`))));
    for (const id of ['ak', 'uzi']) { const w = on.find((q) => q.id === id); if (!w) continue; const A = bloom(w, true, 12), B = bloom(mod(w, { per: 0.8 }), true, 12), [mx, ny] = axis(Math.max(...A)); H.push(lines({ title: `${name(w)}: ${t.grow}`, note: t.growN, xu: '', yu: t.deg, x: [1, 12], xt: [1, 6, 12], y: [0, mx], ny, step: 1, key: [['main', K[0]], ['hot', K[1]]], S: [{ n: K[0], c: 'main', p: A.map((v, i) => [i + 1, v]) }, { n: K[1], c: 'hot', p: B.map((v, i) => [i + 1, v]) }] }).replace('data-ch="', `data-shot="${esc(t.shot)}" data-ch="`)); }
    H.push(dumb(t.hear, t.hearN, K, R.map((w) => row(w, hearM(w), hearM(w, 1.1), `${f1(hearM(w))} > ${f1(hearM(w, 1.1))} ${t.m}`))));
    end = nums(t, [t.name, t.climb, t.after, t.side, t.after], R.map((w) => [link(w, name, href), d1(w.stat.kick * n10(w)), d1(w.stat.kick * n10(w) * 0.68), d1(w.stat.side), d1(w.stat.side * 0.6)]));
  }
  if (x.id === 'choke') {
    for (const w of on) {
      const g = (k) => range(2, 60, 2).map((d) => [d, pelHit(w.bal.ads, w.bal.pel * k, w.stat.pellets, d)]);
      H.push(lines({ title: `${name(w)}: ${t.pel}`, note: t.pelN, xu: t.m, yu: '', x: [0, 60], xt: [0, 20, 40, 60], y: [0, 10], step: 2, key: [['main', K[0]], ['hot', K[1]]], S: [{ n: K[0], c: 'main', p: g(1) }, { n: K[1], c: 'hot', p: g(0.55) }] }));
    }
    const w = on[0]; H.push(patterns(t, `${name(w)}: ${t.pat}`, t.patN, [10, 20, 35].flatMap((d) => [1, 0.55].map((k, i) => ({ ads: w.bal.ads, pel: w.bal.pel * k, n: w.stat.pellets, d, seed: d, cap: `${d} ${t.m}, ${K[i]}` })))));
    end = nums(t, [t.dist, ...on.flatMap((q) => [name(q), t.after])], [5, 10, 15, 20, 30, 40, 50].map((d) => [`${d} ${t.m}`, ...on.flatMap((q) => [f1(pelHit(q.bal.ads, q.bal.pel, 9, d)), f1(pelHit(q.bal.ads, q.bal.pel * 0.55, 9, d))])]));
  }
  if (x.slot === 'optic') {
    const k = E.r.spreadAds || 1, pick = ['ar', 'ak', 'pistol', 'mp5', 'uzi', 'shotgun'].map((id) => on.find((w) => w.id === id)).filter(Boolean).filter((w) => !w.stat.pellets).slice(0, 4);
    for (const w of pick) H.push(lines({ title: `${name(w)}: ${t.hit}`, note: t.hitN.replace('{g}', `${f1(w.bal.ads)} > ${f1(w.bal.ads * k)} ${t.deg}`), xu: t.m, yu: '%', x: [0, 250], xt: [0, 125, 250], y: [0, 100], step: 10, key: [['main', K[0]], ['hot', K[1]]], S: [{ n: K[0], c: 'main', p: range(10, 250, 10).map((d) => [d, hitP(w.bal.ads, d)]) }, { n: K[1], c: 'hot', p: range(10, 250, 10).map((d) => [d, hitP(w.bal.ads * k, d)]) }] }));
    const add = E.a.adsTime || 0;
    H.push(dumb(t.adsT, t.s, K, on.map((w) => row(w, w.stat.ads, w.stat.ads + add, `${w.stat.ads.toFixed(2)} > ${(w.stat.ads + add).toFixed(2)} ${t.s}`))));
    end = nums(t, [t.name, ...[50, 100, 200].flatMap((d) => [`${d} ${t.m}`, t.after])], on.filter((w) => !w.stat.pellets).map((w) => [link(w, name, href), ...[50, 100, 200].flatMap((d) => [`${Math.round(hitP(w.bal.ads, d))}%`, `${Math.round(hitP(w.bal.ads * k, d))}%`])]));
  }
  if (E.cap && x.slot === 'mag') {
    H.push(dumb(t.capR, t.rounds, K, on.map((w) => row(w, w.stat.mag, E.cap[w.id], `${w.stat.mag} > ${E.cap[w.id]}`))));
    const sec = (n, w) => (n - 1) * 60 / w.stat.rpm, au = on.filter((w) => w.stat.auto);
    if (au.length) H.push(dumb(t.cap, t.capN, K, au.map((w) => row(w, sec(w.stat.mag, w), sec(E.cap[w.id], w), `${sec(w.stat.mag, w).toFixed(1)} > ${sec(E.cap[w.id], w).toFixed(1)}`))));
  }
  if (x.id === 'ap' || x.id === 'fmj') {
    const V = ARMOR.map((a, i) => [a, t.vest[i]]).slice(0, 11), G = ['pistol', 'mp5', 'ak', 'ar'].map((id) => on.find((w) => w.id === id)).filter(Boolean), ap = x.id === 'ap';
    for (const w of G) H.push(dumb(`${name(w)}: ${t.armor}`, t.armorN, [t.wo, t.w].map((_, i) => (ap ? [l === 'zh' ? '一般彈' : 'Standard', l === 'zh' ? '穿甲彈' : 'Armor-piercing'] : [l === 'zh' ? '一般彈' : 'Standard', l === 'zh' ? '穿甲彈' : 'Armor-piercing'])[i]), V.map(([a, n]) => { const p = pStop(e10(w), a), q = pStop(e10(w, 0.9 * 1.06 ** 2), a, 3); return { href: `${href(w)}`, n, a: p * 100, b: q * 100, txt: `${pc(p)} > ${pc(q)}` }; })));
  }
  if (['12ga', '20ga', 'bean', 'dragon'].includes(x.id) || x.id === 'pepper') {
    const w = W.find((q) => q.id === (x.id === 'pepper' ? 'pistol' : 'shotgun')), S0 = { v: w.stat.v, m: w.bal.m, n: w.stat.pellets || 1, pel: w.bal.pel, k: 0, max: w.bal.max };
    const A = { '12ga': S0, '20ga': { ...S0, v: w.stat.v, m: 0.0016, n: 20, pel: w.bal.pel * 1.15 }, bean: { v: 85, m: 0.04, n: 1, pel: 0, k: 0.004, max: 90 }, dragon: { v: 320, m: 0.0011, n: 14, pel: w.bal.pel * 2.4, k: 0.02, max: 45 }, pepper: { v: 90, m: 0.0032, n: 1, pel: 0, k: 0.006, max: 70 } }[x.id];
    if (E.set.maxRange) A.max = E.set.maxRange;
    if (x.id !== 'bean' && x.id !== 'pepper') {
      const g = (q) => range(2, 60, 2).filter((d) => d <= q.max).map((d) => [d, 100 * pelHit(w.bal.ads, q.pel, q.n, d) / q.n]), S = [{ n: name({ name: x.name }), c: 'hot', p: g(A), stop: A.max < 60 }];
      if (x.id !== '12ga') S.unshift({ n: l === 'zh' ? '12 鉛徑鹿彈' : '12 ga buckshot', c: 'main', p: g(S0) });
      H.push(lines({ title: l === 'zh' ? '彈丸打中人的比例' : 'Share of pellets that hit', note: l === 'zh' ? '泵動散彈槍開鏡瞄胸口。' : 'Pump shotgun, aiming at the chest.', xu: t.m, yu: '%', x: [0, 60], xt: [0, 20, 40, 60], y: [0, 100], step: 2, key: S.map((s) => [s.c, s.n]), S }));
      H.push(patterns(t, t.pat, t.patN, [8, 15, 30].map((d) => ({ ads: w.bal.ads, pel: A.pel, n: A.n, d, seed: d, cap: `${d} ${t.m}` }))));
    } else {
      // 飛得慢的：下墜
      const drop = (v, k) => { const R = []; let X = 0, y = 0, vx = v, vy = 0, n = 0; while (X < A.max + 1) { while (X >= n) { R.push([n, -y * 100]); n += 5; } const sp = Math.hypot(vx, vy), dt = 1 / 480; vx -= k * sp * vx * dt; vy -= (k * sp * vy + 9.81) * dt; X += vx * dt; y += vy * dt; } return R; };
      const D = drop(A.v, x.id === 'pepper' ? 0.006 : 0), B = drop(w.stat.v, 0), [mx, ny] = axis(Math.max(...D.map((q) => q[1])));
      H.push(lines({ title: t.drop, note: l === 'zh' ? '準星對準的地方往下算。' : 'How far below the crosshair it lands.', xu: t.m, yu: t.cm, inv: true, x: [0, Math.round(A.max / 10) * 10], xt: range(0, Math.round(A.max / 10) * 10, Math.round(A.max / 10) * 10 / 2), y: [0, mx], ny, step: 5, key: [['main', l === 'zh' ? '一般子彈' : 'Standard round'], ['hot', nm1(x, l)]], S: [{ n: l === 'zh' ? '一般子彈' : 'Standard round', c: 'main', p: B }, { n: nm1(x, l), c: 'hot', p: D }] }));
    }
    const EN = (q) => 0.5 * q.m * q.v ** 2, L = [['12ga', S0], ['20ga', { v: w.stat.v, m: 0.0016, n: 20 }], ['bean', { v: 85, m: 0.04, n: 1 }], ['dragon', { v: 320, m: 0.0011, n: 14 }]], nmz = { '12ga': ['12 鉛徑鹿彈', '12 ga buckshot'], '20ga': ['20 鉛徑', '20 gauge'], bean: ['豆袋彈', 'Beanbag'], dragon: ['龍息彈', "Dragon's breath"] };
    if (x.id !== 'pepper') H.push(bars(l === 'zh' ? '一發的總威力' : 'Total power per shell', l === 'zh' ? '所有彈丸的槍口動能加起來（焦耳）。' : 'Muzzle energy of every pellet added up, in joules.', L.map(([id, q]) => ({ href: href(w).replace(/weapons\/\w+\/$/, `attachments/${id}/`), n: nmz[id][l === 'zh' ? 0 : 1], v: EN(q) * q.n, txt: f1(EN(q) * q.n), on: id === x.id }))));
  }
  if (x.id === 'gl') H.push(blast(t, t.blast, t.blastN, [{ n: '40 mm', kg: 0.08, c: 'hot' }, { n: l === 'zh' ? '手榴彈' : 'Hand grenade', kg: 0.25, c: 'main' }], 12));
  return H.length ? wrap(H) + end : '';
}
const nm1 = (x, l) => x.name[l === 'zh' ? 0 : 1];
const link = (w, name, href) => `<a href="${href(w)}">${esc(name(w))}</a>`;

export const over = (kg, r) => { const Z = Math.max(r, 0.4) / Math.cbrt(kg); return Math.max(0, 1772 / Z ** 3 - 114 / Z ** 2 + 108 / Z); };
function blast(t, title, note, L, far = 15) {
  const top = 200;
  return lines({ title, note, xu: t.m, yu: 'kPa', x: [0, far], xt: range(0, far, far / 3), y: [0, top], step: far / 30, key: L.map((q) => [q.c, q.n]), S: [...L.map((q) => ({ n: q.n, c: q.c, p: range(0.2, far, 0.2).map((r) => [r, Math.min(top, over(q.kg, r))]) }))] });
}
/** 爆炸頁 / 投擲物：L = [[名稱, kg, 樣式]] */
export const blastChart = (l, L, far) => `<div class="charts one slim">${blast(T[l], T[l].blastG, T[l].blastGN, L.map(([n, kg, c]) => ({ n, kg, c })), far)}</div>`;

/** 人形圖：data/pen.json = 遊戲裡對站著的人量的（每格 [穿過幾公分, 骨頭的份量]）→ 這把槍的力氣有幾成留在身體裡，5 種深淺 */
const LV = [0.15, 0.3, 0.5, 1];
const used = (q, pen, bone) => (q[0] + bone * q[1]) / pen;
function bodyMap(P, pen, bone) {
  const N = P.N, seg = ['', '', '', '', ''], at = (j, i) => { const q = P.th[j * N + i]; return q ? LV.filter((v) => used(q, pen, bone) >= v).length : -1; };
  for (let j = 0; j < P.M; j++) for (let i = 0; i < N;) { const c = at(j, i); let e = i + 1; while (e < N && at(j, e) === c) e++; if (c >= 0) seg[c] += `M${i} ${j}h${e - i}v1h${i - e}z`; i = e; }
  return `<svg viewBox="4 0 ${N - 8} ${P.M}" shape-rendering="crispEdges" aria-hidden="true">${seg.map((d, i) => (d ? `<path class="l${i}" d="${d}"/>` : '')).join('')}</svg>`;
}
/** 每個部位平均穿過幾公分、骨頭的份量（從同一份量測取平均）*/
const PART = (x, y) => { const a = Math.abs(x); return y > 1.52 && a < 0.12 ? 'head' : y > 1.12 && y < 1.45 && a < 0.17 ? 'chest' : y > 0.9 && y < 1.1 && a < 0.15 ? 'belly' : y > 0.5 && y < 0.85 && a > 0.03 && a < 0.18 ? 'thigh' : y > 0.1 && y < 0.42 && a < 0.2 ? 'shin' : y > 0.8 && y < 1.08 && a > 0.2 ? 'arm' : ''; };
let _pt = null;
function parts(P) {
  if (_pt) return _pt; const R = {};
  P.th.forEach((q, k) => { if (!q) return; const p = PART(((k % P.N) - P.N / 2 + 0.5) * P.s, (P.M - Math.floor(k / P.N) - 0.5) * P.s); if (p) (R[p] ??= []).push(q); });
  return (_pt = Object.fromEntries(['head', 'chest', 'belly', 'thigh', 'shin', 'arm'].map((k) => [k, [0, 1].map((i) => R[k].reduce((s, q) => s + q[i], 0) / R[k].length)])));
}
/** L = [{ k 名稱, pen, bone, h 連結 }] */
export function bodyMaps(P, l, L) {
  const t = T[l];
  return `<figure class="ch bmap"><figcaption><b>${esc(t.body)}</b><small>${esc(t.bodyN)}</small><span class="key">${t.lv.map((n, i) => `<span><i class="l${i}"></i>${esc(n)}</span>`).join('')}</span></figcaption><div>${L.map((q) => { const c = used(parts(P).chest, q.pen, q.bone), n = Math.floor(1 / c); return `<${q.h ? `a href="${q.h}"` : 'div'}>${bodyMap(P, q.pen, q.bone)}<b>${esc(q.n)}</b><small>${esc(n ? t.row.replace('{n}', n) : t.row0)}</small></${q.h ? 'a' : 'div'}>`; }).join('')}</div></figure>`;
}
/** 各部位留下幾成 */
const partBars = (P, l, n, pen, bone) => { const t = T[l]; return `<figure class="ch bars"><figcaption><b>${esc(t.part)}</b><small>${esc(t.partN)}</small></figcaption><div>${Object.entries(parts(P)).map(([k, q], i) => { const u = Math.min(1, used(q, pen, bone)); return `<div class="r"><span>${esc(t.parts[i])}</span><i><u style="width:${(100 * u).toFixed(1)}%"></u></i><b>${pc(u)}</b></div>`; }).join('')}</div></figure>`; };

/** 打在 10 公尺外的東西上：[狀態 0 擋住 1 穿 2 機率, 數字] */
function through(w) {
  const E = e10(w), v = w.stat.v, s = (f) => [1, Math.round(100 * f)], q = (lose) => (E > lose ? s(Math.sqrt((E - lose) / E)) : [0]);
  return { win: s(0.85), carwin: s(0.9), ball: s(0.97), car: s(0.85), door: q(90), frame: q(260), steel: E > 3200 ? [1, Math.round(100 * Math.sqrt(Math.max(0.05, (E - 1500) / E)))] : E > 1200 ? [2, Math.max(1, Math.round(100 * Math.min(0.12, (E - 1200) / 9000)))] : [0], cont: v > 600 && w.stat.pen > 20 ? s(0.7) : [0], brick: E > 2600 ? s(Math.sqrt(1 - 2600 / E) * 0.85) : [0], conc: E > 9500 ? s(Math.sqrt(1 - 9500 / E) * 0.85) : [0], ground: [0] };
}
const thrTxt = (t, [k, p]) => (k === 1 ? t.sure : k === 2 ? t.chance : t.stop).replace('{p}', p);

/** 武器頁：槍聲、人形圖、護甲、打得穿什麼 */
export function gunMore(w, P, l, name) {
  if (!ok(w)) return ''; const t = T[l], n = name(w), ap = w.att && Object.values(w.att).some((a) => a.includes('ap'));
  const A = ARMOR.map((a, i) => ({ n: t.vest[i], v: 100 * pStop(e10(w), a) })), TH = through(w), sup = w.att && Object.values(w.att).some((a) => a.includes('suppressor'));
  const hear = [[t.wo, hearM(w)], ...(sup ? [[l === 'zh' ? '裝滅音器' : 'With a suppressor', hearM(w, 0.65)]] : [])];
  return `<div class="charts">${bodyMaps(P, l, [{ n, pen: w.stat.pen, bone: w.bal.bone }, ...(ap ? [{ n: l === 'zh' ? '穿甲彈' : 'Armor-piercing', pen: w.stat.pen * 1.7, bone: w.bal.bone * 0.55 }] : [])])}${partBars(P, l, n, w.stat.pen, w.bal.bone)}
<figure class="ch bars"><figcaption><b>${esc(t.armor)}</b><small>${esc(t.armorN)}</small></figcaption><div>${A.map((r) => `<div class="r"><span>${esc(r.n)}</span><i><u style="width:${r.v.toFixed(1)}%"></u></i><b>${pc(r.v / 100)}</b></div>`).join('')}</div></figure>
<figure class="ch thr"><figcaption><b>${esc(t.thr)}</b><small>${esc(t.thrN)} ${esc(t.fly)}</small></figcaption><ul>${Object.entries(TH).map(([k, r]) => `<li class="k${r[0]}"><span>${esc(t.things[k])}</span><b>${esc(thrTxt(t, r))}</b></li>`).join('')}</ul></figure>
<figure class="ch bars"><figcaption><b>${esc(t.hearT)}</b><small>${esc(t.hearN)}</small></figcaption><div>${hear.map(([a, v]) => `<div class="r"><span>${esc(a)}</span><i><u style="width:${(100 * v / 180).toFixed(1)}%"></u></i><b>${f1(v)} ${t.m}</b></div>`).join('')}</div></figure></div>`;
}

/** 彈道頁的大表 */
export const guide = {
  bodies: (W, P, l, name, href) => `<div class="charts one">${bodyMaps(P, l, W.filter(ok).map((w) => ({ n: name(w), pen: w.stat.pen, bone: w.bal.bone, h: href(w) })))}</div>`,
  ammo: (W, P, l) => { const w = W.find((q) => q.id === 'shotgun'), n = (z, e) => (l === 'zh' ? z : e); return `<div class="charts one">${bodyMaps(P, l, [{ n: n('12 鉛徑鹿彈', '12 ga buckshot'), pen: w.stat.pen, bone: w.bal.bone }, { n: n('20 鉛徑', '20 gauge'), pen: 24, bone: w.bal.bone }, { n: n('龍息彈', "Dragon's breath"), pen: 5, bone: w.bal.bone }, { n: n('豆袋彈', 'Beanbag'), pen: 2, bone: w.bal.bone }, { n: n('胡椒彈', 'Pepper ball'), pen: 1, bone: 11 }])}</div>`; },
  bones: (l) => { const t = T[l]; return `<div class="charts one"><figure class="ch bars"><figcaption><b>${esc(t.bone)}</b><small>${esc(t.boneN)}</small></figcaption><div>${BONES.map((b, i) => `<div class="r"><span>${esc(t.bones[i])}</span><i><u style="width:${100 * b}%"></u></i><b>${f1(8 * b)} ${t.cm}</b></div>`).join('')}</div></figure></div>`; },
  armor: (W, l, name, href) => { const t = T[l], G = W.filter(ok); return `<div class="tbl heat"><table><thead><tr><th>${esc(t.guns)}</th>${t.vest.map((v) => `<th>${esc(v)}</th>`).join('')}</tr></thead><tbody>${G.map((w) => `<tr><th>${link(w, name, href)}</th>${ARMOR.map((a) => { const p = pStop(e10(w), a); return `<td style="--h:${p.toFixed(2)}">${pc(p)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; },
  through: (W, l, name, href) => { const t = T[l], G = W.filter(ok), K = Object.keys(t.things); return `<div class="tbl heat"><table><thead><tr><th>${esc(t.guns)}</th>${K.map((k) => `<th>${esc(t.things[k])}</th>`).join('')}</tr></thead><tbody>${G.map((w) => { const R = through(w); return `<tr><th>${link(w, name, href)}</th>${K.map((k) => { const [s, p] = R[k]; return `<td style="--h:${s === 0 ? 1 : s === 2 ? 0.9 : ((100 - p) / 100).toFixed(2)}">${s === 0 ? esc(t.stop) : s === 2 ? `${p}% ${l === 'zh' ? '機率' : 'chance'}` : `${p}%`}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>`; },
  loud: (W, l, name, href) => { const t = T[l], G = W.filter(ok).sort((a, b) => hearM(b) - hearM(a)); return `<div class="charts one">${dumb(t.hearAll, t.hearAllN, [t.wo, l === 'zh' ? '裝滅音器' : 'With a suppressor'], G.map((w) => { const s = w.att && Object.values(w.att).some((a) => a.includes('suppressor')), a = hearM(w), b = s ? hearM(w, 0.65) : a; return { href: href(w), n: name(w), a, b: s ? b : a, txt: s ? `${f1(a)} > ${f1(b)}` : f1(a) }; }))}</div>`; },
};

/** 物品頁：受到什麼會怎樣 + 每把槍幾發會壞 */
export function itemMore(x, W, l, name, href, fx) {
  const t = T[l], U = x.hurt; if (!U) return '';
  const say = (o) => (!o || o.fx === 'none' ? t.no : [fx(o.fx), o.tnt && t.tnt.replace('{n}', o.tnt), o.r && t.radius.replace('{r}', o.r)].filter(Boolean).join(l === 'zh' ? '，' : ', '));
  const R = ['blunt', 'sharp', 'fire'].map((k) => [esc(t[k]), esc(say(U[k])), !U[k] || U[k].fx === 'none' ? '-' : U[k].th ? esc(t.pts.replace('{n}', U[k].th)) : esc(t.always)]);
  let h = tbl([t.kind, t.react, t.hurtT], R);
  if (U.sharp?.th && U.sharp.fx !== 'none') {
    const G = W.filter(ok).map((w) => ({ w, n: Math.max(1, Math.ceil(U.sharp.th / (energy(w, 5) * (w.stat.pellets || 1) / 15) - 1e-6)) })).sort((a, b) => a.n - b.n || energy(b.w) - energy(a.w)), mx = Math.max(...G.map((q) => q.n));
    if (mx === 1) h += `<p>${l === 'zh' ? '每一把槍都是一發就有反應。' : 'One shot from any gun is enough.'}</p>`;
    else h += `<div class="charts one"><figure class="ch bars"><figcaption><b>${esc(t.brk)}</b><small>${esc(t.brkN)}</small></figcaption><div>${G.map((q) => `<a href="${href(q.w)}"><span>${esc(name(q.w))}</span><i><u style="width:${(100 * q.n / mx).toFixed(1)}%"></u></i><b>${q.n} ${l === 'zh' ? '發' : q.n === 1 ? 'shot' : 'shots'}</b></a>`).join('')}</div></figure></div>`;
  }
  const kg = Math.max(U.sharp?.tnt || 0, U.fire?.tnt || 0, x.tnt || 0, x.tntCar || 0);
  if (kg) h += blastChart(l, [[name(x), kg, 'hot'], [l === 'zh' ? '手榴彈' : 'Hand grenade', 0.25, 'main']], 15);
  return h;
}
/** 物品的資訊欄：浮不浮、拖不拖得動 */
export const itemFacts = (x, l) => { const t = T[l]; return x.dens ? [[t.water, x.dens < 1000 ? t.floats : t.sinks], [t.dragK, x.drag ? t.drag : t.dragNo]] : []; };
