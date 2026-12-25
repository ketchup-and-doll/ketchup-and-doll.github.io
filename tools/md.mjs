/**
 * 小型 Markdown → HTML（只做 Wiki 用得到的）
 * ---------------------------------------------------------------
 * 支援：## / ### 標題、- 清單、1. 清單、表格、> 引言、**粗體**、`按鍵`、[字](網址)、[[weapons/ak]]、![說明](places/x.webp)、::clip 名稱、{{circuit}}、{{map ktown}}
 * 原始 HTML 一律跳脫、連結只收 http(s) 和站內、圖片只收 assets/img 裡有的檔案 → 別人投稿的內容塞不進程式或外部圖片。
 */
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** ctx：{ link(target) → { href, name }、img(src, alt) → html、clip(name) → html、block(name) → html、bad(訊息) } */
export function md(src, ctx) {
  const inline = (s) => {
    const keep = [], put = (h) => `\u0001${keep.push(h) - 1}\u0001`;
    s = s.replace(/`([^`]+)`/g, (_, k) => put(`<kbd>${esc(k)}</kbd>`));
    s = s.replace(/\[\[([\w/.-]+)(?:\|([^\]]+))?\]\]/g, (_, to, label) => {
      const L = ctx.link(to);
      if (!L) { ctx.bad(`找不到 [[${to}]]`); return put(esc(label || to)); }
      return put(`<a href="${esc(L.href)}">${esc(label || L.name)}</a>`);
    });
    s = s.replace(/([\u4e00-\u9fff])(\u0001(\d+)\u0001)/g, (m, c, k, i) => (/^<a[^>]*>[\w]/.test(keep[+i]) ? `${c} ${k}` : m));   // 中文後面接「K 城」這種英文開頭的名稱：空一格
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      if (!/^https?:\/\//.test(url)) { ctx.bad(`連結只能是 http(s)：${url}`); return put(esc(label)); }
      return put(`<a href="${esc(url)}" rel="noopener nofollow">${esc(label)}</a>`);
    });
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\u0001(\d+)\u0001/g, (_, i) => keep[+i]);
  };
  const L = src.replace(/\r/g, '').split('\n'), out = [];
  const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim()));
  for (let i = 0; i < L.length; i++) {
    const s = L[i];
    if (!s.trim()) continue;
    let m;
    if ((m = s.match(/^(#{2,4}) (.+)/))) { const n = m[1].length; out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
    if ((m = s.match(/^::clip ([\w-]+)$/))) { out.push(ctx.clip(m[1])); continue; }
    if ((m = s.match(/^\{\{(\w+)(?: ([\w-]+))?\}\}$/))) { out.push(ctx.block(m[1], m[2])); continue; }
    if (/^!\[/.test(s)) {
      const G = [];
      for (; i < L.length && (m = L[i].match(/^!\[([^\]]*)\]\(([^)]+)\)$/)); i++) G.push(ctx.img(m[2], m[1]));
      i--;
      if (!G.length) { ctx.bad(`圖片寫法看不懂：${s}`); i++; continue; }
      out.push(`<div class="shots n${G.length > 6 ? 4 : G.length % 3 === 0 ? 3 : Math.min(G.length, 2)}">${G.join('')}</div>`);
      continue;
    }
    if (/^\|/.test(s) && /^\|[\s:|-]+\|$/.test(L[i + 1] || '')) {
      const head = cells(s), rows = [];
      for (i += 2; i < L.length && /^\|/.test(L[i]); i++) rows.push(cells(L[i]));
      i--;
      out.push(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^(-|\d+\.) /.test(s)) {
      const ol = /^\d/.test(s), re = ol ? /^\d+\. (.+)/ : /^- (.+)/, li = [];
      for (; i < L.length && (m = L[i].match(re)); i++) li.push(`<li>${inline(m[1])}</li>`);
      i--;
      out.push(ol ? `<ol>${li.join('')}</ol>` : `<ul>${li.join('')}</ul>`);
      continue;
    }
    if (/^> /.test(s)) { out.push(`<p class="note">${inline(s.slice(2))}</p>`); continue; }
    const P = [s];
    while (L[i + 1]?.trim() && !/^(#{2,4} |- |\d+\. |> |\||!\[|::|\{\{)/.test(L[i + 1])) P.push(L[++i]);
    out.push(`<p>${P.map(inline).join(' ')}</p>`);
  }
  return out.join('\n');
}

/** 一個分類一個檔案：開頭的介紹 + 每個 ## id 一段 */
export function split(src) {
  const [intro, ...R] = src.split(/^## /m), by = {};
  for (const r of R) { const n = r.indexOf('\n'); by[r.slice(0, n < 0 ? undefined : n).trim()] = n < 0 ? '' : r.slice(n + 1).trim(); }
  return { intro: intro.trim(), by };
}
