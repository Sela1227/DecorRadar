<div align="center">
  <img src="assets/sela.svg" width="120" alt="SELA"/>
  <h1>DecorRadar</h1>
  <p>Pikmin Bloom 飾品純點推算與探索工具</p>
</div>

---

## 簡介

DecorRadar（飾品純點雷達）是《Pikmin Bloom》玩家的非官方工具。它用開放地圖（OpenStreetMap）資料，依遊戲的純點判定規則**推算**全台各類飾品純點的可能位置，讓玩家依類別與地區瀏覽、規劃要去哪裡探索。

V0.1.0 為純靜態前端、零後端、零成本：地圖上的推算純點是事先用 OSM 資料跑出來的一份 JSON。社群回報、帳號同步、掉落統計等需要共享後端的功能，規劃在後續版本（接 Supabase）。

> 本工具與任天堂、Niantic 無任何官方關係。推算結果僅供探索參考，遊戲內實際純度以官方為準。

## 安裝

```bash
npm install
```

## 啟動（本機開發）

```bash
npm run dev
```

## 重新產生推算純點資料

地圖資料來自 OpenStreetMap，需在有網路的本機執行（查 Overpass API）：

```bash
npm run build:spots            # 跑全部預設地區
npm run build:spots taipei     # 只跑台北
```

產出會覆寫 `public/data/spots.json`。

## 打包（部署用）

```bash
npm run build                  # tsc 檢查 + vite build → dist/
```

部署版即 `dist/` 內容；備份版含完整 `src/`。

## 目錄結構

```
DecorRadar/
├── index.html               入口 HTML
├── src/                      前端原始碼（React + TypeScript）
│   ├── App.tsx               主畫面
│   ├── components/           地圖、篩選、詳情元件
│   ├── data/                 類別定義 + OSM 標籤對照（推算邏輯）
│   └── lib/                  地理計算與資料載入
├── public/                   靜態資產
│   ├── data/spots.json       推算純點資料（由 build:spots 產生）
│   ├── favicon/              SELA favicon 套組
│   ├── manifest.webmanifest  PWA 設定
│   └── sw.js                 Service Worker
├── scripts/build-spots.mjs   OSM → spots.json 產生器
├── assets/sela.svg           SELA 品牌標識
├── CLAUDE.md                 給下次 Claude 的工作上下文
└── .gitignore
```

## 版本

V0.1.0

---

> Made by **SELA** · V0.1.0
