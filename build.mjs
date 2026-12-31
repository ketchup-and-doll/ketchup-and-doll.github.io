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
import { gunCharts, compare, chartTitle, compareTitle, bars } from './tools/charts.mjs';
import { attCharts, gunMore, guide as GD, itemMore, itemFacts, blastChart } from './tools/charts2.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'site');
const json = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const G = json('data/game.json'), SHAPE = json('data/shape.json'), HIST = json('data/history.json'), SITE = json('data/site.json'), PL = json('data/places.json'), PEN = json('data/pen.json');
const LANGS = ['zh', 'en'];
const bad = [];
const has = (f) => fs.existsSync(path.join(HERE, 'assets', f));

// ── 介面文字 ──────────────────────────────────────────────
const UI = {
  zh: {
    html: 'zh-Hant', wiki: 'Ketchup and Doll Wiki', play: '玩遊戲', maps: '地圖', scen: '情境', weapons: '武器', attachments: '配件', tools: '道具', vehicles: '載具', items: '物品', weather: '極端天氣', guide: '玩法', lore: '世界觀', events: '活動', supporter: '支持者', controls: '操作', history: '版本歷史', after: '打中之後', diff: '裝上去差多少', brk: '打它會怎樣', free: '人人可用', suponly: '支持者', top: '極速', kmh: '公里 / 時', stall: '失速', brake: '煞車', cmp: '跟其他載具比', cmpS: '極速（公里 / 時）', cmpM: '重量（公噸）', cmpN: '紅色是這一台。',
    contribute: '投稿與修正', home: '首頁', menu: '選單', close: '關閉', search: '搜尋', wheel: '武器輪盤', hold: '按住 Q', other: 'English', open: '開啟頁面', edit: '編輯這一頁', next: '下一個', prev: '上一個', none: '找不到。換個字試試。', hint: '輸入名稱，Enter 開啟',
    mag: '彈匣', rpm: '射速', rpmU: '發 / 分', mode: '擊發', auto: '全自動', semi: '半自動', reload: '換彈', sec: '秒', perShell: '秒 / 發', v: '初速', vU: '公尺 / 秒', pen: '穿透', penU: '公分', pellets: '彈丸', rounds: '發', kick: '每發槍口上揚', ads: '舉槍瞄準',
    weight: '重量', material: '材質', hit: '重擊', cut: '開槍 / 刀割', fire: '遇火', people: '對人', cars: '對車', none1: '沒反應', stats: '數值', kinds: '種類', att: '可用配件', kits: '套件', gear: '車頭設備', wheels: '輪框', drive: '駕駛操作', same: '更多', combos: '互相影響', combosT: '兩種極端天氣同時發生時，會互相影響：',
    main: '一般操作', notes: '更新日誌', shots: '當時的畫面', clips: '短片', noNotes: '這一版沒有留下更新日誌，只有當時的圖。', cover: '封面', latest: '目前版本', gore: '遊戲內容包含大量血腥與暴力。', from: '數值取自遊戲 {v}，依改裝、距離和命中部位會有差異。', kg: '公斤', t: '公噸', skip: '跳到內容', part: '元件', does: '作用', key: '按鍵', act: '動作', wclick: '再點一次開啟', all: '全部', filter: '篩選這一頁', rel: '相關條目', toc: '本頁內容', type: '類型', parked: '停著的載具', go: '可以前往', wx: '可開的極端天氣', more: '更多{s}', zin: '放大', zout: '縮小', zfit: '看全圖', maphint: '點編號看每個地點，放大後可以拖曳。', wiki2: 'Wiki', game: '遊戲',
    tag: '地圖、武器、載具、玩法和世界觀，全部在這裡。', ask: '搜尋武器、地圖、玩法…', pop: '熱門', ktt: '逛一圈 K 城', ktx: '全遊戲最大的地圖，有 {n} 個值得去的地方。點開互動地圖，看每個地點長什麼樣子、能做什麼。', ktb: '打開互動地圖', newt: '第一次玩？', loret: '島上發生過什麼', vert: '最新版本 {v}', verb: '看完整更新內容',
    fits: '裝得上', since: '加入版本', noEff: '不改變槍的數值', attall: '看全部配件',
    e: { loud: '槍聲', recoilKickUp: '槍口上揚', recoilKickSide: '左右晃動', spreadAds: '開鏡散佈', spreadPerShot: '連射散開', pelletSpread: '彈丸散佈', muzzleVelocity: '初速', penetrationCm: '穿透', pellets: '彈丸', maxRange: '最遠', adsTime: '舉槍瞄準', reloadTime: '換彈' }, m: '公尺',
    tier: { name: 'Tier list', title: '{s} Tier list', my: '我的{s} Tier list', q: '「{n}」你排哪一級？', all: '把{s}從 S 排到 F', go: '開始排', see: '看我的排名', put: '拖曳到上面的等級，或是點一張再選等級。用鍵盤的話，選到之後按 S、A、B、C、D、F。排好的可以存成圖片分享。', pool: '還沒排的', done: '全部排完了', img: '存成圖片', reset: '全部重來', undo: '復原', out: '移出', pick: '這張放哪一級？', ttl: '標題', save: '儲存圖片', share: '分享', copy: '複製圖片', copied: '複製好了', first: '先排至少一個', js: '這一頁需要開啟 JavaScript。' },
  },
  en: {
    html: 'en', wiki: 'Ketchup and Doll Wiki', play: 'Play the game', maps: 'Maps', scen: 'Scenarios', weapons: 'Weapons', attachments: 'Attachments', tools: 'Items & tools', vehicles: 'Vehicles', items: 'Objects', weather: 'Extreme weather', guide: 'Guides', lore: 'Lore', events: 'Events', supporter: 'Supporter', controls: 'Controls', history: 'Version history', after: 'When it hits', diff: 'Before and after', brk: 'What damage does to it', free: 'Everyone', suponly: 'Supporters', top: 'Top speed', kmh: 'km/h', stall: 'Stall speed', brake: 'Braking', cmp: 'Compared with the rest', cmpS: 'Top speed (km/h)', cmpM: 'Weight (tonnes)', cmpN: 'This one is in red.',
    contribute: 'Contribute', home: 'Home', menu: 'Menu', close: 'Close', search: 'Search', wheel: 'Weapon wheel', hold: 'Hold Q', other: '中文', open: 'Open page', edit: 'Edit this page', next: 'Next', prev: 'Previous', none: 'Nothing found. Try another word.', hint: 'Type a name, Enter to open',
    mag: 'Magazine', rpm: 'Fire rate', rpmU: 'rpm', mode: 'Action', auto: 'Automatic', semi: 'Semi-auto', reload: 'Reload', sec: 's', perShell: 's / shell', v: 'Velocity', vU: 'm/s', pen: 'Penetration', penU: 'cm', pellets: 'Pellets', rounds: 'rounds', kick: 'Muzzle rise per shot', ads: 'Aim time',
    weight: 'Weight', material: 'Material', hit: 'Hit hard', cut: 'Shot or cut', fire: 'In fire', people: 'On people', cars: 'On cars', none1: 'Nothing', stats: 'Stats', kinds: 'Types', att: 'Attachments', kits: 'Kits', gear: 'Front gear', wheels: 'Wheels', drive: 'Driving', same: 'More', combos: 'Combinations', combosT: 'Two kinds of extreme weather at once affect each other:',
    main: 'Basics', notes: 'Changelog', shots: 'From the time', clips: 'Clips', noNotes: 'No changelog survives from this version, only pictures.', cover: 'Cover', latest: 'Current version', gore: 'The game contains a lot of blood and violence.', from: 'Numbers are from game version {v}. Attachments, distance and where you hit all change the result.', kg: 'kg', t: 't', skip: 'Skip to content', part: 'Part', does: 'What it does', key: 'Key', act: 'Action', wclick: 'Tap again to open', all: 'All', filter: 'Filter this page', rel: 'Related pages', toc: 'On this page', type: 'Type', parked: 'Vehicles here', go: 'Leads to', wx: 'Extreme weather', more: 'More {s}', zin: 'Zoom in', zout: 'Zoom out', zfit: 'Whole map', maphint: 'Click a number to see the place. Drag the map once you zoom in.', wiki2: 'Wiki', game: 'Game',
    tag: 'Maps, weapons, vehicles, guides and lore, all in one place.', ask: 'Search weapons, maps, guides...', pop: 'Popular', ktt: 'Take a tour of K Town', ktx: 'The largest map in the game, with {n} places worth a visit. Open the interactive map to see what each one looks like and what you can do there.', ktb: 'Open the interactive map', newt: 'New here?', loret: 'What happened on the islands', vert: 'Latest version: {v}', verb: 'Read the full changelog',
    fits: 'Fits', since: 'Added in', noEff: 'Does not change the stats', attall: 'All attachments',
    e: { loud: 'Gunshot loudness', recoilKickUp: 'Muzzle rise', recoilKickSide: 'Side recoil', spreadAds: 'Aimed spread', spreadPerShot: 'Spread per shot', pelletSpread: 'Pellet spread', muzzleVelocity: 'Velocity', penetrationCm: 'Penetration', pellets: 'Pellets', maxRange: 'Max range', adsTime: 'Aim time', reloadTime: 'Reload' }, m: 'm',
    tier: { name: 'Tier list', title: '{s} tier list', my: 'My {s} tier list', q: '{n}: which tier?', all: 'Rank {s} from S to F', go: 'Start ranking', see: 'See my list', put: 'Drag a picture into a tier, or tap one and choose its tier. On a keyboard, focus a picture and press S, A, B, C, D or F. When you are done, save the list as an image and share it.', pool: 'Not ranked yet', done: 'Everything is ranked', img: 'Save as image', reset: 'Start over', undo: 'Undo', out: 'Remove', pick: 'Which tier?', ttl: 'Title', save: 'Save image', share: 'Share', copy: 'Copy image', copied: 'Copied', first: 'Rank at least one first', js: 'This page needs JavaScript.' },
  },
};
const SECS = ['maps', 'scen', 'weapons', 'attachments', 'tools', 'vehicles', 'items', 'weather', 'guide', 'lore', 'events', 'supporter', 'controls', 'history'];
/** 上方導覽列放不下的分區：配件算在「武器」底下（頁尾、搜尋、首頁都找得到）*/
const UNDER = { attachments: 'weapons' };
/** 可以排 Tier list 的分區 */
const TIERS = ['maps', 'weapons', 'attachments', 'vehicles', 'history'], RANKS = ['S', 'A', 'B', 'C', 'D', 'F'];
/** 上方導覽列的短名稱、首頁卡片的一句話和照片 */
const NAV = {
  zh: { maps: '地圖', scen: '情境', weapons: '武器', attachments: '配件', tools: '道具', vehicles: '載具', items: '物品', weather: '天氣', guide: '玩法', lore: '世界觀', events: '活動', supporter: 'Supporter', controls: '操作', history: '版本' },
  en: { maps: 'Maps', scen: 'Scenarios', weapons: 'Weapons', attachments: 'Attachments', tools: 'Tools', vehicles: 'Vehicles', items: 'Objects', weather: 'Weather', guide: 'Guides', lore: 'Lore', events: 'Events', supporter: 'Supporter', controls: 'Controls', history: 'Versions' },
};
const LINE = {
  zh: { maps: '每張圖有哪些設施、能玩什麼', scen: '有規則、有任務、有結局', weapons: '數值、配件和彈道圖表', attachments: '效果、裝得上的槍、以前的樣子', vehicles: '地上跑的、水上漂的、天上飛的', tools: '急救、繩索、封鎖線', items: '丟得動、砸得爛的東西', weather: '一支手機就能開的災難', guide: '從第一局到蓋電路', lore: '新聞、群島和都市傳說', events: '節日、紀念服飾和小事故', supporter: '指令、限定配備和更多天災', controls: '每一種操作的按鍵', history: '每一版改了什麼' },
  en: { maps: 'What each map has and what to do there', scen: 'Rules, goals and endings', weapons: 'Stats, attachments and ballistics', attachments: 'Effects, fitting guns and old looks', vehicles: 'On land, on water and in the air', tools: 'First aid, ropes and barrier tape', items: 'Things to throw and break', weather: 'Disasters you start from a phone', guide: 'From your first game to circuits', lore: 'News, islands and urban legends', events: 'Holidays, keepsakes and one mishap', supporter: 'Commands, exclusive gear, more disasters', controls: 'Every key for every vehicle', history: 'What changed in each version' },
};
const COVER = { maps: 'places/kt_plaza', scen: 'maps/big/cqb', weapons: 'weapons/ak', attachments: 'attachments/prism', vehicles: 'vehicles/firetruck', tools: 'weapons/keepout', items: 'items/crate', weather: 'weather/tornado', guide: 'places/xray', lore: 'lore/ship', events: 'events/ny_2027b', supporter: 'supporter/steve', controls: 'maps/lab', history: 'history/' + G.version };
/** 玩法頁的順序跟縮圖 */
const GUIDES = { start: 'maps/lab', body: 'places/xray', firstaid: 'weapons/aed', survival: 'places/police', multiplayer: 'history/0.2.1-room', phone: 'places/phone', circuit: 'clips/032-circuit', mods: 'maps/dklab', account: 'places/people', ballistics: 'maps/range' };
/** 世界觀頁（同玩法頁：content/<語言>/lore/<id>.md）*/
const LORE = { uma: 'lore/camp', news: 'lore/tower', offshore: 'lore/ship', hospital: 'lore/well', stores: 'maps/heist', eggs: 'maps/ktown', wip: 'lore/wip/first', author: 'lore/author' };
/** 辦過的活動（照時間排，新的加在最後；圖在 assets/img/events/）*/
const EVENTS = { 'halloween-2026': 'events/hw_menu', 'discord-1000': 'events/dc1000', 'xmas-2026': 'events/xmas_ktown', 'accounts-2000': 'events/cape2000', 'newyear-2027': 'events/ny_2027b' };
/** 支持者的分區（12-25 開發者要求：特權分類寫在這裡；其他頁面還是不寫）*/
const SUPP = { overview: 'supporter/gun2', terminal: 'supporter/steve', disasters: 'weather/tornado', launcher: 'supporter/gun1', fireworks: 'supporter/fw_px', style: 'supporter/edance', modes: 'maps/ktown' };
const DOCS = { guide: GUIDES, lore: LORE, events: EVENTS, supporter: SUPP };

