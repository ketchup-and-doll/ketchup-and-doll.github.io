/**
 * 從遊戲專案抓資料 → data/game.json（武器數值、中英名稱、物品、天氣、按鍵、更新日誌）
 * ---------------------------------------------------------------
 * 用法：node tools/pull.mjs [遊戲資料夾]     （預設 ../ketchup_and_doll）
 * 遊戲出新版之後跑一次，再 node build.mjs。只讀遊戲的檔案，不會改到遊戲。
 *
 * 只抓「白名單」裡的東西：下面沒列到的（支持者功能、彩蛋、還沒上市的東西）不會進 Wiki。
 * 新武器 / 新地圖要出現在 Wiki = 把 id 加進下面的表。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = path.resolve(process.argv[2] || path.join(HERE, '../ketchup_and_doll'));
const read = (f) => fs.readFileSync(path.join(GAME, f), 'utf8');

// ── 白名單 ────────────────────────────────────────────────
const MAPS = ['ktown', 'drtc', 'office', 'lab', 'dock', 'battlefield', 'metro', 'school', 'platform', 'bedroom', 'airbus', 'farm'];
const SCEN = ['traffic', 'cqb', 'heist', 'sewer', 'conquest', 'mattle', 'dklab', 'highway', 'range'];
/** 分類 → 小類 → 武器（跟遊戲的 Q 輪盤同一套分法）*/
const WHEEL = {
  firearm: { pistol: ['pistol', 'revolver'], smg: ['uzi', 'mp5'], rifle: ['ak', 'ar'], sniper: ['barrett', 'vss'], shotgun: ['shotgun', 'sawnoff', 'aa12'], heavy: ['flamer', 'rocket'], other: ['musket', 'taser', 'crossbow', 'syringe'] },
  melee: { all: ['fists', 'knife', 'bat', 'sword', 'axe', 'chainsaw', 'piledriver'] },
  thrown: { tactical: ['grenade', 'flash', 'smoke', 'molotov', 'c4'], electronic: ['chip', 'drone', 'missile', 'rccar'], other: ['rock', 'basketball', 'firework'] },
  tool: { all: ['drag.grab', 'drag.pin', 'drag.weight', 'drag.team', 'drag.rope', 'drag.mop'] },
  aid: { phone: ['ems'], medical: ['cpr', 'aed', 'bandage', 'transfusion', 'oxygen'], shot: ['painkiller', 'hemostat', 'sedative', 'zserum', 'rage', 'restore', 'esyringe'], other: ['extinguisher', 'cuffs', 'cig', 'builder', 'keepout'] },
};
/** 改裝的種類（L 鍵）：武器 → [字串前綴, 選項…]，名稱 / 說明都在遊戲的字串表 */
const VARIANTS = {
  fists: ['fist', 'bare', 'knuckles', 'gloves', 'mc'], knife: ['knife', 'knife', 'cleaver', 'cutter'], bat: ['bat', 'wood', 'alu', 'spiked'], sword: ['sw', 'longsword', 'machete', 'katana', 'diamond'], axe: ['axe', 'steel', 'diamond'],
  flamer: ['fl', 'fuel', 'acid', 'ln2', 'water', 'mud', 'lava'], rocket: ['rl', 'normal', 'stinger', 'at'], crossbow: ['cb', 'normal', 'pierce', 'fire', 'bomb', 'pixel', 'firework'], smoke: ['sm', 'smoke', 'teargas', 'poison', 'signal'],
  missile: ['@msl', 'std', 'hellfire', 'patriot'], rccar: ['@rcc', 'cam', 'bomb', 'gun', 'suck'], syringe: ['sg', 'painkiller', 'hemostat', 'sedative', 'zserum', 'rage', 'mrage', 'restore', 'esyringe'], builder: ['@bd', 'b', 'c', 'x'],
};
const VEH = ['sedan', 'ev', 'bus', 'moto', 'firetruck', 'ambulance', 'tank', 'mower', 'officechair', 'boat', 'jetski', 'heli', 'g550', 'tomato01'];
const ITEMS = ['crate', 'plank', 'drum', 'jerrycan', 'pot', 'cone', 'beachball', 'bowling', 'glasstable', 'jersey', 'spikestrip', 'caltrop', 'spikewall', 'mine', 'trampoline', 'gluetrap', 'shockplate', 'embers', 'acidbarrel', 'ln2tank', 'exttank', 'iceblock', 'geldummy', 'tommy'];
const DIS = ['acid', 'lavarain', 'hail', 'thunder', 'meteor', 'tornado', 'quake', 'volcano', 'worm', 'tsunami', 'flood', 'roach', 'zombie', 'blood', 'invade'];
const COMBO = ['steam', 'acidwater', 'shock', 'firenado', 'spout', 'roachfly', 'hailstorm', 'acidspin', 'wormquake', 'erupt', 'slosh', 'roachdie', 'roachclimb', 'bloodz', 'bloodwar', 'roachz', 'wormdeep', 'super', 'hailmelt', 'warz'];
const CONTROLS = { main: 'controls', mattle: 'controls.mattle', conquest: 'controls.conquest', heist: 'controls.heist', sewer: 'controls.siege' };
const DRIVE = { boat: 'hint.boat', heli: 'hint.heli', g550: 'hint.plane', tomato01: 'hint.fighter', tank: 'hint.tank', firetruck: 'hint.fire', ambulance: 'hint.amb', mower: 'hint.mower', officechair: 'hint.chair' };
const KIT = { sedan: ['police'], ev: ['rocket'], heli: ['normal', 'combat', 'heliPolice'], officechair: ['chairStock', 'chairOil'] };

