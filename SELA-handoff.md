# SELA-handoff.md — DecorRadar V0.1.0

> 觸發鐵律 #0：本版累積 ≥ 2 條新技術選型決策（MapLibre/OpenFreeMap 地圖棧、OSM→靜態 JSON 推算架構），且發現可回流 Kit 的設計模式。

---

## 〇、專案速覽

- **是什麼：** Pikmin Bloom 玩家工具，用 OSM 推算飾品純點位置供玩家探索。
- **技術棧：** Vite + React + TS（strict）純靜態 PWA、MapLibre GL、OpenFreeMap 圖磚、無後端。
- **三層歸屬：** 分享給人用（社群工具）。
- **目前狀態：** V0.1.0 可運作，地圖 + 推算純點 + 篩選 + 定位。

---

## 一、用 Kit 的整體感受

**預期外的順利：** React PWA 路徑的種子坑（#7 build 擋型別、#13 SW 只快取 GET、#14 版本同步、#39 相對 base）直接套用，一次到位、沒回頭踩。雙版本交付規則（SPEC §12）對「本地 build 的 React」定義清楚，照做即可。

**預期外的卡住：** 無重大卡點。唯一小插曲：Vite 預設 scaffold 的 `tsconfig.node.json` composite + `noEmit` 衝突（TS6310），收斂成單一 tsconfig 解決——這偏 Vite 自身坑，未必值得進 Kit（見第二節評估）。

**整體評價：** Kit 對「React PWA」雖無 reference 資料夾，但 tech-stack-lessons 3.1/3.2 的坑清單已足夠引導。本專案可作為未來萃取 `reference-react-pwa/` 的素材。

---

## 一.5、新 stack 首遇報告

**A. MapLibre GL（Kit 從未用過的地圖框架）**
- 用途：向量地圖渲染、點位圖層。
- 關鍵心得：大量點位**用 GeoJSON source + circle layer**，不要用 DOM Marker（效能差）；篩選用 `source.setData()` 換資料即可，不動 DOM。
- 地圖樣式用 `style: <URL>` 指向圖磚商的 style JSON。

**B. OpenFreeMap（免費圖磚來源）**
- `https://tiles.openfreemap.org/styles/liberty`，免 API key、免費、無流量計費——零成本專案首選。
- 圖磚是外部 origin，務必讓 SW 放行（已對應 Kit #13）。

---

## 二、發現的「跨專案通用坑」（建議進 Kit）

> 提案前已 grep `conventions/`：SW(#13)、版本同步(#14)、子路徑(#39) 皆已存在，**不重複提案**。

本版沒有「Kit 沒有、且已被驗證」的全新坑。`tsconfig.node.json` composite/noEmit 衝突屬 Vite scaffold 特性，證據僅一例，列入「等更多證據」即可，先不進 Kit。

---

## 三、發現的「跨專案設計模式」（建議進 sela-philosophy / 規範）

**1. 零成本地圖棧：MapLibre + OpenFreeMap**
任何要顯示地圖的零成本專案都適用。建議在 `tech-stack-lessons.md` 新增「地圖」章，記錄 MapLibre + OpenFreeMap 組合、GeoJSON-layer 而非 DOM-marker 的效能守則、SW 放行外部圖磚。

**2. 「外部開放資料 → build 時抓 → 靜態 JSON → 前端零 API」模式**
本專案把 OSM/Overpass 資料在 build 階段跑成 `spots.json`，前端純讀靜態檔，達成零後端零成本。此模式可推廣到任何「資料更新頻率低、可預先產生」的情境（如健保藥物速查也屬同類）。建議寫進 sela-philosophy 的「零成本優先」延伸，或 tech-stack-lessons 新章。

---

## 四、Kit 該瘦身或調整的地方

- `claude-init.md` 四章列 `reference-react-pwa/` 為「待」。本專案結構（Vite+React+TS strict、SW 三件套、相對 base、雙版本）可作為其萃取來源，建議列為候選。

---

## 五、留在這個專案、不要回流 Kit 的東西

- **飾品類別 ↔ OSM 標籤對照表**（`osmTagMapping.ts`）：純屬 Pikmin Bloom 領域知識，無跨專案價值。
- **OpenFreeMap 的 style URL、台灣各縣市 bbox**：本專案特定。
- **葉綠配色主題**：本專案向性選擇。

---

## 六、Kit Claude 的建議行動清單

**建議升 Kit 版本：** 小幅（b 或 c）——新增「地圖棧」與「開放資料→靜態 JSON」兩條設計模式。

**必做：** 無（不涉及 Kit 鐵律）。

**暫緩：** `tsconfig.node.json` composite 衝突——再遇 1-2 次同類再決定是否進坑庫。

**不做：** 不為本專案改 Kit 既有坑（#13/#14/#39 描述已足夠）。

---

## 七、最後備註

DecorRadar 是 Kit 首個「地圖 + 開放資料」類專案，也是首個明確走「零成本優先」決策樹到底的案例。等 V0.2.0 接上 Supabase 後，會有「Supabase 首遇報告」可再回流（屆時補新 stack 報告）。