// ── 內容 ──────────────────────────────────────────────────
const content = {};
for (const l of LANGS) {
  content[l] = { guide: {}, lore: {}, events: {}, supporter: {} };
  for (const s of ['maps', 'scen', 'weapons', 'attachments', 'tools', 'vehicles', 'items', 'weather']) content[l][s] = split(fs.readFileSync(path.join(HERE, `content/${l}/${s}.md`), 'utf8'));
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
/** 配件第一次出現的版本（原本就有的彈種、查不到的不寫）*/
const SINCE = { suppressor: '0.1.0', comp: '0.1.0', choke: '0.1.0', reddot: '0.1.0', holo: '0.1.0', prism: '0.1.0', ext: '0.1.0', drum: '0.1.0', ap: '0.1.2', pepper: '0.1.2', '20ga': '0.1.2', bean: '0.1.2', dragon: '0.1.2', light: '0.1.3', laser: '0.1.5', gl: '0.1.5', bayonet: '0.2.2' };
const SLOTS = ['muzzle', 'optic', 'side', 'under', 'mag', 'ammo'];
/** 槍燈 / 雷射：大部分的槍裝側導軌，手槍裝下導軌 → 都歸在側導軌 */
const slotOf = (id, A) => (id === 'light' || id === 'laser' ? 'side' : A.slot);
const isTool = (w) => w.cat === 'tool' || w.cat === 'aid';
/** 每一區的條目：{ id, name:[中,英], desc, img, icon（剪影 path）, svg, src（原始資料）, grp } */
const list = {
  maps: G.maps.map((x) => ({ ...x, img: `maps/${x.id}` })),
  scen: G.scen.map((x) => ({ ...x, img: `maps/${x.id}` })),
  weapons: G.weapons.filter((w) => !isTool(w)).map((w) => ({ ...w, desc: null, img: `weapons/${w.id}`, grp: w.cat, sub: w.grp })),
  attachments: Object.entries(G.att).filter(([id, A]) => !STOCK.includes(id) && A.name).map(([id, A]) => ({ id, ...A, grp: slotOf(id, A), img: `attachments/${id}` })).sort((a, b) => SLOTS.indexOf(a.grp) - SLOTS.indexOf(b.grp)),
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

// ── 相關條目：內文的 [[連結]]、地圖上的地點、停著的載具，兩邊互相算 ──
const REL = new Map(), exists = (k) => { const [s, id] = k.split('/'); return !!(DOCS[s] ? DOCS[s][id] : list[s]?.some((x) => x.id === id)); };
const join = (a, b) => { if (a === b || !b) return; if (!exists(b)) { bad.push(`${a} 連到不存在的 ${b}`); return; } for (const [x, y] of [[a, b], [b, a]]) { if (!REL.has(x)) REL.set(x, new Set()); REL.get(x).add(y); } };
const scan = (k, src) => { for (const [, to] of src.matchAll(/\[\[([\w-]+\/[\w.-]+)/g)) if (!to.startsWith('contribute')) join(k, to); };
for (const s of Object.keys(list)) for (const x of list[s]) scan(`${s}/${x.id}`, content.zh[s].by[x.id] || '');
for (const s of Object.keys(DOCS)) for (const g of Object.keys(DOCS[s])) scan(`${s}/${g}`, content.zh[s][g].body);
for (const [m, M] of Object.entries(PL.maps)) { const k = m.replace(/\d$/, ''), me = `${G.maps.some((x) => x.id === k) ? 'maps' : 'scen'}/${k}`; for (const p of M.pins) { if (p[7]) join(me, p[7]); if (p[6] && !has(`img/${p[6]}.webp`)) bad.push(`places.json：${m} 的「${p[2]}」沒有圖片 ${p[6]}`); } }
for (const [m, I] of Object.entries(PL.info)) { for (const v of I.cars) join(`maps/${m}`, `vehicles/${v}`); for (const g of I.go) join(`maps/${m}`, `maps/${g[0]}`); }

// ── 小零件 ────────────────────────────────────────────────
const sil = (x, cls = 'sil') => (x.svg ? x.svg.replace('class="u-ic"', `class="${cls}" aria-hidden="true"`) : `<svg class="${cls}" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" fill-rule="${x.nz ? 'nonzero' : 'evenodd'}" d="${x.icon || ''}"/></svg>`);
const asset = (img) => (img.startsWith('clips/') ? `assets/${img}.webp` : `assets/img/${img}.webp`);
/** 某個條目的照片（相關條目、首頁用）*/
const picOf = (k, R) => { const [s, id] = k.split('/'); return pic(DOCS[s] ? { img: DOCS[s][id] } : list[s].find((x) => x.id === id), R); };
/** 照片；沒有照片的（魔杖的六種模式、拳腳…）畫輪盤的剪影 */
const pic = (x, R, lazy = true) => (has(asset(x.img).slice(7)) ? `<img src="${R}${asset(x.img)}" alt="" width="800" height="500"${lazy ? ' loading="lazy"' : ''} decoding="async">` : `<span class="noimg">${sil(x)}</span>`);
const kg = (n, l) => (n >= 1000 ? `${+(n / 1000).toFixed(1)} ${UI[l].t}` : `${n} ${UI[l].kg}`);
const MAX = { rpm: 950, v: 0, pen: 0, kick: 0 };
for (const w of G.weapons) if (w.stat) for (const k of ['v', 'pen', 'kick']) MAX[k] = Math.max(MAX[k], w.stat[k]);

/** 配件資訊欄：裝在哪裡、裝得上的槍、實際改了什麼（tools/pull.mjs 從遊戲算出來的）、哪一版加入 */
function attFacts(x, l, R) {
  const u = UI[l], E = x.eff, sg = (n) => (n > 0 ? '+' : '-'), F = [[u.type, esc(nm(G.slots[x.grp], l))]];
  F.push([u.fits, x.guns.map((g) => `<a href="${R}${l}/weapons/${g}/">${esc(nameOf('weapons', g, l))}</a>${E.cap ? ` ${E.cap[g]} ${u.rounds}` : ''}`).join('<br>')]);
  for (const [k, f] of Object.entries(E.r)) F.push([u.e[k], `${sg(f - 1)}${Math.round(Math.abs(f - 1) * 100)}%`]);
  for (const [k, n] of Object.entries(E.set)) F.push([u.e[k], `${n}${{ muzzleVelocity: ` ${u.vU}`, penetrationCm: ` ${u.penU}`, maxRange: ` ${u.m}` }[k] || ''}`]);
  for (const [k, n] of Object.entries(E.a)) F.push([u.e[k], `${sg(n)}${Math.abs(n)} ${u.sec}`]);
  if (F.length === 2) F.push([`${u.stats}`, u.noEff]);
  if (SINCE[x.id]) F.push([u.since, `<a href="${R}${l}/history/${SINCE[x.id]}/">${SINCE[x.id]}</a>`]);
  return F;
}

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
  if (x.spd) { R.push([u.top, `${x.spd.kmh} ${u.kmh}`, Math.min(1, x.spd.kmh / 220)]); if (x.spd.stall) R.push([u.stall, `${x.spd.stall} ${u.kmh}`]); if (x.spd.g) R.push([u.brake, `${x.spd.g} g`]); }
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

/** 一排小縮圖連結（相關條目、可用配件）*/
const thumb = (href, pc, name, small) => `<a class="rc" href="${href}"><span class="th">${pc}</span><span><b>${esc(name)}</b>${small ? `<small>${esc(small)}</small>` : ''}</span></a>`;

// ── Tier list ─────────────────────────────────────────────
/** 逛的時候下面那一小塊：條目頁直接按 S~F，分類頁連到排名頁（assets/app.js 才會讓它出現）*/
const total = (sec) => (sec === 'history' ? Object.keys(HIST).length : list[sec].length);
function tierPop(l, R, { sec, id, name }) {
  const u = UI[l], t = u.tier, low = (s) => (l === 'zh' ? s : s.toLowerCase()), n = `<small data-n>0 / ${total(sec)}</small>`;
  return `<aside class="tp" data-tp="${sec}" data-c="${total(sec)}"${id ? ` data-id="${id}"` : ''} aria-label="${t.name}" hidden><div><b>${t.name}</b>${id ? `<a href="${R}${l}/${sec}/tier/">${t.see}${n}</a>` : n}<button type="button" class="x" aria-label="${u.close}"></button></div>
<p>${esc(id ? t.q.replace('{n}', name) : t.all.replace('{s}', low(NAV[l][sec])))}</p>${id ? `<div class="gb">${RANKS.map((r) => `<button type="button" data-r="${r}">${r}</button>`).join('')}</div>` : `<a class="btn go" href="${R}${l}/${sec}/tier/">${t.go}</a>`}</aside>`;
}
/** 排名頁：上面六列、下面是還沒排的（拖曳 / 點選 / 存圖在 assets/tier.js）*/
function tierPage(l, R, sec, title) {
  const u = UI[l], t = u.tier, cats = sec === 'history' ? [''] : [...new Set(list[sec].map((x) => x.grp || ''))];
  const L = sec === 'history' ? Object.keys(HIST).map((v) => ({ id: v, name: [v, v], img: `history/${v}` })) : list[sec];
  const str = { ...t, my: t.my.replace('{s}', l === 'zh' ? NAV[l][sec] : NAV[l][sec].toLowerCase()), close: u.close, url: `${SITE.url.replace(/^https?:\/\//, '')}${l}/${sec}/tier/` };
  return `<main id="main" class="wrap" data-tier="${sec}" data-t="${esc(JSON.stringify(str))}">${crumb(l, R, sec, t.name)}
<div class="hd"><h1>${esc(title)}</h1><div class="intro"><p>${esc(t.put)}</p><noscript><p>${t.js}</p></noscript></div></div>
<div class="tb"><input type="text" maxlength="40" aria-label="${t.ttl}" placeholder="${esc(str.my)}" autocomplete="off" spellcheck="false"><button type="button" class="btn go" data-img>${t.img}</button><button type="button" class="btn" data-reset>${t.reset}</button></div>
<div class="trs">${RANKS.map((r) => `<div class="tr" data-r="${r}"><b>${r}</b><div class="tc"></div></div>`).join('')}</div>
<div class="pool"><div class="ph2"><h2>${t.pool}<small></small></h2>${cats.length > 1 ? `<div class="chips"><button type="button" class="on" data-g="">${u.all}</button>${cats.map((c) => `<button type="button" data-g="${c}">${esc(grpName(sec, c, l))}</button>`).join('')}</div>` : ''}</div>
<div class="tc">${L.map((x) => `<button type="button" class="ti" data-id="${x.id}" data-g="${x.grp || ''}"><span class="th">${pic(x, R)}</span><b>${esc(nm(x.name, l))}</b></button>`).join('')}</div><p class="none" hidden>${t.done}</p></div></main>`;
}
const grpName = (sec, c, l) => nm(sec === 'attachments' ? G.slots[c] : G.cats[c].name, l);

/** {{名稱}}：從遊戲抓來的資料畫成的區塊 */
const sign = (x) => `<div class="sign" style="background:${x.bg};color:${x.fg}"><b>${esc(x.n)}</b><span>${esc(x.sub)}</span></div>`;
const KIND = { mart: ['超商', 'Convenience stores'], jewelry: ['珠寶店', 'Jewelers'], gun: ['槍店', 'Gun shops'], antique: ['古董店', 'Antique shops'], bank: ['銀行', 'Banks'], tech: ['電腦店', 'Electronics stores'] };
const VB = [['tomata', 'sedan', 'ambulance', 'firetruck'], ['elong', 'ev'], ['omato', 'moto'], ['urabus', 'bus'], ['sdall', 'g550'], ['fall', 'heli'], ['thinking', 'boat', 'jetski'], ['weeder', 'mower']];
/** 某一版的重點：短片和截圖的標題（中英都有）*/
const highs = (v, l) => [...new Set([...(HIST[v].clips || []), ...(HIST[v].shots || [])].map((x) => x[1 + li(l)]))];
/** 互動地圖：俯視圖 + 編號，旁邊是每個地點的說明（沒有 JS 也看得到全部文字）*/
function placeMap(id, l, R) {
  const M = PL.maps[id], u = UI[l], i = li(l), [x0, z0, x1, z1] = M.rect, w = x1 - x0, h = z1 - z0;
  return `<div class="pmap${h > w * 1.1 ? ' tall' : ''}" data-pm><div class="pm" style="aspect-ratio:${w}/${h}"><div class="pz"><img src="${R}assets/img/${M.img}.webp" alt="" width="${Math.round(w)}" height="${Math.round(h)}" loading="lazy" decoding="async">${M.pins.map((p, n) => `<button type="button" class="pin" data-i="${n}" style="left:${((p[0] - x0) / w * 100).toFixed(2)}%;top:${((p[1] - z0) / h * 100).toFixed(2)}%" aria-label="${n + 1} ${esc(p[2 + i])}"><i>${M.tags?.[n] || n + 1}</i><span>${esc(p[2 + i])}</span></button>`).join('')}</div><div class="zb"><button type="button" data-z="1" aria-label="${u.zin}">+</button><button type="button" data-z="-1" aria-label="${u.zout}">-</button><button type="button" data-z="0">${u.zfit}</button></div></div>
<ol class="ps">${M.pins.map((p, n) => `<li data-i="${n}"><button type="button"><i>${M.tags?.[n] || n + 1}</i><b>${esc(p[2 + i])}</b></button><div class="pd">${p[6] ? `<img src="${R}assets/img/${p[6]}.webp" alt="" width="960" height="600" loading="lazy" decoding="async">` : ''}<p>${esc(p[4 + i])}</p>${p[7] ? `<a href="${R}${l}/${p[7]}/">${esc(nameOf(...p[7].split('/'), l))}</a>` : ''}</div></li>`).join('')}</ol></div><p class="cap">${u.maphint}</p>`;
}
/** 骨架 / 內臟的版本對照：同一個鏡頭的兩個版本疊在一起，拖中間的線（assets/app.js）。圖 = guide/anat/部位-版本.webp */
const ANAT = { v: [['010', '0.1.0'], ['012', '0.1.2'], ['013', '0.1.3'], ['new', ['新版', 'New']]], p: [['bones', '骨架', 'Skeleton', '5/8'], ['bonesb', '骨架背面', 'Skeleton, back', '5/8'], ['skull', '頭骨', 'Skull', '1'], ['cage', '胸廓', 'Rib cage', '1'], ['pelvis', '骨盆', 'Pelvis', '1'], ['animalb', '動物骨架', 'Animal skeleton', '3/2'], ['all', '上半身', 'Upper body', '1'], ['organs', '內臟', 'Organs', '1'], ['brain', '腦', 'Brain', '1'], ['vess', '血管和神經', 'Vessels and nerves', '5/8'], ['animal', '動物全身', 'Whole animal', '3/2']] };
function anatomy(l, R) {
  const V = ANAT.v.map(([k, n]) => [k, Array.isArray(n) ? n[li(l)] : n]), z = l === 'zh', at = `${R}assets/img/guide/anat/`, [p0] = ANAT.p, bt = (k, n, on, x = '') => `<button type="button" data-k="${k}"${on ? ' class="on"' : ''} aria-pressed="${on}"${x}>${esc(n)}</button>`;
  for (const [p] of ANAT.p) for (const [v] of V) if (!has(`img/guide/anat/${p}-${v}.webp`)) bad.push(`沒有圖片 guide/anat/${p}-${v}`);
  const side = (s, t, k) => `<div class="vs"><b>${t}</b><div class="chips" data-s="${s}">${V.map(([v, n]) => bt(v, n, v === k)).join('')}</div></div>`;
  return `<div class="cmp" data-cmp="${at}"><div class="chips" data-s="p" hidden>${ANAT.p.map((p, i) => bt(p[0], p[1 + li(l)], !i, ` data-ar="${p[3]}"`)).join('')}</div>
<div class="cv" hidden>${side('a', z ? '左邊' : 'Left', '010')}${side('b', z ? '右邊' : 'Right', 'new')}</div>
<div class="cs" style="--ar:${p0[3]}"><img src="${at}${p0[0]}-new.webp" alt="${z ? '新版' : 'New'}" decoding="async"><img class="a" src="${at}${p0[0]}-010.webp" alt="0.1.0" decoding="async"><span class="va">0.1.0</span><span class="vb">${V[3][1]}</span><i role="slider" tabindex="0" aria-label="${z ? '拖動比較兩個版本' : 'Drag to compare two versions'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></i></div></div>`;
}
/** 會爆的武器：炸藥量（公斤 TNT），照 explosion.js / grenade.js / drone.js / launcher.js */
const HG = [['手榴彈', 'Hand grenade'], 0.25, 'main'];
const TNT = { grenade: [[['手榴彈', 'Hand grenade'], 0.25, 'hot']], c4: [[['C4 一塊', 'One block of C4'], 0.75, 'hot'], HG], drone: [[['自殺無人機', 'Kamikaze drone'], 1, 'hot'], HG], rocket: [[['無後座力炮', 'Recoilless'], 0.9, 'hot'], [['反坦克', 'Anti-tank'], 0.6, 'mid'], HG], missile: [[['地獄火', 'Hellfire'], 3.6, 'hot'], [['常規', 'Standard'], 2.4, 'mid'], HG], rccar: [[['炸彈套件', 'Bomb kit'], 0.6, 'hot'], HG] };
const wN = (l) => (w) => nm(w.name, l), wH = (l, R) => (w) => `${R}${l}/weapons/${w.id}/`;
const BLOCK = {
  anatomy,
  ballistics: (l, R) => compare(G.weapons, l, (w) => nm(w.name, l), (w) => `${R}${l}/weapons/${w.id}/`),
  stores: (l) => G.stores.map((s) => `<h3>${esc(nm(KIND[s.kind], l))}</h3><div class="signs">${s.list.map((x) => `<figure>${sign(x)}${x.ad ? `<figcaption><b>${esc(x.ad[0])}</b><small>${esc(x.ad[1])}</small></figcaption>` : ''}</figure>`).join('')}</div>`).join(''),
  ads: () => `<div class="signs">${G.ads.map((x) => `<figure>${sign({ ...x, sub: x.head })}<figcaption><small>${esc(x.line)}</small></figcaption></figure>`).join('')}</div>`,
  vehbrands: (l, R) => `<div class="brands">${VB.map(([b, ...V]) => `<figure><div${b === 'sdall' ? ' class="lt"' : ''}><img src="${R}assets/img/brands/${b}.webp" alt="${esc(b)}" loading="lazy"></div><figcaption>${V.map((v) => `<a href="${R}${l}/vehicles/${v}/">${esc(nameOf('vehicles', v, l))}</a>`).join(l === 'zh' ? '、' : ', ')}</figcaption></figure>`).join('')}</div>`,
  bodies: (l, R) => GD.bodies(G.weapons, PEN, l, wN(l), wH(l, R)), ammobodies: (l) => GD.ammo(G.weapons, PEN, l), bones: (l) => GD.bones(l), armor: (l, R) => GD.armor(G.weapons, l, wN(l), wH(l, R)), through: (l, R) => GD.through(G.weapons, l, wN(l), wH(l, R)), loud: (l, R) => GD.loud(G.weapons, l, wN(l), wH(l, R)),
  blasts: (l) => blastChart(l, (l === 'zh' ? [['手榴彈', 0.25, 'dim'], ['無人機', 1, 'main'], ['常規導彈', 2.4, 'hot'], ['坦克砲彈殉爆', 6, 'mid']] : [['Hand grenade', 0.25, 'dim'], ['Drone', 1, 'main'], ['Standard missile', 2.4, 'hot'], ['Tank ammo cook-off', 6, 'mid']]), 18),
  terminal: (l, R, k) => `<div class="tbl cmd"><table><tbody>${G.sup.term[k].map((c) => `<tr><td><code>/${esc(c.id)}</code></td><td>${esc(nm(c.desc, l))}</td></tr>`).join('')}</tbody></table></div>`,
  supwear: (l, R) => `<div class="shots n4">${G.sup.wear.filter((x) => has(`img/supporter/wear_${x.id}.webp`)).map((x) => figure(`${R}assets/img/supporter/wear_${x.id}.webp`, nm(x.name, l))).join('')}</div>`,
  combos: (l, R) => `<div class="tbl"><table><tbody>${G.combos.map((c) => `<tr><td>${[c.a, c.b].map((d) => `<a href="${R}${l}/weather/${d}/">${esc(nameOf('weather', d, l))}</a>`).join(' + ')}</td><td>${esc(nm(c.t, l))}</td></tr>`).join('')}</tbody></table></div>`,
  charms: (l) => `<ul>${G.sup.charm.map((c) => `<li>${esc(nm(c.name, l))}</li>`).join('')}</ul>`, termpic: (l, R) => figure(`${R}assets/img/supporter/term_${l}.webp`, l === 'zh' ? '終端機' : 'The terminal'),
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
  block: (n, a) => {
    if (n === 'map') { if (PL.maps[a]) return placeMap(a, l, R); bad.push(`${where}：places.json 沒有 ${a}`); return ''; }
    if (BLOCK[n]) return BLOCK[n](l, R, a);
    if (n !== 'circuit') { bad.push(`${where}：沒有 {{${n}}}`); return ''; }
    return `<div class="rows parts">${G.circuit.map((c) => `<div class="r"><img src="${R}assets/img/circuit/${c.id}.webp" alt="" width="160" height="100" loading="lazy"><span><b>${esc(nm(c.name, l))}</b><small>${esc(nm(c.desc, l))}</small></span></div>`).join('')}</div>`;
  },
});
const figure = (src, alt) => `<figure><a class="zoom" href="${esc(src)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"></a>${alt ? `<figcaption>${esc(alt)}</figcaption>` : ''}</figure>`;
const video = (n, R, cap) => `<figure class="clip"><video src="${R}assets/clips/${n}.mp4" poster="${R}assets/clips/${n}.webp" width="1280" height="720" preload="none" muted loop playsinline controls${cap ? ` aria-label="${esc(cap)}"` : ''}></video>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;

// ── 版面 ──────────────────────────────────────────────────
const VER = Date.now().toString(36);
/** at = 這一頁在語言底下的路徑（'' = 首頁、'maps/ktown/'…）*/
function page({ l, at, sec = '', title, desc = '', body, home = false, tier = null, js = [] }) {
  const B = body('../'.repeat(at.split('/').filter(Boolean).length + 1)), og = (!home && B.match(/<img src="[./]*assets\/img\/((?:maps|weapons|attachments|vehicles|items|places|history|weather|lore)\/[\w./-]+)"/)?.[1]) || 'history/' + G.version + '.webp';   // 分享時的預覽圖 = 這一頁第一張照片
  const u = UI[l], R = '../'.repeat(at.split('/').filter(Boolean).length + 1), o = l === 'zh' ? 'en' : 'zh';
  const full = home ? u.wiki : `${title} | ${u.wiki}`;
  const top = `<header class="top"><div class="bar">
<a class="logo" href="${R}${l}/" aria-label="${u.wiki}"><img src="${R}assets/img/ui/logo_kad.webp" alt="" width="381" height="184"><span>Wiki</span></a>
<nav id="tabs" aria-label="${u.menu}">
${SECS.filter((s) => !UNDER[s]).map((s) => `<a href="${R}${l}/${s}/"${s === sec ? ' class="on" aria-current="page"' : s === UNDER[sec] ? ' class="on"' : ''}>${NAV[l][s]}</a>`).join('\n')}
<a class="alt" href="${R}${l}/contribute/">${u.contribute}</a>
</nav>
<div class="act"><button type="button" class="find" data-search><span>${u.search}</span><kbd>/</kbd></button><a href="${R}${o}/${at}" lang="${UI[o].html}" data-lang="${o}">${u.other}</a><a class="go" href="${esc(SITE.play)}" rel="noopener">${u.play}</a><button type="button" data-menu aria-expanded="false" aria-controls="tabs">${u.menu}</button></div>
</div></header>
`;
  return `<!DOCTYPE html>
<html lang="${u.html}" data-root="${R}" data-l="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc.slice(0, 150))}">
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" sizes="48x48" href="${R}assets/img/ui/icon-48.png">
<link rel="icon" sizes="192x192" href="${R}assets/img/ui/icon.png">
<link rel="apple-touch-icon" href="${R}assets/img/ui/apple-touch.png">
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
<script src="${R}assets/app.js?${VER}" defer></script>${js.map((f) => `\n<script src="${R}assets/${f}?${VER}" defer></script>`).join('')}
</head>
<body${home ? ' class="home"' : ''}>
<a class="skip" href="#main">${u.skip}</a>${top}${B}${foot(l, R)}${tier ? tierPop(l, R, tier) : ''}
</body>
</html>
`;
}
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const urls = [];   // sitemap 用
const put = (o) => { urls.push(o.at); write(`${o.l}/${o.at}index.html`, page(o)); };
const editUrl = (f) => (SITE.repo ? `https://github.com/${SITE.repo}/edit/main/${f}` : '');
const foot = (l, R) => { const u = UI[l]; return `<footer class="bot"><div class="wrap">
<div><b>${u.wiki}</b><p>${esc(u.from.replace('{v}', G.version))}</p><p>${esc(u.gore)}</p></div>
<nav aria-label="${u.wiki2}">${SECS.map((s) => `<a href="${R}${l}/${s}/">${u[s]}</a>`).join('')}</nav>
<nav aria-label="${u.game}"><a href="${esc(SITE.play)}" rel="noopener">${u.play}</a><a href="${esc(SITE.discord)}" rel="noopener">Discord</a><a href="${esc(SITE.youtube)}" rel="noopener">YouTube</a><a href="${R}${l}/contribute/">${u.contribute}</a></nav>
</div></footer>`; };
const crumb = (l, R, sec, here) => `<nav class="crumb"><a href="${R}${l}/">${UI[l].home}</a>${sec ? `<a href="${R}${l}/${sec}/">${NAV[l][sec]}</a>` : ''}<span>${esc(here)}</span></nav>`;
/** 一張卡片（點一下就進去）*/
const card = (t) => `<a class="card" href="${t.href}"${t.key ? ` data-k="${esc(t.key)}"` : ''}><span class="ph">${t.pic}</span><span class="ct"><b>${esc(t.title)}</b>${t.small ? `<small>${esc(t.small)}</small>` : ''}</span>${t.desc ? `<span class="cd">${esc(t.desc)}</span>` : ''}</a>`;

/** 分類頁：標題 + 介紹、篩選列（JS 才出現）、一組一組的卡片。big = 有說明的大卡片 */
function index(l, R, { sec, title, intro, groups, big, after = '', tools = '', act = '' }) {
  const u = UI[l], n = groups.reduce((a, g) => a + g.list.length, 0), many = groups.length > 1;
  return `<main id="main" class="wrap">${crumb(l, R, UNDER[sec] || '', title)}
<div class="hd"><h1>${esc(title)}</h1>${intro ? `<div class="intro">${intro}</div>` : ''}${act}</div>
${n > 9 ? `<div class="flt" hidden><input type="search" data-flt placeholder="${u.filter}" aria-label="${u.filter}" autocomplete="off" spellcheck="false">${many ? `<div class="chips"><button type="button" class="on" data-g="">${u.all}<small>${n}</small></button>${groups.map((g, i) => `<button type="button" data-g="${i}">${esc(g.name)}<small>${g.list.length}</small></button>`).join('')}</div>` : ''}${tools}</div>` : ''}
${groups.map((g, i) => `<section class="gp" data-g="${i}">${g.name ? `<h2>${esc(g.name)}</h2>` : ''}<div class="grid${big ? ' lg' : ''}">${g.list.map(card).join('')}</div></section>`).join('\n')}
<p class="none" hidden>${u.none}</p>
${after}</main>`;
}

/** 條目頁：big = 上面的橫幅大圖；沒有的話照片放在右邊的資訊欄 */
function entry(l, R, { sec, id, key, big, img, title, lead, html, spec, facts, same, edit, prev, next }) {
  const u = UI[l], nb = (x, k) => (x ? `<a href="../${x.id}/" rel="${k}"><small>${u[k]}</small>${esc(x.title)}</a>` : '<span></span>');
  // 目錄：內文的 h2 依序編號
  const H2 = [];
  html = html.replace(/<h2(?: id="[\w-]+")?>([\s\S]*?)<\/h2>/g, (_, t) => { H2.push(t.replace(/<[^>]+>/g, '')); return `<h2 id="s${H2.length}">${t}</h2>`; });
  const here = key.startsWith('maps/') ? PL.info[key.slice(5)]?.cars.map((v) => `vehicles/${v}`) || [] : [];   // 停著的載具資訊欄已經列了
  const REp = [...(REL.get(key) || [])].filter((k) => !here.includes(k) && !(sec === 'weapons' && k.startsWith('attachments/')) && !(sec === 'attachments' && k.startsWith('weapons/') && G.att[key.slice(12)].guns.includes(k.slice(8)))).map((k) => k.split('/')).sort((a, b) => SECS.indexOf(a[0]) - SECS.indexOf(b[0])).slice(0, 24);
  if (REp.length) H2.push(u.rel);
  const F = [...(spec || []).map(([k, v, f]) => [k, esc(v), f]), ...(facts || [])];
  const box = F.length || (img && !big);
  const head = `<div class="${big ? 'bt' : 'hd'}">${crumb(l, R, sec, title)}<h1>${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div>`;
  return `<main id="main" class="wrap entry">
${big ? `<div class="ban">${big}${head}</div>` : head}
<aside class="side">${box ? `<div class="ibox">${img && !big ? `<div class="ph">${img}</div>` : ''}${F.length ? `<dl class="spec">${F.map(([k, v, f]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd>${f == null ? '' : `<i style="--f:${Math.max(0.02, Math.min(1, f)).toFixed(3)}"></i>`}</div>`).join('')}</dl>` : ''}</div>` : ''}
<div class="stk">${H2.length > 2 ? `<nav class="toc" aria-label="${u.toc}"><b>${u.toc}</b>${H2.map((t, i) => `<a href="#${i === H2.length - 1 && REp.length ? 'rel' : `s${i + 1}`}">${t}</a>`).join('')}</nav>` : ''}${edit ? `<a class="ed" href="${edit}" rel="noopener">${u.edit}</a>` : ''}</div></aside>
<article class="md">${html}
${REp.length ? `<h2 id="rel">${u.rel}</h2><div class="rg">${REp.map(([s, x]) => thumb(`${R}${l}/${s}/${x}/`, picOf(`${s}/${x}`, R), nameOf(s, x, l), NAV[l][s])).join('')}</div>` : ''}</article>
<div class="end">${same?.length ? `<h2>${esc(u.more.replace('{s}', l === 'zh' ? u[sec] : NAV[l][sec].toLowerCase()))}</h2><div class="grid six">${same.map(card).join('')}</div>` : ''}
<div class="pn">${nb(prev, 'prev')}${nb(next, 'next')}</div></div>
</main>`;
}

// ── 各頁 ──────────────────────────────────────────────────
// 只覆寫、不清空資料夾：拿掉的頁面會留在本機的 site/（最後會列出來）；GitHub 上每次都是從空的開始建
const T0 = Date.now();
fs.mkdirSync(OUT, { recursive: true });
const HERO = ['ktown', 'mattle', 'drtc', 'dock'];   // 首頁輪播（要有天空：標誌是黑字）

for (const l of LANGS) {
  const u = UI[l], C = content[l], ix = [];
  const add = (sec, id, name, alt, text) => { const f = asset(id ? (sec === 'history' ? `history/${id}` : DOCS[sec] ? DOCS[sec][id] : list[sec].find((x) => x.id === id).img) : COVER[sec]).slice(7); ix.push({ s: sec, u: id ? `${sec}/${id}/` : `${sec}/`, n: name, a: alt, t: text, i: has(f) ? f : '' }); };
  const tile = (sec, x, R, rel) => ({
    href: `${rel}${x.id}/`, key: `${nm(x.name, l)} ${x.name[1 - li(l)]} ${x.id}`.toLowerCase(), title: nm(x.name, l), pic: pic(x, R), desc: x.desc ? nm(x.desc, l) : unref(plain(C[sec].by[x.id] || ''), l),
    small: x.stat ? `${x.stat.mag} ${u.rounds}` : x.kg ? kg(x.kg, l) : '',
  });

  // 首頁：遊戲實景的大圖 + 搜尋、每一區、K 城、新手、世界觀、最新版本
  const cnt = (s) => (list[s] ? list[s].length : DOCS[s] ? Object.keys(DOCS[s]).length : s === 'history' ? Object.keys(HIST).length : 0);
  const doc = (K, g, R) => ({ href: `${K}/${g}/`, title: C[K][g].title, pic: pic({ img: DOCS[K][g] }, R), desc: unref(plain(C[K][g].body), l) });
  put({
    l, at: '', home: true, title: u.wiki, desc: l === 'zh' ? 'Ketchup and Doll 的 Wiki：地圖、情境、武器、載具、玩法、世界觀與版本歷史。' : 'Maps, scenarios, weapons, vehicles, guides, lore and version history for Ketchup and Doll.',
    body: (R) => { const im = (f) => `${R}assets/img/${f}.webp`; return `<main id="main">
<section class="hero"><div class="sl">${HERO.map((m, i) => `<img${i ? ` data-src="${im(`maps/big/${m}`)}"` : ` class="on" src="${im(`maps/big/${m}`)}" fetchpriority="high"`} alt="" width="1600" height="1000" data-h="${G.maps.some((x) => x.id === m) ? 'maps' : 'scen'}/${m}/" data-n="${esc(nameOf(G.maps.some((x) => x.id === m) ? 'maps' : 'scen', m, l))}">`).join('')}</div>
<div class="wrap"><h1><img src="${im('ui/logo')}" alt="Ketchup and Doll" width="1400" height="646"><span>Wiki</span></h1>
<div class="hb"><p>${u.tag}</p><button type="button" data-search><span>${u.ask}</span><kbd>/</kbd></button>
<p class="pop">${u.pop}${['maps/ktown', 'scen/mattle', 'weapons/ak', 'guide/circuit', 'lore/eggs'].map((k) => `<a href="${k}/">${esc(nameOf(...k.split('/'), l))}</a>`).join('')}</p></div></div>
<a class="cap" href="maps/ktown/">${esc(nameOf('maps', 'ktown', l))}</a><div class="dots" hidden>${HERO.map((m, i) => `<button type="button"${i ? '' : ' class="on"'} aria-label="${i + 1}"></button>`).join('')}</div></section>
<div class="wrap">
<section class="gp secs"><div class="grid four">${['maps', 'scen', 'weapons', 'vehicles'].map((s) => card({ href: `${s}/`, title: u[s], small: `${cnt(s)}`, pic: `<img src="${im(COVER[s])}" alt="" width="960" height="600">`, desc: LINE[l][s] })).join('')}</div>
<div class="mini">${['attachments', 'tools', 'items', 'weather', 'guide', 'lore', 'events', 'supporter', 'controls', 'history'].map((s) => thumb(`${s}/`, `<img src="${im(COVER[s])}" alt="" width="160" height="100" loading="lazy">`, u[s], LINE[l][s])).join('')}</div></section>
<section class="gp tour"><a class="ph" href="maps/ktown/"><img src="${im('maps/top/ktown')}" alt="${esc(nameOf('maps', 'ktown', l))}" width="1142" height="1400" loading="lazy">${PL.maps.ktown.pins.map((p) => `<i style="left:${((p[0] + 540) / 1060 * 100).toFixed(1)}%;top:${((p[1] + 540) / 1300 * 100).toFixed(1)}%"></i>`).join('')}</a>
<div><h2>${u.ktt}</h2><p>${u.ktx.replace('{n}', PL.maps.ktown.pins.length)}</p><div class="grid">${['places/kt_beach', 'places/kt_crater', 'places/airport', 'places/kt_harbor'].map((f) => { const p = PL.maps.ktown.pins.find((x) => x[6] === f); return card({ href: `maps/ktown/#${PL.maps.ktown.pins.indexOf(p) + 1}`, title: p[2 + li(l)], pic: `<img src="${im(f)}" alt="" width="960" height="600" loading="lazy">` }); }).join('')}</div><a class="btn go" href="maps/ktown/">${u.ktb}</a></div></section>
<section class="gp"><h2>${u.newt}</h2><div class="grid four">${['start', 'body', 'firstaid', 'multiplayer'].map((g) => card(doc('guide', g, R))).join('')}</div></section>
<section class="gp"><h2>${u.loret}</h2><div class="grid lg">${['offshore', 'uma', 'hospital'].map((g) => card(doc('lore', g, R))).join('')}</div></section>
<section class="gp vers"><a class="ph" href="history/${G.version}/"><img src="${im(`history/${G.version}`)}" alt="" width="1280" height="720" loading="lazy"></a><div><h2>${u.vert.replace('{v}', G.version)}</h2><ul>${highs(G.version, l).slice(0, 8).map((n) => `<li>${esc(n)}</li>`).join('')}</ul><a class="btn" href="history/${G.version}/">${u.verb}</a></div></section>
</div></main>`; },
  });

  // Tier list：排名頁 + 分類頁上的按鈕
  const tierAct = (sec, R) => (TIERS.includes(sec) ? `<a class="btn tl-b" href="${R}${l}/${sec}/tier/">${u.tier.name}</a>` : ''), tierOf = (o) => (TIERS.includes(o.sec) ? o : null);
  for (const sec of TIERS) {
    const title = u.tier.title.replace('{s}', NAV[l][sec]), at = `${sec}/tier/`;
    put({ l, at, sec, title, desc: u.tier.all.replace('{s}', l === 'zh' ? NAV[l][sec] : NAV[l][sec].toLowerCase()), js: ['tier.js'], body: (R) => tierPage(l, R, sec, title) });
    ix.push({ s: sec, u: at, n: title, a: UI[l === 'zh' ? 'en' : 'zh'].tier.title.replace('{s}', NAV[l === 'zh' ? 'en' : 'zh'][sec]), t: 'tier list ranking 排名', i: has(`img/${COVER[sec]}.webp`) ? `img/${COVER[sec]}.webp` : '' });
  }

  // 照片格子的那幾區
  for (const sec of Object.keys(list)) {
    const L = list[sec], cats = [...new Set(L.map((x) => x.grp || ''))];
    const ctx = (R, w) => ctxOf(l, R, `content/${l}/${w}`);
    put({
      l, at: `${sec}/`, sec, title: u[sec], desc: unref(plain(C[sec].intro), l), tier: tierOf({ sec }),
      body: (R) => index(l, R, { sec, title: u[sec], intro: md(C[sec].intro, ctx(R, `${sec}.md`)), big: ['maps', 'scen', 'weather', 'vehicles'].includes(sec), act: tierAct(sec, R),
        groups: cats.map((c) => ({ name: c ? grpName(sec, c, l) : '', list: L.filter((x) => (x.grp || '') === c).map((x) => { const t = tile(sec, x, R, ''); return ['maps', 'scen', 'weather', 'vehicles'].includes(sec) ? t : { ...t, desc: '' }; }) })),
        tools: sec === 'weapons' ? `<button type="button" class="btn" data-wheel>${u.wheel}<kbd>Q</kbd></button>` : '',
        after: sec === 'weapons' ? `<section class="xt"><h2>${u.attachments}</h2><div class="rg">${list.attachments.map((x) => thumb(`${R}${l}/attachments/${x.id}/`, pic(x, R), nm(x.name, l), grpName('attachments', x.grp, l))).join('')}</div><a class="btn" href="${R}${l}/attachments/">${u.attall}</a></section>` : '' }),
    });
    add(sec, '', u[sec], UI[l === 'zh' ? 'en' : 'zh'][sec], '');
    L.forEach((x, i) => {
      const at = `${sec}/${x.id}/`, src = C[sec].by[x.id] || '', title = nm(x.name, l), lead = x.desc ? nm(x.desc, l) : '';
      add(sec, x.id, title, x.name[1 - li(l)], `${lead} ${(x.vars || []).map((v) => nm(v.name, l)).join(' ')}`.trim());
      put({
        l, at, sec, title, desc: lead || unref(plain(src), l), tier: tierOf({ sec, id: x.id, name: title }),
        body: (R) => {
          let h = md(src.replace(/^### /gm, '## '), ctx(R, `${sec}.md#${x.id}`));
          if (x.stat && x.bal) h += `<h2>${chartTitle(l)}</h2>${gunCharts(x, G.weapons, l, (w) => nm(w.name, l))}<p><a href="${R}${l}/guide/ballistics/">${compareTitle(l)}</a></p>`;
          if (x.stat && x.bal) h += `<h2>${u.after}</h2>${gunMore(x, PEN, l, wN(l))}<p><a href="${R}${l}/guide/ballistics/">${esc(nameOf('guide', 'ballistics', l))}</a></p>`;
          if (sec === 'weapons' && TNT[x.id]) h += `<h2>${l === 'zh' ? '爆炸壓力' : 'Blast pressure'}</h2>${blastChart(l, TNT[x.id].map(([n, k, c]) => [n[li(l)], k, c]), 15)}`;
          if (sec === 'vehicles' && x.spd) { const B = (t, f, s) => bars(t, u.cmpN, [...G.vehicles].filter((v) => f(v)).sort((a, b) => f(b) - f(a)).map((v) => ({ href: `../${v.id}/`, n: nm(v.name, l), v: f(v), txt: s(f(v)), on: v.id === x.id }))); h += `<h2>${u.cmp}</h2><div class="charts">${B(u.cmpS, (v) => v.spd.kmh, String)}${B(u.cmpM, (v) => v.kg / 1000, (n) => (n < 1 ? n.toFixed(2) : n.toFixed(1)))}</div>`; }
          if (sec === 'attachments') { const c = attCharts(x, G.weapons, l, wN(l), wH(l, R)); if (c) h += `<h2>${u.diff}</h2>${c}`; }
          if (sec === 'items') { const c = itemMore(x, G.weapons, l, wN(l), wH(l, R), (k) => nm(G.fx[k], l) || k); if (c) h += `<h2>${u.brk}</h2>${c}`; }
          if (x.vars?.length) h += `<h2>${u.kinds}</h2>${cards(x.vars, l)}`;
          const AT = Object.entries(x.att || {}).filter(([, A]) => A.some((a) => !STOCK.includes(a)));
          for (const [k, A] of AT) { if (k === AT[0][0]) h += `<h2>${u.att}</h2>`; h += `<h3>${esc(nm(G.slots[k], l))}</h3><div class="rg">${A.map((a) => list.attachments.find((y) => y.id === a)).filter(Boolean).map((y) => thumb(`${R}${l}/attachments/${y.id}/`, pic(y, R), nm(y.name, l), x.stat && y.eff.cap ? `${y.eff.cap[x.id]} ${u.rounds}` : '')).join('')}</div>`; }
          if (x.kits?.length && x.kits.some((k) => k.name)) h += `<h2>${u.kits}</h2>${cards(x.kits, l)}`;
          if (x.id === 'sedan') h += `<h2>${u.gear}</h2>${cards(G.gear, l)}<h2>${u.wheels}</h2>${cards(G.wheels, l)}`;
          if (x.drive) h += `<h2>${u.drive}</h2>${keys(nm(x.drive, l), l)}`;
          const near = L.filter((y) => y !== x && (!x.sub || (y.sub === x.sub && y.grp === x.grp))).sort((a, b) => (b.grp === x.grp) - (a.grp === x.grp));
          const B = has(`img/maps/big/${x.id}.webp`) && (sec === 'maps' || sec === 'scen') ? `<img src="${R}assets/img/maps/big/${x.id}.webp" alt="" width="1600" height="1000" fetchpriority="high">` : '', I = sec === 'maps' && PL.info[x.id], lk = (s, id) => `<a href="${R}${l}/${s}/${id}/">${esc(nameOf(s, id, l))}</a>`, J = l === 'zh' ? '、' : ', ';
          const facts = I ? [[u.type, esc(nm(I.type, l))], I.cars.length && [u.parked, I.cars.map((v) => lk('vehicles', v)).join(J)], I.go.length && [u.go, I.go.map((g) => `${lk('maps', g[0])}<small>${esc(g[1 + li(l)])}</small>`).join('')], G.allow[x.id]?.length && [u.wx, G.allow[x.id].map((d) => lk('weather', d)).join(J)]].filter(Boolean) : sec === 'attachments' ? attFacts(x, l, R) : sec === 'items' ? itemFacts(x, l) : [];
          return entry(l, R, { sec, key: `${sec}/${x.id}`, big: B, facts, img: pic(x, R, false), title, lead, html: h, spec: specs(sec, x, l), edit: editUrl(`content/${l}/${sec}.md`),
            same: [...new Set([...near, ...L.filter((y) => y !== x && y.grp === x.grp)])].slice(0, 6).map((y) => ({ href: `../${y.id}/`, title: nm(y.name, l), pic: pic(y, R) })),
            prev: L[i - 1] && { id: L[i - 1].id, title: nm(L[i - 1].name, l) }, next: L[i + 1] && { id: L[i + 1].id, title: nm(L[i + 1].name, l) } });
        },
      });
    });
  }

  // 玩法、世界觀
  for (const K of Object.keys(DOCS)) {
  const IM = DOCS[K], GL = Object.keys(IM);
  put({
    l, at: `${K}/`, sec: K, title: u[K], desc: unref(plain(C[K][GL[0]].body), l),
    body: (R) => index(l, R, { sec: K, title: u[K], intro: '', big: true, groups: [{ list: GL.map((g) => ({ ...doc(K, g, R), href: `${g}/`, key: C[K][g].title.toLowerCase() })) }] }),
  });
  add(K, '', u[K], UI[l === 'zh' ? 'en' : 'zh'][K], '');
  GL.forEach((g, i) => {
    const D = C[K][g];
    add(K, g, D.title, content[l === 'zh' ? 'en' : 'zh'][K][g].title, unref(D.body, l).replace(/[#*`|>!]|\{\{\w+\}\}|::clip \S+|\([\w./-]+webp\)/g, ' ').replace(/\s+/g, ' ').slice(0, 1500));
    put({
      l, at: `${K}/${g}/`, sec: K, title: D.title, desc: unref(plain(D.body), l),
      body: (R) => entry(l, R, { sec: K, key: `${K}/${g}`, big: D.body.includes(IM[g].replace('clips/', '::clip ')) ? '' : pic({ img: has(`img/maps/big/${IM[g].slice(5)}.webp`) ? `maps/big/${IM[g].slice(5)}` : IM[g] }, R, false), title: D.title, html: md(D.body, ctxOf(l, R, `content/${l}/${K}/${g}.md`)), edit: editUrl(`content/${l}/${K}/${g}.md`),
        same: GL.filter((y) => y !== g).slice(0, 6).map((y) => ({ href: `../${y}/`, title: C[K][y].title, pic: pic({ img: IM[y] }, R) })),
        prev: GL[i - 1] && { id: GL[i - 1], title: C[K][GL[i - 1]].title }, next: GL[i + 1] && { id: GL[i + 1], title: C[K][GL[i + 1]].title } }),
    });
  });
  }

  // 操作
  add('controls', '', u.controls, UI[l === 'zh' ? 'en' : 'zh'].controls, '');
  put({
    l, at: 'controls/', sec: 'controls', title: u.controls, desc: u.controls,
    body: (R) => `<main id="main" class="wrap">${crumb(l, R, '', u.controls)}<div class="hd"><h1>${u.controls}</h1></div><div class="ctl">
<section><h2>${u.main}</h2>${keys(nm(G.controls.main, l), l)}</section>
${['heist', 'sewer', 'conquest', 'mattle'].map((k) => `<section><h2><a href="../scen/${k}/">${esc(nameOf('scen', k, l))}</a></h2>${keys(nm(G.controls[k], l), l)}</section>`).join('\n')}
${G.vehicles.filter((v) => v.drive).map((v) => `<section><h2><a href="../vehicles/${v.id}/">${esc(nm(v.name, l))}</a></h2>${keys(nm(v.drive, l), l)}</section>`).join('\n')}
</div></main>`,
  });

  // 版本歷史
  const VL = Object.keys(HIST), first = (v) => { const n = G.notes[v]?.[l]; return n ? (HIST[v].clips?.length > 2 ? highs(v, l) : n.map((x) => x[0])).slice(0, 10).join(l === 'zh' ? '、' : ', ') : HIST[v].note ? HIST[v].note[li(l)] : u.noNotes; };
  add('history', '', u.history, UI[l === 'zh' ? 'en' : 'zh'].history, '');
  put({
    l, at: 'history/', sec: 'history', title: u.history, desc: `${VL[VL.length - 1]} - ${VL[0]}`, tier: tierOf({ sec: 'history' }),
    body: (R) => `<main id="main" class="wrap">${crumb(l, R, '', u.history)}<div class="hd"><h1>${u.history}</h1>${tierAct('history', R)}</div><div class="tl">${VL.map((v) => `<a href="${v}/"><span class="ph">${pic({ img: `history/${v}` }, R)}</span><span><b>${v}${v === G.version ? `<small>${u.latest}</small>` : ''}</b><span>${esc(first(v))}</span></span></a>`).join('')}</div></main>`,
  });
  VL.forEach((v, i) => {
    const H = HIST[v], n = G.notes[v]?.[l];
    add('history', v, v, '', n ? n.flatMap((x) => [x[0], ...x[1]]).join(' ').slice(0, 6000) : '');
    put({
      l, at: `history/${v}/`, sec: 'history', title: v, desc: first(v), tier: tierOf({ sec: 'history', id: v, name: v }),
      body: (R) => {
        let h = H.note ? `<p>${esc(H.note[li(l)])}</p>` : '';
        if (H.clips?.length) h += `<h2>${u.clips}</h2><div class="shots n2">${H.clips.map((c) => { if (!has(`clips/${c[0]}.mp4`)) bad.push(`history.json：沒有短片 ${c[0]}`); return video(c[0], R, c[1 + li(l)]); }).join('')}</div>`;
        if (H.shots?.length) h += `<h2>${u.shots}</h2><div class="shots n2">${H.shots.map((c) => { if (!has(`img/history/${c[0]}.webp`)) bad.push(`history.json：沒有圖片 ${c[0]}`); return figure(`${R}assets/img/history/${c[0]}.webp`, c[1 + li(l)]); }).join('')}</div>`;
        if (n || !H.note) h += `<h2 id="notes">${u.notes}</h2>`;
        h += !n && H.note ? '' : n ? `<div class="log">${n.map(([t, L]) => `<section><h3>${esc(t)}</h3><ul>${L.map((s) => `<li${/^ {2}/.test(s) ? ' class="sub"' : ''}>${esc(s.trim())}</li>`).join('')}</ul></section>`).join('')}</div>` : `<p>${u.noNotes}</p>`;
        return entry(l, R, { sec: 'history', key: `history/${v}`, big: pic({ img: `history/${v}` }, R, false).replace('<img ', H.top ? '<img class="tp0" ' : '<img '), title: v, html: h, same: VL.filter((y) => y !== v).slice(Math.max(0, i - 3), Math.max(0, i - 3) + 6).map((y) => ({ href: `../${y}/`, title: y, pic: pic({ img: `history/${y}` }, R) })), prev: VL[i + 1] && { id: VL[i + 1], title: VL[i + 1] }, next: VL[i - 1] && { id: VL[i - 1], title: VL[i - 1] } });
      },
    });
  });

  // 投稿
  put({ l, at: 'contribute/', sec: 'contribute', title: u.contribute, desc: plain(C.contribute.replace(/^# .+\n/, '')), body: (R) => `<main id="main" class="wrap">${crumb(l, R, '', u.contribute)}<div class="hd"><h1>${u.contribute}</h1></div><article class="md">${md(C.contribute.replace(/^# .+\n/, '').replace(/\{repo\}/g, SITE.repo || 'OWNER/REPO').replace(/\{discord\}/g, SITE.discord).replace(/<!--repo-->([\s\S]*?)<!--\/repo-->/g, SITE.repo ? '$1' : ''), ctxOf(l, R, `content/${l}/contribute.md`))}</article></main>` });

  // 搜尋 + 輪盤用的資料
  const wh = [...['firearm', 'melee', 'thrown', 'tool', 'aid'].map((c) => ({ n: nm(G.cats[c].name, l), g: G.cats[c].grps.map((g) => ({ n: nm(g.name, l), i: G.weapons.filter((w) => w.cat === c && w.grp === g.id).map((w) => ({ n: nm(w.name, l), p: w.icon, z: w.nz ? 1 : 0, u: `${isTool(w) ? 'tools' : 'weapons'}/${w.id}/` })) })) })),
    { n: u.vehicles, g: [{ n: '', i: G.vehicles.map((v) => ({ n: nm(v.name, l), v: SHAPE.veh[v.id].svg.replace(/^<svg[^>]*>|<\/svg>$/g, ''), u: `vehicles/${v.id}/` })) }] }];
  write(`${l}/index.json`, JSON.stringify({ q: ix, w: wh, t: { sec: Object.fromEntries(SECS.map((s) => [s, u[s]])), none: u.none, hint: u.ask, close: u.close, search: u.search, wheel: u.wheel, wclick: u.wclick } }));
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
  // 支持者的東西只寫在自己的分區（導覽列、頁尾、連過去的連結不算）
  if (!/[\\/]supporter[\\/]/.test(f) && /支持者|supporter/i.test(s.replace(/<head>[\s\S]*?<\/head>|<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<a [^>]*supporter\/[^>]*>[\s\S]*?<\/a>/g, ''))) bad.push(`支持者的東西要寫在 supporter 分區：${f}`);
  if (/>undefined<|>null<|undefined /.test(s)) bad.push(`有 undefined / null：${f}`);
}
const stale = files.filter((f) => f.endsWith('.html') && fs.statSync(path.join(OUT, f)).mtimeMs < T0 - 2000);
if (stale.length) console.log(`site/ 裡有 ${stale.length} 頁是以前建的、現在沒有了（要清掉就自己刪 site/ 再建一次）：${stale.slice(0, 5).join('、')}`);
console.log(`${files.filter((x) => x.endsWith('.html')).length} 頁、${links} 個站內連結`);
if (bad.length) { console.error(`\n${bad.length} 個問題：\n` + [...new Set(bad)].slice(0, 60).join('\n')); process.exit(1); }
console.log('沒有問題');