// ── 讀遊戲的檔案 ──────────────────────────────────────────
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.location ??= { search: '', hash: '' };
globalThis.window ??= globalThis;
globalThis.document ??= { documentElement: {} };
const { allText } = await import(pathToFileURL(path.join(GAME, 'src/core/i18n.js')).href);
const [EN, ZH] = allText();
/** [中文, 英文]；沒有這個字串 = null */
const T = (k) => (ZH[k] || EN[k] ? [ZH[k] || EN[k], EN[k] || ZH[k]] : null);
/** 從原始碼剪出一個常數（物件）來算，不用把整個遊戲跑起來 */
const pick = (file, name, pre = '') => {
  const s = read(file), a = s.search(new RegExp(`(export )?const ${name} = \\{`)), b = s.indexOf('\n};', a);
  if (a < 0 || b < 0) throw new Error(`${file} 裡找不到 ${name}`);
  return new Function(`${pre}; ${s.slice(a, b + 3).replace(/^export /, '')} return ${name};`)();
};
const { ALLOW } = await import(pathToFileURL(path.join(GAME, 'src/world/disaster/catalog.js')).href);
const GUNS = pick('src/weapons/guns.js', 'GUNS', 'const MUSKET_T = 10, SAWN_T = 2.3');
// 9mm 手槍的數值在 settings.js 的 weapon，不在 GUNS
const { S } = await import(pathToFileURL(path.join(GAME, 'src/core/settings.js')).href);
GUNS.pistol = S.weapon;
const OPTS = pick('src/weapons/attachments.js', 'GUN_OPTS');
const ICON = pick('src/ui/weaponwheel.js', 'ICON');
const NOTES = pick('src/ui/changelog.js', 'NOTES');
const { STORE_BRANDS, AD_COPY } = await import(pathToFileURL(path.join(GAME, 'src/world/brands.js')).href);
/** K 城的假廣告（ads.js FUN）：[底色, 字色, 牌子, 大標, 小標] */
const FUN = (() => { const s = read('src/world/ktown/ads.js'), a = s.indexOf('export const FUN = ['), b = s.indexOf('\n];', a); return new Function(`return ${s.slice(s.indexOf('[', a), b + 2)}`)(); })();
const css = (n) => '#' + n.toString(16).padStart(6, '0');
/** 載入畫面的小提示裡，跟世界觀 / 彩蛋有關的那幾則（本來就公開給每個玩家看的）*/
const TIPS = [3, 4, 5, 6, 9, 10, 11, 12, 15, 17];
const VERSION = read('src/core/version.js').match(/VERSION = '([^']+)'/)[1];

/** 更新日誌照原文，只拿掉講支持者功能的那幾行 / 那一段 */
const SUP = /支持者|supporter/i;
const clean = (L) => L.filter(([h]) => !SUP.test(h)).map(([h, a]) => [h, a.filter((s) => !SUP.test(s))]).filter(([, a]) => a.length);

