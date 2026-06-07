# CLAUDE.md — DecorRadar

> **這份是給下次 Claude 看的工作上下文，不是文件。**
> 判斷標準：下次 Claude 讀完能不能直接動手。
> 每升一版至少更新三處：踩過的坑、版本歷程、下版候選工作。

---

## 〇、當前狀態

- **版本：** V0.1.0
- **狀態：** 初版可運作（純靜態、零後端）
- **一句話定位：** Pikmin Bloom 玩家工具，用 OSM 資料推算飾品純點位置、依類別與地區瀏覽、帶玩家去現場探索。
- **技術棧：** Node 20 + Vite 5 + React 18 + TypeScript（strict）；地圖 MapLibre GL；圖磚 OpenFreeMap；無後端。
- **入口點：** `src/main.tsx` → `src/App.tsx`

---

## 一、技術棧決策（為什麼這樣選）

| 選擇 | 替代品 | 選這個的理由 |
|------|--------|------------|
| React + Vite PWA（純靜態） | Next.js SSR | 需求是「零成本 + 手機優先」；純靜態可免費部署到 Pages，且是 SELA 驗證過的棧。SSR 的 SEO 優勢 V0.1.0 先不追。 |
| MapLibre GL | Leaflet / Google Maps | 開源、向量圖、可自訂；Google Maps 要錢。 |
| OpenFreeMap 圖磚 | MapTiler / 自架圖磚 | 完全免費、免 API key，最符合零成本。 |
| OSM → 靜態 JSON 推算 | 即時呼叫 Overpass | 即時呼叫有流量限制又慢；build 時跑一次、產靜態 JSON，前端零 API 成本。 |
| 後端延後（V0.2.0 接 Supabase） | 一開始就上後端 | 社群共享資料才需要後端；V0.1.0 用推算資料即可解冷啟動，先不引入新棧。 |

> 改技術棧 = 大版本升級。接 Supabase（V0.2.0）屬重大變更，屆時於「八、升版必讀」開 ⚠ 章節。

---

## 二、業務對映表

（V0.1.0 暫無 — 結構單純，類別與標籤對照已集中在 `src/data/`。出現「同概念散在 3+ 檔」時再立表。）

---

## 三、關鍵檔案路徑

| 想改什麼 | 動哪些檔 |
|---------|---------|
| 飾品類別（名稱／emoji／分組／顏色） | `src/data/decorCategories.ts` |
| 推算邏輯（哪個 OSM 標籤 → 哪個類別） | `src/data/osmTagMapping.ts` **＋** `scripts/build-spots.mjs` 內的 `OSM_TAG_MAPPING`（兩處要同步） |
| 地圖樣式／標記呈現 | `src/components/MapView.tsx`（`MAP_STYLE`、circle layer paint） |
| 篩選 UI | `src/components/CategoryFilter.tsx` |
| 純點詳情卡 | `src/components/SpotDetail.tsx` |
| 配色主題 | `src/styles.css` 開頭 `:root` CSS 變數 |
| 推算資料來源範圍（地區 bbox） | `scripts/build-spots.mjs` 的 `REGIONS` |
| 版本號 | `src/types.ts` 的 `VERSION`、`package.json`、`public/sw.js` 的 `CACHE_VERSION`（三處同步） |

---

## 四、踩過的坑（編號累積，永不重排）

> 三段式：症狀 → 原因 → 做法。以下為依技術棧（React PWA + 地圖）從 Kit 坑庫預埋的**種子坑**，已在 V0.1.0 預防；真正踩到專屬新坑時從 #1 / P1 起編。

**[Kit #7] source TS error 卻能 build 出 dist**
- 症狀：型別錯誤卻仍 build 成功，錯誤帶進部署版
- 原因：`vite build` 預設不擋 TS error
- 做法：`package.json` 的 build script 為 `tsc --noEmit && vite build`，型別不過就不 build

**[Kit #13] Service Worker 攔截非 GET / 外部請求失敗**
- 症狀：SW 嘗試快取 POST 或第三方請求 → TypeError
- 原因：fetch handler 未排除非 GET 與外部域名
- 做法：`public/sw.js` 第一道排除非 GET、第二道放行外部域名（地圖圖磚 origin 不同，直接走網路不進快取）

**[Kit #14] SW 版本號跨檔不同步**
- 症狀：改了 app 但使用者拿到舊快取
- 原因：`CACHE_VERSION` 未隨版本更新
- 做法：升版時同步改 `public/sw.js` 的 `CACHE_VERSION`（見第三章版本三處同步）

**[Kit #39] 子路徑部署絕對路徑壞掉**
- 症狀：部署到 GitHub Pages 子路徑時資產 404
- 原因：絕對路徑 `/` 在子路徑解析錯誤
- 做法：`vite.config.ts` 設 `base: "./"`，favicon／manifest／SW 全用相對路徑

**[P1] 推算資料量大時的地圖效能**
- 症狀：純點上千時若用 DOM marker 會卡頓
- 原因：每個點一個 DOM 節點，重繪昂貴
- 做法：用 MapLibre GeoJSON source + circle layer 渲染（已實作），篩選用 `setData` 換資料，不動 DOM

---

## 五、煙霧測試（可貼上執行）

> 每次升版前必跑，打包成 zip 前必須全綠。

```bash
# 型別檢查（必須無輸出）
npx tsc --noEmit

# build 測試（通過才能打包）
npx vite build

# 找漏掉的 debug（應為空）
grep -rn "console.log\|TODO\|FIXME" src/ || true

# 啟動測試
npm run dev
# 預期：localhost 開啟，地圖載入、底部顯示「顯示 N 個推算純點」、篩選與點擊純點正常

# 推算資料產生器（需網路，選測）
npm run build:spots taipei
# 預期：log 印出台北純點數量、覆寫 public/data/spots.json
```

---

## 六、版本歷程（最近 6-10 版）

| 版本 | 重點 |
|------|------|
| V0.1.0 | 初版：純靜態 React PWA + MapLibre 地圖 + OSM 推算純點（含 build-spots 產生器）+ 類別/地區篩選 + 定位 |

---

## 七、下版候選工作（按優先序）

1. **跑 `build:spots` 產生全台真實推算資料** — 為什麼第 1：目前地圖只有 14 筆範例 landmark，這步讓地圖真正「滿」起來、是這個工具有沒有用的關鍵；且不用寫程式，SELA 在本機跑一行即可。
2. 接 Supabase（V0.2.0 大改版）：帳號登入、飾品圖鑑雲端同步 — 進入社群功能的地基。
3. 社群回報：貼 Google 地圖連結 → 解析座標 → 加為待審純點。
4. 「已驗證 vs 推算」雙狀態：玩家確認後升級，地圖區分顯示。
5. 掉落回報與統計：累積各純點實際掉落分佈。
6. 主動推播：靠近未收集類別純點時提醒（PWA push）。
7. SEO 補強：對純點頁做預渲染，補回純靜態相對 SSR 的弱項。

---

## 八、升版必讀（如有）

（V0.1.0 無。V0.2.0 接 Supabase 屬大改版，屆時於此開 ⚠ 章節列遷移步驟與環境變數。）

---

## 九、一句話總結

V0.1.0 起手：完成純靜態 React PWA 骨架、MapLibre 地圖、OSM 推算純點與 build-spots 產生器、類別/地區篩選與定位，SELA logo 與 favicon 已整合；下版第一優先是在本機跑 `build:spots` 把全台真實推算資料灌進來。
