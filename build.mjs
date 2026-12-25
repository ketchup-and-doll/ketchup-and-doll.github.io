/**
 * 建站：data/ + content/ + assets/ → site/（純靜態網頁，不用任何套件）
 * ---------------------------------------------------------------
 * 用法：node build.mjs        建好之後 node serve.mjs 在本機看
 * 有壞連結、少圖片、中英文對不上 = 印出來並且失敗（合併投稿之前 GitHub 會自動跑一次）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { md, split, esc } from './tools/md.mjs';
import { gunCharts, compare, chartTitle, compareTitle } from './tools/charts.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'site');
const json = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const G = json('data/game.json'), SHAPE = json('data/shape.json'), HIST = json('data/history.json'), SITE = json('data/site.json');
const LANGS = ['zh', 'en'];
const bad = [];
const has = (f) => fs.existsSync(path.join(HERE, 'assets', f));

// ── 介面文字 ──────────────────────────────────────────────
const UI = {
  zh: {
    html: 'zh-Hant', wiki: 'Ketchup and Doll Wiki', play: '玩遊戲', maps: '地圖', scen: '情境', weapons: '武器', tools: '道具', vehicles: '載具', items: '物品', weather: '極端天氣', guide: '玩法', lore: '世界觀', controls: '操作', history: '版本歷史',
    contribute: '投稿與修正', home: '主選單', menu: '選單', close: '關閉', search: '搜尋', wheel: '武器輪盤', hold: '按住 Q', other: 'English', open: '開啟頁面', edit: '編輯這一頁', next: '下一個', prev: '上一個', none: '找不到。換個字試試。', hint: '輸入名稱，Enter 開啟',
    mag: '彈匣', rpm: '射速', rpmU: '發 / 分', mode: '擊發', auto: '全自動', semi: '半自動', reload: '換彈', sec: '秒', perShell: '秒 / 發', v: '初速', vU: '公尺 / 秒', pen: '穿透', penU: '公分', pellets: '彈丸', rounds: '發', kick: '每發槍口上揚', ads: '舉槍瞄準',
    weight: '重量', material: '材質', hit: '重擊', cut: '開槍 / 刀割', fire: '遇火', people: '對人', cars: '對車', none1: '沒反應', stats: '數值', kinds: '種類', att: '可用配件', kits: '套件', gear: '車頭設備', wheels: '輪框', drive: '駕駛操作', same: '更多', combos: '互相影響', combosT: '兩種極端天氣同時發生時，會互相影響：',
    main: '一般操作', notes: '更新日誌', shots: '當時的畫面', clips: '短片', noNotes: '這一版沒有留下更新日誌，只有當時的圖。', cover: '封面', latest: '目前版本', gore: '遊戲內容包含大量血腥與暴力。', from: '數值取自遊戲 {v}，依改裝、距離和命中部位會有差異。', kg: '公斤', t: '公噸', skip: '跳到內容', pick: '選一個', part: '元件', does: '作用', key: '按鍵', act: '動作', wclick: '再點一次開啟', back: '返回',
  },
  en: {
    html: 'en', wiki: 'Ketchup and Doll Wiki', play: 'Play the game', maps: 'Maps', scen: 'Scenarios', weapons: 'Weapons', tools: 'Items & tools', vehicles: 'Vehicles', items: 'Objects', weather: 'Extreme weather', guide: 'Guides', lore: 'Lore', controls: 'Controls', history: 'Version history',
    contribute: 'Contribute', home: 'Main menu', menu: 'Menu', close: 'Close', search: 'Search', wheel: 'Weapon wheel', hold: 'Hold Q', other: '中文', open: 'Open page', edit: 'Edit this page', next: 'Next', prev: 'Previous', none: 'Nothing found. Try another word.', hint: 'Type a name, Enter to open',
    mag: 'Magazine', rpm: 'Fire rate', rpmU: 'rpm', mode: 'Action', auto: 'Automatic', semi: 'Semi-auto', reload: 'Reload', sec: 's', perShell: 's / shell', v: 'Velocity', vU: 'm/s', pen: 'Penetration', penU: 'cm', pellets: 'Pellets', rounds: 'rounds', kick: 'Muzzle rise per shot', ads: 'Aim time',
    weight: 'Weight', material: 'Material', hit: 'Hit hard', cut: 'Shot or cut', fire: 'In fire', people: 'On people', cars: 'On cars', none1: 'Nothing', stats: 'Stats', kinds: 'Types', att: 'Attachments', kits: 'Kits', gear: 'Front gear', wheels: 'Wheels', drive: 'Driving', same: 'More', combos: 'Combinations', combosT: 'Two kinds of extreme weather at once affect each other:',
    main: 'Basics', notes: 'Changelog', shots: 'From the time', clips: 'Clips', noNotes: 'No changelog survives from this version, only pictures.', cover: 'Cover', latest: 'Current version', gore: 'The game contains a lot of blood and violence.', from: 'Numbers are from game version {v}. Attachments, distance and where you hit all change the result.', kg: 'kg', t: 't', skip: 'Skip to content', pick: 'Choose', part: 'Part', does: 'What it does', key: 'Key', act: 'Action', wclick: 'Tap again to open', back: 'Back',
  },
};
const SECS = ['maps', 'scen', 'weapons', 'tools', 'vehicles', 'items', 'weather', 'guide', 'lore', 'controls', 'history'];   // 前十個有數字鍵（app.js 同一張）
/** 玩法頁的順序跟縮圖 */
const GUIDES = { start: 'maps/lab', body: 'places/xray', firstaid: 'weapons/aed', survival: 'places/police', multiplayer: 'history/0.2.1-room', phone: 'places/phone', circuit: 'clips/032-circuit', mods: 'maps/dklab', account: 'places/people', ballistics: 'maps/range' };
/** 世界觀頁（同玩法頁：content/<語言>/lore/<id>.md）*/
const LORE = { uma: 'lore/camp', news: 'lore/tower', offshore: 'lore/ship', hospital: 'lore/well', stores: 'maps/heist', eggs: 'maps/ktown' };
const DOCS = { guide: GUIDES, lore: LORE };