const variant = (id) => {
  const V = VARIANTS[id];
  if (!V) return [];
  const [p, ...L] = V;
  const nameOf = (k) => (p === '@msl' ? T('msl.k.' + k) : p === '@rcc' ? (k === 'suck' ? T('rcc.suck') : T('rcc.k.' + k)) : p === '@bd' ? T('bd.m.' + k) : p === 'sg' ? T('tool.' + k) : T(`mods.${p}.${k}`));
  const descOf = (k) => (p[0] === '@' ? T(`${p.slice(1)}.d.${k}`) : T(`mods.d.${p}.${k}`));
  return L.map((k) => ({ id: k, name: nameOf(k), desc: descOf(k) })).filter((v) => v.name || v.desc);
};
const weapons = [];
for (const [cat, G] of Object.entries(WHEEL)) for (const [grp, L] of Object.entries(G)) for (const id of L) {
  const g = GUNS[id], o = OPTS[id];
  weapons.push({
    id: id.replace('.', '-'), cat, grp, name: T(id.startsWith('drag.') ? id : 'tool.' + id), icon: ICON[id] || '', nz: ['grenade', 'flash', 'molotov'].includes(id),
    vars: variant(id),
    stat: g ? { mag: g.magSize, rpm: g.rpm, auto: !!g.auto, reload: g.shellReload || +g.reloadTime.toFixed(1), shell: !!g.shellReload, v: g.muzzleVelocity, pen: g.penetrationCm, pellets: g.pellets || 0, kick: g.recoilKickUp, ads: g.adsTime } : null,
    // 彈道：重量 kg、阻力（每公尺）、重力倍率、歸零距離、最遠、散佈（度：腰射 / 開鏡 / 每發加多少 / 每秒收多少）、彈丸自己的散佈
    bal: g ? { m: g.bulletMass, k: g.dragK || 0, g: g.gravK || 1, zero: g.zero || 0, max: g.maxRange || 250, hip: g.spreadHip, ads: g.spreadAds, per: g.spreadPerShot, rec: g.spreadRecover, pel: g.pelletSpread || 0 } : undefined,
    att: o ? Object.fromEntries(['muzzle', 'optic', 'under', 'side', 'mag', 'ammo'].filter((k) => o[k]).map((k) => [k, o[k]])) : null,
  });
}
const ATT = {};
for (const w of weapons) for (const L of Object.values(w.att || {})) for (const k of L) ATT[k] ??= { name: T('mods.' + k), desc: T('mods.d.' + k) };
/**
 * 每個配件實際改了什麼：直接跑遊戲的 overrides()（attachments.js），跟原廠的數字比。用第一把裝得上的槍來算
 *   r = 變成幾倍、a = 多幾秒、set = 直接換成多少、cap = 每把槍的彈匣變成幾發、guns = 哪些槍裝得上
 */
const OVER = (() => { const s = read('src/weapons/attachments.js'), a = s.indexOf('function overrides('), b = s.indexOf('\n}\n', a); if (a < 0 || b < 0) throw new Error('attachments.js 裡找不到 overrides'); return new Function(`const bulletOver = () => {}; ${s.slice(a, b + 2)}; return overrides;`)(); })();
for (const [k, A] of Object.entries(ATT)) {
  const on = weapons.flatMap((w) => Object.entries(w.att || {}).filter(([, L]) => L.includes(k)).map(([slot]) => [w.id, slot]));
  A.slot = on[0][1]; A.guns = on.map((x) => x[0]);
  const B = GUNS[A.guns[0]], o = OVER(A.guns[0], { [A.slot]: k }, B), r = {}, set = {};
  for (const p of ['loud', 'recoilKickUp', 'recoilKickSide', 'spreadAds', 'spreadPerShot', 'pelletSpread', 'muzzleVelocity', 'penetrationCm']) {
    if (o[p] === undefined) continue;
    const f = +(o[p] / (B[p] ?? 1)).toFixed(3);
    // 彈種的初速 / 穿透差太多（橡膠球、豆袋）：寫實際的數字比較好懂；單發的散佈跟鹿彈比沒有意義
    if (p === 'pelletSpread' && o.pellets === 1) continue;
    if ((p === 'muzzleVelocity' || p === 'penetrationCm') && f < 0.9) set[p] = o[p]; else if (f !== 1) r[p] = f;
  }
  if (o.pellets) set.pellets = o.pellets;
  if (o.maxRange) set.maxRange = o.maxRange;
  A.eff = { r, set, a: Object.fromEntries(['adsTime', 'reloadTime'].filter((p) => o[p] !== undefined && B[p] !== undefined).map((p) => [p, +(o[p] - B[p]).toFixed(2)])) };
  if (o.magSize) A.eff.cap = Object.fromEntries(on.map(([g, slot]) => [g, OVER(g, { [slot]: k }, GUNS[g]).magSize]));
}

