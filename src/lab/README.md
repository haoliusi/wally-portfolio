# Hero lab（封存）

Hao's portfolio with Wally, an AI curator — **hero exploration**.
目前留下 3 個組合比較：**D2 · B1**、**D5 · A3**、**D5 · B1**。其他設計和動畫都移到「封存」，仍然可以打開。

## 在本機跑

```bash
npm install
mkdir -p fonts && cp ~/Library/Fonts/Allo-Medium.otf fonts/
npm run dev
```

打開終端機印出的網址（預設 http://localhost:5173）。

- **字體**：Allo 是商用字體，`fonts/` 已列在 `.gitignore`，不會進 repo。沒有字體檔也能跑，會退回 Inter → 系統字體。
- `npm run build` 會把字體打包進 `dist/`（也被 ignore），所以 **不要把 `dist/` 部署到公開網址**。
- 這一輪只在本機看，沒有部署 GitHub Pages。

## 網址

`#/lab/<設計>/<動畫>`，例如 `#/lab/d5/a3`（舊的 `#/d5/a3` 連結也能開）。打開 `#/lab` 會進到 `#/lab/d2/b1`。

| 精選（工具列第一排） | 網址 |
|---|---|
| D2 · Rich sentence × B1 逐詞淡入 | `#/lab/d2/b1` |
| D5 · Aura presence × A3 漸層掃過 | `#/lab/d5/a3` |
| D5 · Aura presence × B1 逐詞淡入 | `#/lab/d5/b1` |

**封存**：按工具列的「封存 ▾」會展開完整的「設計 × 動畫」切換（D1、D4，以及 A1／A2／B2／無動畫）。舊的分享連結都還能打開，打開封存的連結時會自動展開這一排。

| 設計 | Figma |
|---|---|
| `d1` | D1 · Optimized draft |
| `d2` | D2 · Rich sentence |
| `d4` | D4 · Card stage（Wally 遞出 profile card） |
| `d5` | D5 · Aura presence |

| 動畫 | 說明 |
|---|---|
| `none` | 無動畫，直接是 Figma 的樣子 |
| `a1` | Fill to ink · 逐字填色 |
| `a2` | Fill to ink · 逐詞填色（標點停頓） |
| `a3` | Fill to ink · 漸層從左往右掃過 |
| `b1` | Typing · 逐詞往上淡入 |
| `b2` | Typing · 逐字打字，有游標 |

## 操作

| 鍵 | 作用 |
|---|---|
| `1`–`3` | 切換 3 個精選組合 |
| `←` `→` | 在精選組合之間切換 |
| `R` | 重播 |
| `Esc` | 跳過（直接到最終狀態） |
| `H` | 隱藏／顯示工具列（看乾淨畫面或截圖用） |

- 動畫不會擋住任何東西：按鈕、tag、物件從第一幀就能點。訪客一按下或用 Tab 移到可互動元素，動畫就直接跳到最終狀態。
- 系統開了「減少動態效果」（`prefers-reduced-motion`）時，所有動畫直接顯示最終狀態。
- 這一輪所有 CTA 都還沒有目的地，點了只會出現「coming soon」提示。

## 動畫參數

### 調整面板（工具列 ⚙ 調整）

存在 localStorage，不放進網址。

| 參數 | 預設 | 範圍 | 影響 |
|---|---|---|---|
| 速度 | 1.00× | 0.25–3× | 所有動畫的節奏（不影響標點停頓） |
| 標點停頓 | 260ms | 0–1000ms | 句點／破折號停一整個單位，逗號約一半；B2 的逗號停 1×、句點停 1.5× |
| 淺灰深淺 | 84% | 60–96% | A 組「還沒填色」的灰（`hsl(45 5% L%)`） |

### 固定常數（`src/engine/timing.ts` 的 `T`，單位 ms，速度 1× 時）

| 常數 | 值 | 意思 |
|---|---|---|
| `lead` | 300 | 開始前的停頓 |
| `blockGap` | 1.2 × 標點停頓 | 換段落之間（例如 D1 的問候 → 句子、D4 的對白 → 卡片） |
| **A1** `step` / `fill` | 32 / 280 | 每個字母間隔／每個字母從灰到黑的時間 |
| **A2** `step` / `fill` | 120 / 460 | 每個詞間隔／每個詞填色的時間 |
| **A3** `pxPerMs` / `edge` / `lineGap` | 1.1 / 140px / 60 | 掃過速度（每 ms 1.1px）／柔和邊緣寬度／換行間隔。依實際排版量出每行位置，所以每一行都是等速掃過 |
| **B1** `step` / `rise` | 100 / 600 | 每個詞間隔／淡入加上移 0.28em 的時間 |
| **B2** `char` | 56 | 每個字的基本間隔 |
| **B2** `jitter` | ±30% | 每個字的隨機快慢；一個詞的第一個字稍慢，之後越打越順 |
| **B2** `space` | 1.1 × char | 詞與詞之間 |
| **B2** `beforeKey` | 0.3 × 標點停頓 | 打到重點詞前的「想一下」 |
| **B2** `hesitate` | 5% | 偶爾停頓 110–230ms 的機率 |
| accent `after` / `stagger` / `dur` | 120 / 90 / 520 | A 組填完後，tag 依序補上顏色、底色和 icon |

### 顏色規則（只用 Allo Medium 一個字重）

- 連接詞：灰色（`--c-connector`，D1/D2/D4 是 `#999`，D5 是 `#8c8c8c`）
- 重點詞：`#121212`（`--c-key`）
- Tag（D2）：Figma 的文字色和底色
- A 組從 `--light` 直接填到每個詞最終的顏色；tag 先填成黑色，再補上它的顏色和底色。

## 程式結構

```
src/
  engine/
    script.ts      文案格式：一般字 = 連接詞，*字* = 重點詞，[id:文字] = tag
    timing.ts      各種動畫的時間表（全部參數都在 T）
    HeroAnim.tsx   每跑一次動畫一個實例；處理跳過、reduced motion、A3 量排版、B2 計時
    Speech.tsx     把一段文案拆成詞／字的 span，放進設計的版面
    anim.css       所有動畫的 CSS（各設計共用）
  lab/designs/d2, d5   精選設計的文案、版面和 CSS（數值照 Figma，1440 × 900）
  lab/archive/d1, d4   封存的設計（程式不變，只是不再列入比較）
  lab/ui/Toolbar.tsx   切換、重播、跳過、調整面板
  lab/route.ts         hash 網址，以及精選組合清單 FEATURED
  tuning.ts        調整面板的預設值和範圍
```

要換文案或方向時，通常只需要改 `designs/<id>/` 裡的 `buildScript([...])` 和 CSS，動畫會自動套用。
要改哪些組合列為精選，改 `src/route.ts` 的 `FEATURED`。

A1、A2、B2 的動畫程式仍留在 `src/engine/`，因為封存的組合還會用到。

## 字級備註（Figma 字體 → Allo Medium）

以單字寬度對齊 Figma，讓換行位置和 Figma 一樣：

- D1：Figma 原本就是 Allo，56px 不變。
- D2：Allo SemiBold 44px → Medium 44.8px。
- D4：Inter → Allo，大致不變；對白 28.4px、名字 31px。
- D5：Geist 54px → Allo 52px。
- Allo 的空白寬度約 0.256em，剛好等於 Figma 的字距 0.26em，所以直接用一般空白。