// ── 內容 ──────────────────────────────────────────────────
const content = {};
for (const l of LANGS) {
  content[l] = { guide: {}, lore: {} };
  for (const s of ['maps', 'scen', 'weapons', 'tools', 'vehicles', 'items', 'weather']) content[l][s] = split(fs.readFileSync(path.join(HERE, `content/${l}/${s}.md`), 'utf8'));
  for (const k of Object.keys(DOCS)) for (const g of Object.keys(DOCS[k])) {
    const s = fs.readFileSync(path.join(HERE, `content/${l}/${k}/${g}.md`), 'utf8'), m = s.match(/^# (.+)\n([\s\S]*)/);
    if (!m) throw new Error(`content/${l}/${k}/${g}.md 第一行要是「# 標題」`);
    const body = m[2].trim();
    content[l][k][g] = { title: m[1].trim(), body, lead: body.split('\n')[0] };
  }
  content[l].contribute = fs.readFileSync(path.join(HERE, `content/${l}/contribute.md`), 'utf8');
}

/** 原廠的那一格不用列（遊戲裡是「不裝」）*/
const STOCK = ['none', 'iron', 'std'];
const isTool = (w) => w.cat === 'tool' || w.cat === 'aid';
/** 每一區的條目：{ id, name:[中,英], desc, img, icon（剪影 path）, svg, src（原始資料）, grp } */
const list = {
  maps: G.maps.map((x) => ({ ...x, img: `maps/${x.id}` })),
  scen: G.scen.map((x) => ({ ...x, img: `maps/${x.id}` })),
  weapons: G.weapons.filter((w) => !isTool(w)).map((w) => ({ ...w, desc: null, img: `weapons/${w.id}`, grp: w.cat, sub: w.grp })),
  tools: G.weapons.filter(isTool).map((w) => ({ ...w, desc: null, img: `weapons/${w.id}`, grp: w.cat, sub: w.grp })),
  vehicles: G.vehicles.map((x) => ({ ...x, img: `vehicles/${x.id}` })),
  items: G.items.map((x) => ({ ...x, img: `items/${x.id}` })),
  weather: G.weather.map((x) => ({ ...x, img: `weather/${x.id}` })),
};
const li = (l) => (l === 'zh' ? 0 : 1);
const nm = (x, l) => (x ? x[li(l)] : '');
/** 說明的第一段純文字（清單 / 搜尋用）*/
const plain = (s) => s.split('\n').find((r) => r.trim() && !/^(#|!|::|\||>|\{)/.test(r))?.replace(/^(- |\d+\. )/, '').replace(/\[\[[\w/.-]+\|([^\]]+)\]\]/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '') || '';
const nameOf = (sec, id, l) => (DOCS[sec] ? content[l][sec][id]?.title : nm(list[sec]?.find((x) => x.id === id)?.name, l));
const unref = (s, l) => s.replace(/\[\[([\w-]+)(?:\/([\w.-]+))?\]\]/g, (_, a, b) => (b ? nameOf(a, b, l) : UI[l][a]) || '');

for (const s of Object.keys(list)) for (const x of list[s]) for (const l of LANGS) if (content[l][s].by[x.id] === undefined && s !== 'items') bad.push(`content/${l}/${s}.md 沒有「## ${x.id}」`);
for (const s of Object.keys(list)) for (const l of LANGS) for (const id of Object.keys(content[l][s].by)) if (!list[s].some((x) => x.id === id)) bad.push(`content/${l}/${s}.md 的「## ${id}」不是遊戲裡的東西`);

// ── 小零件 ────────────────────────────────────────────────
const sil = (x, cls = 'sil') => (x.svg ? x.svg.replace('class="u-ic"', `class="${cls}" aria-hidden="true"`) : `<svg class="${cls}" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" fill-rule="${x.nz ? 'nonzero' : 'evenodd'}" d="${x.icon || ''}"/></svg>`);
const asset = (img) => (img.startsWith('clips/') ? `assets/${img}.webp` : `assets/img/${img}.webp`);
/** 照片；沒有照片的（魔杖的六種模式、拳腳…）畫輪盤的剪影 */
const pic = (x, R, lazy = true) => (has(asset(x.img).slice(7)) ? `<img src="${R}${asset(x.img)}" alt="" width="800" height="500"${lazy ? ' loading="lazy"' : ''} decoding="async">` : `<span class="noimg">${sil(x)}</span>`);
const kg = (n, l) => (n >= 1000 ? `${+(n / 1000).toFixed(1)} ${UI[l].t}` : `${n} ${UI[l].kg}`);
const rows = (R) => `<dl class="spec">${R.map(([k, v, f]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd>${f == null ? '' : `<i style="--f:${Math.max(0.02, Math.min(1, f)).toFixed(3)}"></i>`}</div>`).join('')}</dl>`;
const MAX = { rpm: 950, v: 0, pen: 0, kick: 0 };
for (const w of G.weapons) if (w.stat) for (const k of ['v', 'pen', 'kick']) MAX[k] = Math.max(MAX[k], w.stat[k]);

function specs(sec, x, l) {
  const u = UI[l], R = [];
  if (x.stat) {
    const s = x.stat;
    R.push([u.mag, `${s.mag} ${u.rounds}`], [u.mode, s.auto ? u.auto : u.semi]);
    if (x.id !== 'musket' && x.id !== 'sawnoff') R.push([u.rpm, `${s.rpm} ${u.rpmU}`, s.rpm / MAX.rpm]);
    if (s.pellets) R.push([u.pellets, `${s.pellets}`]);
    R.push([u.v, `${s.v} ${u.vU}`, s.v / MAX.v], [u.pen, `${s.pen} ${u.penU}`, s.pen / MAX.pen], [u.kick, `${s.kick}`, s.kick / MAX.kick]);
    if (!s.shell || s.reload < 1) R.push([u.reload, `${s.reload} ${s.shell ? u.perShell : u.sec}`]);
    R.push([u.ads, `${+s.ads.toFixed(2)} ${u.sec}`]);
  }
  if (x.kg) R.push([u.weight, kg(x.kg, l)]);
  if (sec === 'items') {
    const fx = (k) => (!k || k === 'none' ? u.none1 : nm(G.fx[k], l) || k), many = (a) => a.map(fx).join(l === 'zh' ? '、' : ', ');
    R.push([u.material, nm(G.mat[x.mat], l)], [u.hit, fx(x.blunt)], [u.cut, fx(x.sharp)], [u.fire, fx(x.fire)]);
    if (x.cre?.length) R.push([u.people, many(x.cre)]);
    if (x.vehfx?.length) R.push([u.cars, many(x.vehfx)]);
  }
  return R;
}

/** 「W/S 前進   左鍵 機砲」那種一整行的按鍵說明 → 按鍵、動作 */
const KEY = /^((?:按住 |準星對著人 \+ |瞄準\+|AIM\+|HOLD |AIM AT SOMEONE \+ )?(?:SHIFT\+M|WASD|SHIFT|SPACE|空白鍵|滑鼠|左鍵|右鍵|滾輪|Mouse|Wheel|LMB|RMB|ESC|[A-Z](?:\/[A-Z])*(?![A-Za-z])|\d-\d|\+\/-|[;"])(?: \/ (?:Shift|SHIFT))?)[：:]? *(.+)$/i;
function keys(line, l) {
  const R = [], N = [];
  for (const s of line.split(/ {3,}/)) { const m = s.trim().match(KEY); if (m) R.push([m[1], m[2]]); else if (s.trim()) N.push(s.trim()); }
  const key = (k) => esc(k).replace(/^(按住|HOLD) /i, (_, h) => `${h[0] + h.slice(1).toLowerCase()} `).replace(/^AIM AT SOMEONE/, 'Aim at someone').split(/( \+ | )/).map((p) => (/^(按住|Hold|準星對著人|Aim|at|someone|\/|\+| \+ | |)$/.test(p) ? p : `<kbd>${p}</kbd>`)).join('');
  const cap = (s) => (l === 'en' ? s[0].toUpperCase() + s.slice(1) : s);
  return `<div class="keys">${R.map(([k, v]) => `<div><span>${key(k)}</span><span>${esc(cap(v))}</span></div>`).join('')}</div>${N.length ? `<ul>${N.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}`;
}

const cards = (L, l) => `<div class="rows">${L.map((x) => `<div class="r"><span><b>${esc(nm(x.name, l) || '')}</b>${x.desc ? `<small>${esc(nm(x.desc, l))}</small>` : ''}</span></div>`).join('')}</div>`;

/** {{名稱}}：從遊戲抓來的資料畫成的區塊 */
const sign = (x) => `<div class="sign" style="background:${x.bg};color:${x.fg}"><b>${esc(x.n)}</b><span>${esc(x.sub)}</span></div>`;
const KIND = { mart: ['超商', 'Convenience stores'], jewelry: ['珠寶店', 'Jewelers'], gun: ['槍店', 'Gun shops'], antique: ['古董店', 'Antique shops'], bank: ['銀行', 'Banks'], tech: ['電腦店', 'Electronics stores'] };
const VB = [['tomata', 'sedan', 'ambulance', 'firetruck'], ['elong', 'ev'], ['omato', 'moto'], ['urabus', 'bus'], ['sdall', 'g550'], ['fall', 'heli'], ['thinking', 'boat', 'jetski'], ['weeder', 'mower']];
const BLOCK = {
  ballistics: (l, R) => compare(G.weapons, l, (w) => nm(w.name, l), (w) => `${R}${l}/weapons/${w.id}/`),
  stores: (l) => G.stores.map((s) => `<h3>${esc(nm(KIND[s.kind], l))}</h3><div class="signs">${s.list.map((x) => `<figure>${sign(x)}${x.ad ? `<figcaption><b>${esc(x.ad[0])}</b><small>${esc(x.ad[1])}</small></figcaption>` : ''}</figure>`).join('')}</div>`).join(''),
  ads: () => `<div class="signs">${G.ads.map((x) => `<figure>${sign({ ...x, sub: x.head })}<figcaption><small>${esc(x.line)}</small></figcaption></figure>`).join('')}</div>`,
  vehbrands: (l, R) => `<div class="brands">${VB.map(([b, ...V]) => `<figure><div${b === 'sdall' ? ' class="lt"' : ''}><img src="${R}assets/img/brands/${b}.webp" alt="${esc(b)}" loading="lazy"></div><figcaption>${V.map((v) => `<a href="${R}${l}/vehicles/${v}/">${esc(nameOf('vehicles', v, l))}</a>`).join(l === 'zh' ? '、' : ', ')}</figcaption></figure>`).join('')}</div>`,
  tips: (l) => `<ul class="tips">${G.tips.map((x) => `<li>${esc(nm(x, l))}</li>`).join('')}</ul>`,
};

/** Markdown 裡的連結 / 圖片 / 短片怎麼變成網頁 */
const ctxOf = (l, R, where) => ({
  bad: (m) => bad.push(`${where}：${m}`),
  link: (to) => {
    const [s, id] = to.split('/');
    if (!SECS.includes(s) && s !== 'contribute') return null;
    if (!id) return { href: `${R}${l}/${s}/`, name: UI[l][s] };
    const n = nameOf(s, id, l);
    return n ? { href: `${R}${l}/${s}/${id}/`, name: n } : null;
  },
  img: (src, alt) => {
    if (!/^[\w./-]+\.webp$/.test(src) || src.includes('..') || !has(`img/${src}`)) { bad.push(`${where}：沒有圖片 ${src}`); return ''; }
    return figure(`${R}assets/img/${src}`, alt);
  },
  clip: (n) => {
    if (!has(`clips/${n}.mp4`)) { bad.push(`${where}：沒有短片 ${n}`); return ''; }
    const c = Object.values(HIST).flatMap((h) => h.clips || []).find((x) => x[0] === n);
    return video(n, R, c ? c[1 + li(l)] : '');
  },
  block: (n) => {
    if (BLOCK[n]) return BLOCK[n](l, R);
    if (n !== 'circuit') { bad.push(`${where}：沒有 {{${n}}}`); return ''; }
    return `<div class="rows parts">${G.circuit.map((c) => `<div class="r"><img src="${R}assets/img/circuit/${c.id}.webp" alt="" width="160" height="100" loading="lazy"><span><b>${esc(nm(c.name, l))}</b><small>${esc(nm(c.desc, l))}</small></span></div>`).join('')}</div>`;
  },
});
const figure = (src, alt) => `<figure><a class="zoom" href="${esc(src)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"></a>${alt ? `<figcaption>${esc(alt)}</figcaption>` : ''}</figure>`;
const video = (n, R, cap) => `<figure class="clip"><video src="${R}assets/clips/${n}.mp4" poster="${R}assets/clips/${n}.webp" width="1280" height="720" preload="none" muted loop playsinline controls${cap ? ` aria-label="${esc(cap)}"` : ''}></video>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;

// ── 版面 ──────────────────────────────────────────────────
const VER = Date.now().toString(36);
/** at = 這一頁在語言底下的路徑（'' = 首頁、'maps/ktown/'…）*/
function page({ l, at, sec = '', title, desc = '', body, home = false, up = '' }) {
  const B = body('../'.repeat(at.split('/').filter(Boolean).length + 1)), og = (!home && B.match(/<img src="[./]*assets\/img\/((?:maps|weapons|vehicles|items|places|history|weather|lore)\/[\w./-]+)"/)?.[1]) || 'history/' + G.version + '.webp';   // 分享時的預覽圖 = 這一頁第一張照片
  const u = UI[l], R = '../'.repeat(at.split('/').filter(Boolean).length + 1), o = l === 'zh' ? 'en' : 'zh';
  const full = home ? u.wiki : `${title} | ${u.wiki}`;
  const nav = home ? '' : `<header class="u-nav" id="nav">
<h1><a href="${R}${l}/">${u.wiki}</a></h1>
<div class="bar"><button type="button" data-search>${u.search}</button><button type="button" data-menu aria-expanded="false" aria-controls="tabs">${u.menu}</button></div>
<nav id="tabs" aria-label="${u.menu}">
<a class="u-nb go" href="${esc(SITE.play)}" rel="noopener"><span>${u.play}</span><small>itch.io</small></a>
${SECS.map((s, i) => `<a class="u-nb${s === sec ? ' on' : ''}" href="${R}${l}/${s}/"${s === sec ? ' aria-current="page"' : ''}><span>${u[s]}</span><small class="k">${i < 10 ? (i + 1) % 10 : ''}</small></a>`).join('\n')}
<button type="button" class="u-nb sep" data-search><span>${u.search}</span><small class="k">/</small></button>
<button type="button" class="u-nb" data-wheel><span>${u.wheel}</span><small class="k">${u.hold}</small></button>
<span class="u-fill"></span>
<a class="u-nb${sec === 'contribute' ? ' on' : ''}" href="${R}${l}/contribute/"><span>${u.contribute}</span></a>
<a class="u-nb" href="${R}${o}/${at}" lang="${UI[o].html}" data-lang="${o}"><span>${u.other}</span></a>
<a class="u-nb" href="${R}${l}/"><span>${u.home}</span></a>
</nav></header>`;
  return `<!DOCTYPE html>
<html lang="${u.html}" data-root="${R}" data-l="${l}"${up !== null ? ` data-up="${up}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc.slice(0, 150))}">
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" href="${R}assets/img/ui/icon.png">
<link rel="canonical" href="${SITE.url}${l}/${at}">
${LANGS.map((x) => `<link rel="alternate" hreflang="${UI[x].html}" href="${SITE.url}${x}/${at}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE.url}en/${at}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(u.wiki)}">
<meta property="og:title" content="${esc(home ? full : title)}">
<meta property="og:description" content="${esc(desc.slice(0, 150))}">
<meta property="og:url" content="${SITE.url}${l}/${at}">
<meta property="og:image" content="${SITE.url}assets/img/${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${R}assets/style.css?${VER}">
<script src="${R}assets/app.js?${VER}" defer></script>
</head>
<body class="${home ? 'home' : 'in'}">
${home ? '' : `<a class="skip" href="#main">${u.skip}</a>`}${nav}${B}
</body>
</html>
`;
}
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const urls = [];   // sitemap 用
const put = (o) => { urls.push(o.at); write(`${o.l}/${o.at}index.html`, page(o)); };
const editUrl = (f) => (SITE.repo ? `https://github.com/${SITE.repo}/edit/main/${f}` : '');
const foot = (l) => `<footer><p>${esc(UI[l].from.replace('{v}', G.version))}</p><p>${esc(UI[l].gore)}</p></footer>`;

/** 照片格子 + 右邊細節欄（遊戲的 ESC 選單）；L = [{ id, href, title, small, html 圖, desc, spec }] */
function board(l, R, groups, introHtml, after = '', wide = false) {
  const u = UI[l], all = groups.flatMap((g) => g.list), f = all[0];
  const side = (t) => `${t.pic}<h2>${esc(t.title)}</h2><p>${esc(t.desc || '')}</p>${t.spec?.length ? rows(t.spec) : ''}<a class="u-btn go" href="${t.href}">${u.open}</a>`;
  return `<main id="main" class="u-maps${wide ? ' wide' : ''}"><div class="u-mg">
<div class="intro">${introHtml}</div>
${groups.map((g) => `<section>${g.name ? `<h2 class="u-h">${esc(g.name)}</h2>` : ''}<div class="grid">${g.list.map((t) => `<a class="u-mt${t === f ? ' on' : ''}" href="${t.href}" data-t="${esc(t.id)}">${t.pic}<span><b>${esc(t.title)}</b>${t.small ? `<small>${esc(t.small)}</small>` : ''}</span></a>`).join('')}</div></section>`).join('\n')}
${after}${foot(l)}</div>
<aside class="u-md" id="side" aria-live="polite">${side(f)}</aside>
${all.map((t) => `<template data-t="${esc(t.id)}">${side(t)}</template>`).join('')}
</main>`;
}

/** 條目頁：照片 + 標題 + 內文，右邊一欄數值和同類 */
function entry(l, R, { sec, img, title, lead, html, spec, same, edit, prev, next }) {
  const u = UI[l], nb = (x, k) => (x ? `<a href="../${x.id}/" rel="${k === 'next' ? 'next' : 'prev'}"><small>${u[k]}</small>${esc(x.title)}</a>` : '<span></span>');
  return `<main id="main" class="entry${sec === 'history' ? ' wide' : ''}"><div class="head">
<p class="crumb"><a href="../">${u[sec]}</a></p>
<h1>${esc(title)}</h1>
${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
${img ? `<div class="hero">${img}</div>` : ''}</div>
<aside class="side"><div>
${spec?.length ? `<h2 class="u-h">${u.stats}</h2>${rows(spec)}` : ''}
${same?.length ? `<h2 class="u-h">${u.same}</h2><div class="same">${same.map((x) => `<a class="u-r" href="${x.href}"><span class="th">${x.pic}</span><span>${esc(x.title)}</span></a>`).join('')}</div>` : ''}
${edit ? `<a class="u-btn" href="${edit}" rel="noopener">${u.edit}</a>` : ''}
</div></aside>
<article class="md">${html}
<div class="pn">${nb(prev, 'prev')}${nb(next, 'next')}</div>
${foot(l)}</article></main>`;
}

// ── 各頁 ──────────────────────────────────────────────────
// 只覆寫、不清空資料夾：拿掉的頁面會留在本機的 site/（最後會列出來）；GitHub 上每次都是從空的開始建
const T0 = Date.now();
fs.mkdirSync(OUT, { recursive: true });
const DISC = has('img/ui/discord.png');

for (const l of LANGS) {
  const u = UI[l], C = content[l], index = [];
  const add = (sec, id, name, alt, text) => index.push({ s: sec, u: id ? `${sec}/${id}/` : `${sec}/`, n: name, a: alt, t: text });
  const tile = (sec, x, R, rel) => ({
    id: x.id, href: `${rel}${x.id}/`, title: nm(x.name, l), pic: pic(x, R), desc: x.desc ? nm(x.desc, l) : unref(plain(C[sec].by[x.id] || ''), l), spec: specs(sec, x, l).slice(0, 7),
    small: x.stat ? `${x.stat.mag} ${u.rounds}` : x.kg ? kg(x.kg, l) : '',
  });

  // 首頁 = 遊戲的主選單
  put({
    l, at: '', home: true, up: null, title: u.wiki, desc: l === 'zh' ? 'Ketchup and Doll 的非劇透百科：地圖、情境、武器、載具、玩法與版本歷史。' : 'Maps, scenarios, weapons, vehicles, guides and version history for Ketchup and Doll.',
    body: (R) => `<main class="mm">
<h1><img src="${R}assets/img/ui/logo.webp" alt="Ketchup and Doll" width="1400" height="640"><span>Wiki</span></h1>
<nav class="guns" aria-label="${u.menu}">
${['maps', 'weapons', 'guide'].map((s) => `<a href="${s}/"><img src="${R}assets/img/ui/gun.webp" alt="" width="1203" height="175"><b>${u[s]}</b><i></i></a>`).join('\n')}
</nav>
<div class="tr"><button type="button" data-search>${u.search}</button><button type="button" data-wheel>${u.wheel}</button><a href="${R}${l === 'zh' ? 'en' : 'zh'}/" lang="${UI[l === 'zh' ? 'en' : 'zh'].html}" data-lang="${l === 'zh' ? 'en' : 'zh'}">${u.other}</a></div>
<a class="ver" href="history/${G.version}/">v${G.version}</a>
<nav class="br">${['scen', 'vehicles', 'tools', 'weather', 'lore', 'history'].map((s) => `<a href="${s}/">${u[s]}</a>`).join('')}<a class="go" href="${esc(SITE.play)}" rel="noopener">${u.play}</a>${DISC ? `<a class="dc" href="${esc(SITE.discord)}" rel="noopener"><img src="${R}assets/img/ui/discord.png" alt="Discord" width="64" height="64"></a>` : ''}</nav>
</main>`,
  });

  // 照片格子的那幾區
  for (const sec of Object.keys(list)) {
    const L = list[sec], cats = [...new Set(L.map((x) => x.grp || ''))];
    const ctx = (R, w) => ctxOf(l, R, `content/${l}/${w}`);
    put({
      l, at: `${sec}/`, sec, up: '../', title: u[sec], desc: unref(plain(C[sec].intro), l),
      body: (R) => board(l, R, cats.map((c) => ({ name: c ? nm(G.cats[c].name, l) : '', list: L.filter((x) => (x.grp || '') === c).map((x) => tile(sec, x, R, '')) })), md(C[sec].intro, ctx(R, `${sec}.md`)),
        sec === 'weather' ? `<section class="md"><h2>${u.combos}</h2><p>${u.combosT}</p><ul>${G.combos.map((c) => `<li>${esc(nm(c, l))}</li>`).join('')}</ul></section>` : ''),
    });
    add(sec, '', u[sec], UI[l === 'zh' ? 'en' : 'zh'][sec], '');
    L.forEach((x, i) => {
      const at = `${sec}/${x.id}/`, src = C[sec].by[x.id] || '', title = nm(x.name, l), lead = x.desc ? nm(x.desc, l) : '';
      add(sec, x.id, title, x.name[1 - li(l)], `${lead} ${(x.vars || []).map((v) => nm(v.name, l)).join(' ')}`.trim());
      put({
        l, at, sec, up: '../', title, desc: lead || unref(plain(src), l),
        body: (R) => {
          let h = md(src.replace(/^### /gm, '## '), ctx(R, `${sec}.md#${x.id}`));
          if (x.stat && x.bal) h += `<h2>${chartTitle(l)}</h2>${gunCharts(x, G.weapons, l, (w) => nm(w.name, l))}<p><a href="${R}${l}/guide/ballistics/">${compareTitle(l)}</a></p>`;
          if (x.vars?.length) h += `<h2>${u.kinds}</h2>${cards(x.vars, l)}`;
          const AT = Object.entries(x.att || {}).filter(([, A]) => A.some((a) => !STOCK.includes(a)));
          for (const [k, A] of AT) { if (k === AT[0][0]) h += `<h2>${u.att}</h2>`; h += `<h3>${esc(nm(G.slots[k], l))}</h3>${cards(A.filter((a) => !STOCK.includes(a)).map((a) => G.att[a]).filter((a) => a.name), l)}`; }
          if (x.kits?.length && x.kits.some((k) => k.name)) h += `<h2>${u.kits}</h2>${cards(x.kits, l)}`;
          if (x.id === 'sedan') h += `<h2>${u.gear}</h2>${cards(G.gear, l)}<h2>${u.wheels}</h2>${cards(G.wheels, l)}`;
          if (x.drive) h += `<h2>${u.drive}</h2>${keys(nm(x.drive, l), l)}`;
          const near = L.filter((y) => y !== x && (!x.sub || (y.sub === x.sub && y.grp === x.grp)));
          return entry(l, R, { sec, img: pic(x, R, false), title, lead, html: h, spec: specs(sec, x, l), edit: editUrl(`content/${l}/${sec}.md`),
            same: (near.length ? near : L.filter((y) => y !== x && y.grp === x.grp)).slice(0, 6).map((y) => ({ href: `../${y.id}/`, title: nm(y.name, l), pic: pic(y, R) })),
            prev: L[i - 1] && { id: L[i - 1].id, title: nm(L[i - 1].name, l) }, next: L[i + 1] && { id: L[i + 1].id, title: nm(L[i + 1].name, l) } });
        },
      });
    });
  }

  // 玩法、世界觀
  for (const K of Object.keys(DOCS)) {
  const IM = DOCS[K], GL = Object.keys(IM);
  put({
    l, at: `${K}/`, sec: K, up: '../', title: u[K], desc: unref(plain(C[K][GL[0]].body), l),
    body: (R) => board(l, R, [{ list: GL.map((g) => ({ id: g, href: `${g}/`, title: C[K][g].title, pic: pic({ img: IM[g] }, R), desc: unref(plain(C[K][g].body), l) })) }], ''),
  });
  add(K, '', u[K], UI[l === 'zh' ? 'en' : 'zh'][K], '');
  GL.forEach((g, i) => {
    const D = C[K][g];
    add(K, g, D.title, content[l === 'zh' ? 'en' : 'zh'][K][g].title, unref(D.body, l).replace(/[#*`|>!]|\{\{\w+\}\}|::clip \S+|\([\w./-]+webp\)/g, ' ').replace(/\s+/g, ' ').slice(0, 1500));
    put({
      l, at: `${K}/${g}/`, sec: K, up: '../', title: D.title, desc: unref(plain(D.body), l),
      body: (R) => entry(l, R, { sec: K, img: D.body.includes(IM[g].replace('clips/', '::clip ')) ? '' : pic({ img: IM[g] }, R, false), title: D.title, html: md(D.body, ctxOf(l, R, `content/${l}/${K}/${g}.md`)), edit: editUrl(`content/${l}/${K}/${g}.md`),
        same: GL.filter((y) => y !== g).slice(0, 6).map((y) => ({ href: `../${y}/`, title: C[K][y].title, pic: pic({ img: IM[y] }, R) })),
        prev: GL[i - 1] && { id: GL[i - 1], title: C[K][GL[i - 1]].title }, next: GL[i + 1] && { id: GL[i + 1], title: C[K][GL[i + 1]].title } }),
    });
  });
  }

  // 操作
  add('controls', '', u.controls, UI[l === 'zh' ? 'en' : 'zh'].controls, '');
  put({
    l, at: 'controls/', sec: 'controls', up: '../', title: u.controls, desc: u.controls,
    body: () => `<main id="main" class="u-bd"><h1>${u.controls}</h1>
<section><h2>${u.main}</h2>${keys(nm(G.controls.main, l), l)}</section>
${['heist', 'sewer', 'conquest', 'mattle'].map((k) => `<section><h2><a href="../scen/${k}/">${esc(nameOf('scen', k, l))}</a></h2>${keys(nm(G.controls[k], l), l)}</section>`).join('\n')}
${G.vehicles.filter((v) => v.drive).map((v) => `<section><h2><a href="../vehicles/${v.id}/">${esc(nm(v.name, l))}</a></h2>${keys(nm(v.drive, l), l)}</section>`).join('\n')}
${foot(l)}</main>`,
  });

  // 版本歷史
  const VL = Object.keys(HIST), first = (v) => { const n = G.notes[v]?.[l]; return n ? n.map((x) => x[0]).join(l === 'zh' ? '、' : ', ') : u.noNotes; };
  add('history', '', u.history, UI[l === 'zh' ? 'en' : 'zh'].history, '');
  put({
    l, at: 'history/', sec: 'history', up: '../', title: u.history, desc: `${VL[VL.length - 1]} - ${VL[0]}`,
    body: (R) => board(l, R, [{ list: VL.map((v) => ({ id: v, href: `${v}/`, title: v, small: v === G.version ? u.latest : '', pic: pic({ img: `history/${v}` }, R), desc: first(v) })) }], '', '', true),
  });
  VL.forEach((v, i) => {
    const H = HIST[v], n = G.notes[v]?.[l];
    add('history', v, v, '', n ? n.flatMap((x) => [x[0], ...x[1]]).join(' ').slice(0, 6000) : '');
    put({
      l, at: `history/${v}/`, sec: 'history', up: '../', title: v, desc: first(v),
      body: (R) => {
        let h = '';
        if (H.clips?.length) h += `<h2>${u.clips}</h2><div class="shots n2">${H.clips.map((c) => { if (!has(`clips/${c[0]}.mp4`)) bad.push(`history.json：沒有短片 ${c[0]}`); return video(c[0], R, c[1 + li(l)]); }).join('')}</div>`;
        if (H.shots?.length) h += `<h2>${u.shots}</h2><div class="shots n2">${H.shots.map((c) => { if (!has(`img/history/${c[0]}.webp`)) bad.push(`history.json：沒有圖片 ${c[0]}`); return figure(`${R}assets/img/history/${c[0]}.webp`, c[1 + li(l)]); }).join('')}</div>`;
        h += `<h2 id="notes">${u.notes}</h2>`;
        h += n ? `<div class="log">${n.map(([t, L]) => `<section><h3>${esc(t)}</h3><ul>${L.map((s) => `<li${/^ {2}/.test(s) ? ' class="sub"' : ''}>${esc(s.trim())}</li>`).join('')}</ul></section>`).join('')}</div>` : `<p>${u.noNotes}</p>`;
        return entry(l, R, { sec: 'history', img: pic({ img: `history/${v}` }, R, false), title: v, html: h, same: VL.filter((y) => y !== v).slice(Math.max(0, i - 3), Math.max(0, i - 3) + 6).map((y) => ({ href: `../${y}/`, title: y, pic: pic({ img: `history/${y}` }, R) })), prev: VL[i + 1] && { id: VL[i + 1], title: VL[i + 1] }, next: VL[i - 1] && { id: VL[i - 1], title: VL[i - 1] } });
      },
    });
  });

  // 投稿
  put({ l, at: 'contribute/', sec: 'contribute', up: '../', title: u.contribute, desc: plain(C.contribute.replace(/^# .+\n/, '')), body: (R) => `<main id="main" class="u-bd md"><h1>${u.contribute}</h1>${md(C.contribute.replace(/^# .+\n/, '').replace(/\{repo\}/g, SITE.repo || 'OWNER/REPO').replace(/\{discord\}/g, SITE.discord).replace(/<!--repo-->([\s\S]*?)<!--\/repo-->/g, SITE.repo ? '$1' : ''), ctxOf(l, R, `content/${l}/contribute.md`))}${foot(l)}</main>` });

  // 搜尋 + 輪盤用的資料
  const wh = [...['firearm', 'melee', 'thrown', 'tool', 'aid'].map((c) => ({ n: nm(G.cats[c].name, l), g: G.cats[c].grps.map((g) => ({ n: nm(g.name, l), i: G.weapons.filter((w) => w.cat === c && w.grp === g.id).map((w) => ({ n: nm(w.name, l), p: w.icon, z: w.nz ? 1 : 0, u: `${isTool(w) ? 'tools' : 'weapons'}/${w.id}/` })) })) })),
    { n: u.vehicles, g: [{ n: '', i: G.vehicles.map((v) => ({ n: nm(v.name, l), v: SHAPE.veh[v.id].svg.replace(/^<svg[^>]*>|<\/svg>$/g, ''), u: `vehicles/${v.id}/` })) }] }];
  write(`${l}/index.json`, JSON.stringify({ q: index, w: wh, t: { sec: Object.fromEntries(SECS.map((s) => [s, u[s]])), none: u.none, hint: u.hint, close: u.close, search: u.search, wheel: u.wheel, wclick: u.wclick } }));
}

// 根目錄：照瀏覽器語言轉過去（記得上次選的）
write('index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Ketchup and Doll Wiki</title><meta name="viewport" content="width=device-width,initial-scale=1"><script>var s=null;try{s=localStorage.getItem('kdw.l')}catch(e){}location.replace((s==='zh'||s==='en'?s:/^zh/i.test(navigator.language)?'zh':'en')+'/')</script><meta http-equiv="refresh" content="2;url=en/"><style>body{background:#0a0a0b;color:#f2f2f2;font:15px monospace;padding:24px}a{color:inherit}</style></head><body><a href="zh/">中文</a> / <a href="en/">English</a></body></html>`);
write('404.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>404</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#0a0a0b;color:#f2f2f2;font:15px/1.6 ui-monospace,Menlo,Consolas,monospace;padding:24px}a{color:inherit}</style></head><body><h1>404</h1><p>這一頁不存在。 / This page does not exist.</p><script>var p=location.pathname.match(/^(.*?)\\/(zh|en)\\//);document.write('<a href="'+(p?p[1]:'')+'/">Ketchup and Doll Wiki</a>')</script></body></html>`);
write('.nojekyll', '');
// 給搜尋引擎：網站地圖（每頁中英兩個版本互相對應）、robots；root/ 裡的檔案原封不動放到網站根目錄（Google 的擁有權驗證檔）
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[...new Set(urls)].flatMap((at) => LANGS.map((l) => `<url><loc>${SITE.url}${l}/${at}</loc>${LANGS.map((x) => `<xhtml:link rel="alternate" hreflang="${UI[x].html}" href="${SITE.url}${x}/${at}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}sitemap.xml\n`);
fs.cpSync(path.join(HERE, 'root'), OUT, { recursive: true, filter: (f) => !path.basename(f).startsWith('.') });
fs.cpSync(path.join(HERE, 'assets'), path.join(OUT, 'assets'), { recursive: true, filter: (f) => !path.basename(f).startsWith('.') });

// ── 檢查 ──────────────────────────────────────────────────
const files = fs.readdirSync(OUT, { recursive: true }).map(String), set = new Set(files.map((f) => path.join(OUT, f)));
let links = 0;
for (const f of files.filter((x) => x.endsWith('.html') && x !== '404.html' && !/^google/.test(x))) {
  const s = fs.readFileSync(path.join(OUT, f), 'utf8');
  for (const [, u] of s.matchAll(/(?:href|src|poster)="([^"#]+)"/g)) {
    if (/^https?:/.test(u)) continue;
    links++;
    const p = path.join(OUT, path.dirname(f), u.split('?')[0]);
    if (!set.has(p.replace(/\/$/, '')) || (u.endsWith('/') && !set.has(path.join(p, 'index.html')))) bad.push(`壞連結 ${f} → ${u}`);
  }
  if (/\p{Extended_Pictographic}/u.test(s.replace(/[©®™↔]/g, ''))) bad.push(`有 Emoji：${f}`);
  if (/支持者|supporter/i.test(s)) bad.push(`有支持者功能：${f}`);
  if (/>undefined<|>null<|undefined /.test(s)) bad.push(`有 undefined / null：${f}`);
}
const stale = files.filter((f) => f.endsWith('.html') && fs.statSync(path.join(OUT, f)).mtimeMs < T0 - 2000);
if (stale.length) console.log(`site/ 裡有 ${stale.length} 頁是以前建的、現在沒有了（要清掉就自己刪 site/ 再建一次）：${stale.slice(0, 5).join('、')}`);
console.log(`${files.filter((x) => x.endsWith('.html')).length} 頁、${links} 個站內連結`);
if (bad.length) { console.error(`\n${bad.length} 個問題：\n` + [...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); }
console.log('沒有問題');