const old = fs.existsSync(path.join(HERE, 'data/shape.json')) ? JSON.parse(fs.readFileSync(path.join(HERE, 'data/shape.json'), 'utf8')) : { items: {}, veh: {} };
const out = {
  _: '自動產生（tools/pull.mjs），不要手改；要寫說明請改 content/ 底下的檔案',
  version: VERSION,
  maps: MAPS.map((id) => ({ id, name: T('map.' + id), desc: T(`map.${id}.d`) })),
  scen: SCEN.map((id) => ({ id, name: T('map.' + id), desc: T(`map.${id}.d`) })),
  cats: Object.fromEntries(Object.entries(WHEEL).map(([c, G]) => [c, { name: T('wheel.cat.' + c), grps: Object.keys(G).map((g) => ({ id: g, name: g === 'all' ? null : T('wheel.g.' + g) })) }])),
  weapons, att: ATT, slots: Object.fromEntries(['muzzle', 'optic', 'under', 'side', 'mag', 'ammo'].map((k) => [k, T('mods.slot.' + k)])),
  vehicles: VEH.map((id) => ({ id, name: T('it.veh:' + id), desc: T(`it.veh:${id}.d`), drive: DRIVE[id] ? T(DRIVE[id]) : null, kits: (KIT[id] || []).map((k) => ({ name: T('cm.k.' + k) || T('cm.k.' + k.replace('heliPolice', 'police')) || null, desc: T('cm.dk.' + k) })), ...old.veh[id] })),
  gear: ['pushbar', 'bullbar', 'plow', 'spike', 'ramp'].map((k) => ({ name: T('cm.g.' + k), desc: T('cm.d.' + k) })),
  wheels: ['stock', 'runflat', 'spike', 'heavy'].map((k) => ({ name: T('cm.w.' + k), desc: T('cm.dw.' + k) })),
  items: ITEMS.map((id) => ({ id, name: T('it.' + id), desc: T(`it.${id}.d`), ...old.items[id] })),
  mat: Object.fromEntries(['wood', 'metal', 'plastic', 'glass', 'rubber', 'stone', 'cloth', 'ice'].map((k) => [k, T('item.mat.' + k)])),
  fx: Object.fromEntries(Object.keys(ZH).filter((k) => k.startsWith('item.fx.')).map((k) => [k.slice(8), T(k)])),
  weather: DIS.map((id) => ({ id, name: T(`dis.${id}.n`), short: T(`dis.${id}.s`), desc: T(`dis.${id}.d`) })),
  combos: COMBO.map((k) => T('dis.cb.' + k)).filter(Boolean),
  allow: Object.fromEntries(MAPS.map((m) => [m, (ALLOW[m] || []).filter((d) => DIS.includes(d))])),   // 每張地圖能開哪些極端天氣
  controls: Object.fromEntries(Object.entries(CONTROLS).map(([k, v]) => [k, T(v)])),
  circuit: (old.cir || []).map((k) => ({ id: k, name: T('it.cir.' + k), desc: T(`it.cir.${k}.d`) })),
  stores: Object.entries(STORE_BRANDS).map(([kind, L]) => ({ kind, list: L.map(([n, bg, fg, sub]) => ({ n, bg, fg, sub, ad: AD_COPY[n] || null })) })),
  ads: FUN.map(([bg, fg, n, head, line]) => ({ bg: css(bg), fg: css(fg), n, head, line })),
  tips: TIPS.map((k) => T('tip.' + k)).filter(Boolean),
  notes: Object.fromEntries(Object.entries(NOTES).map(([v, n]) => [v, { zh: clean(n.zh), en: clean(n.en) }])),
};
for (const k of out.weapons) if (!k.icon) k.icon = old.wheel?.[k.id.replace('-', '.')] || '';
fs.writeFileSync(path.join(HERE, 'data/game.json'), JSON.stringify(out, null, 1));

// 圖：地圖照片、logo 直接用遊戲的檔案
const cp = (a, b) => { if (fs.existsSync(path.join(GAME, a))) fs.copyFileSync(path.join(GAME, a), path.join(HERE, 'assets/img', b)); else console.log('沒有', a); };
for (const id of [...MAPS, ...SCEN]) cp(`assets/maps/${id}.webp`, `maps/${id}.webp`);
cp('assets/ui/logo.png', 'ui/logo.png');
cp('assets/ui/map2d_drtc.webp', 'places/drtc_map.webp');
cp('assets/ui/map2d_mattle.webp', 'places/mattle_map.webp');

const miss = [...out.maps, ...out.scen, ...out.weapons, ...out.vehicles, ...out.items, ...out.weather].filter((x) => !x.name).map((x) => x.id);
console.log(`遊戲 ${VERSION}：武器 / 道具 ${weapons.length}、載具 ${VEH.length}、物品 ${ITEMS.length}、更新日誌 ${Object.keys(NOTES).length} 版${miss.length ? `\n沒有名稱：${miss.join(', ')}` : ''}`);
