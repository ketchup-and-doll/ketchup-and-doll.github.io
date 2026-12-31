# Ketchup and Doll Wiki

https://ketchup-and-doll.github.io

遊戲的中英雙語 Wiki。純靜態網頁，沒有伺服器、沒有資料庫、不用裝套件（只要 Node 20 以上）。
這個資料夾裡沒有遊戲原始碼，只有文字、圖片和從遊戲抓出來的名稱 / 數值。

```
node build.mjs     建站（輸出到 site/），順便檢查壞連結、缺圖、中英文有沒有對上
node serve.mjs     本機看：http://localhost:8090
```

## 改內容

| 要改什麼 | 改哪裡 |
|---|---|
| 地圖、情境、武器、道具、載具、物品、天氣的說明 | `content/zh/*.md`、`content/en/*.md`，每個 `## id` 一段 |
| 配件 | `content/zh/attachments.md`、`content/en/attachments.md`，照片在 `assets/img/attachments/`（`id-old.webp` = 以前的樣子）。效果的數字由 `tools/pull.mjs` 從遊戲算，哪一版加入寫在 `build.mjs` 的 `SINCE` |
| Tier list | 不用改，照上面的條目自動產生。哪幾區可以排：`build.mjs` 的 `TIERS`；互動在 `assets/tier.js`，排名只存在看的人的瀏覽器裡 |
| 玩法頁 | `content/zh/guide/*.md`、`content/en/guide/*.md` |
| 世界觀、彩蛋 | `content/zh/lore/*.md`、`content/en/lore/*.md`（圖在 `assets/img/lore/`；施工現場圖集在 `lore/wip/`，「身體與傷勢」拖線比較的圖在 `assets/img/guide/anat/部位-版本.webp`，部位和版本的清單是 `build.mjs` 的 `ANAT`）|
| 活動 | `content/zh/events/*.md`、`content/en/events/*.md`，圖在 `assets/img/events/`。新活動要加進 `build.mjs` 的 `EVENTS`（照時間排）。不要寫出禮物碼或序號 |
| 槍的圖表 | `tools/charts.mjs`（數字由 `tools/pull.mjs` 從遊戲抓，不用手改）|
| 互動地圖的地點（編號、說明、照片） | `data/places.json`，俯視圖在 `assets/img/maps/top/` |
| 版本歷史的圖、短片 | `data/history.json` + `assets/img/history/`、`assets/clips/` |
| 名稱、武器數值、更新日誌、按鍵 | 不用改，從遊戲抓 |

寫法：`` `Q` `` = 按鍵、`[[weapons/ak]]` = 站內連結、`![說明](places/police.webp)` = 圖片、`::clip 033-mattle` = 短片。
原始 HTML 會被當成普通文字，圖片只能用這裡面的檔案，所以投稿塞不進程式。

## 遊戲出新版

1. `node tools/pull.mjs`（預設讀隔壁的 `../ketchup_and_doll`，只讀不寫）
2. `data/history.json` 最上面加新版本，封面放 `assets/img/history/版本.webp`（沒有更新日誌的舊版可以用 `note` 寫一段介紹，`top` = 橫幅從圖片最上面開始切）
3. 新武器 / 新地圖：把 id 加進 `tools/pull.mjs` 開頭的白名單，再到 `content/` 寫說明。沒列到的不會出現（彩蛋、還沒上市的東西就是靠這個擋掉）。支持者的東西只寫在 `content/<語言>/supporter/`，寫到別頁建置會報錯
4. `node build.mjs`

## 上線之後怎麼審批

- 別人只能送 Pull Request，按下合併的人只有庫的擁有者。沒有合併 = 網站不會變。
- `main` 有保護規則：一定要走 Pull Request、一定要 `CODEOWNERS` 同意、`check` 要通過。組織管理員可以直接推，不用審自己。
- 合併之後 GitHub 會自己建站發布，大約一兩分鐘。
- `data/site.json` 的 `repo` 填「帳號/庫名」，每一頁就會出現「編輯這一頁」。
