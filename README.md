# wally-portfolio

Hao 的作品集。AI 策展人 **Wally** 帶訪客看作品：有時主導，有時在旁邊補充，訪客隨時可以跳過，自己瀏覽。
這一輪做的是 Wally 的**導覽編排**：四種介入模式和模式之間的切換。台詞和首頁內容都還是佔位。

## 在本機跑

```bash
npm install
mkdir -p fonts && cp ~/Library/Fonts/Allo-Medium.otf fonts/
npm run dev
```

打開終端機印出的網址（預設 http://localhost:5173）。

- **字體**：Allo 是商用字體。`fonts/` 已列在 `.gitignore`，不會進 repo。沒有字體檔也能跑，會退回 Inter，再退回系統字體。
- `npm run build` 會把字體打包進 `dist/`（`dist/` 也在 ignore 裡），所以**不要把 `dist/` 部署到公開網址**。這一輪只在本機看。
- 舊的 hero 實驗室搬到 `#/lab`，說明在 [src/lab/README.md](src/lab/README.md)。

## 四種模式

| 模式 | 什麼時候 | 長什麼樣子 |
|---|---|---|
| **Lead** 主導 | 進站、進入新區塊的門檻時刻 | Wally 和台詞放大出現。每句可以指定站的位置（`at`），Wally 會滑過去。開場：中間打招呼 → 滑到左邊說「This is Hao!」和「He designs for…」→ 往下捲，飛到 startup 那句字幕旁邊；往上捲，飛回來。可以設定說完後自己往下（`advance`，延遲或捲動）；沒設定的話約 6 秒後交給 Guide。 |
| **Co-Lead** 共同主導 | 區塊之間的轉場、頁面結尾 | 台詞放在兩個區塊之間，捲到才開始說，像字幕一樣；上下的卡片會露出邊緣。訪客捲進下一個區塊，導覽就跟著往下走。 |
| **Guide** 帶路 | 首頁的主要區塊 | Wally 站在他正在講的區塊旁邊，不是固定在畫面角落。台詞像提詞機：上一句灰、這一句黑、下一句灰。被講的區塊有 spotlight。手機上改成底部抽屜。 |
| **Idle** 待機 | 只有按 Skip tour 之後、或導覽結束 | Wally 縮到右下角，滑鼠移到他身上才會出現「⌘K Ask Wally」。閒置 45 秒會睡著。 |

### 切換規則

- 訪客**捲動、點頁面、按 Esc**：Lead 退到 Guide。導覽中不會進 Idle，Idle 和 chat 要按 Skip tour 才會出現。
  Guide 在區塊裡小幅捲動不會退，把那個區塊捲出畫面才會退。
- **只有一個 Wally**：Lead、Co-Lead、Guide 換手時，Wally 會從上一個位置飛到新位置（`src/wally/glide.ts`）。導覽中，他不在的字幕旁邊不顯示 Wally。
- **Co-Lead 往上捲**會回到上一句。
- **Skip tour** 固定在畫面中間下方，整個導覽只有這一個。按了直接進 Idle，導覽變成「暫停」。
- **右上角圓形按鈕**（重新整理圖示）：從頭重新開始導覽。
- Wally 自己捲頁面（按 Next 換到下一站）不算訪客捲動。
- 訪客停止捲動 1.2 秒後，Wally 才開始說新的一句（訪客在讀的時候他不插話）。

### Ask Wally（chat 面板）

- 最上面是導覽狀態：`Tour paused · Stop 2 of 4 · About` + Resume / Start over / Jump to…
- **Resume** 會從訪客「現在看的位置」最近的那一站接上。如果訪客已經自己捲到後面的站，Wally 會先說 "You already found it. Picking up from here."
- 下面是對話區，可以打字。這一輪不接 LLM，用關鍵字對應 `src/script/chat.ts` 裡的回答；對不上時，給一句友善的回答和 3 個建議問題。
- 回答可以附「小導覽」按鈕（例如 "Take the 2-stop AI tour"），點了就切回 Guide，只走那幾站。
- 第一次打開時，Wally 會問一次要不要繼續導覽。訪客不理他，他就不會再問。

## 鍵盤和無障礙

| 鍵 | 作用 |
|---|---|
| `Enter` | 台詞還在跑：直接顯示完整。已經說完：下一步（主要選項） |
| `Esc` | 關閉 chat；或讓 Lead 退到 Guide |
| `⌘K` / `Ctrl+K` | 打開或關閉 Ask Wally（只在 Skip tour 之後） |
| `Tab` | 走到所有選項。按了選項之後，焦點會跟著移到 Wally 的新選項 |
| `` ` `` | 打開或收起 dev 面板 |

- Wally 的每一句台詞都會透過 `aria-live="polite"` 讓螢幕閱讀器讀出（只讀一次，不會逐字讀）。
- 系統開了「減少動態效果」時，所有動畫都會關掉，台詞直接完整顯示。
- 動畫不會擋住點擊，訪客隨時可以直接操作頁面。

## Dev 面板

左下角的 `dev`（或按 `` ` ``）可以：

- 強制切換四種模式
- 選一站，點任一句直接跳過去（`↳` 是只能從「深入」選項進去的分支句）
- 重播這句、從頭開始
- 切換文字動畫：**逐詞填色**（預設：淺灰逐詞填成黑色，重點詞填完後補上紫色）、**逐詞淡入**、**無動畫**
- 調整速度和標點停頓

這些設定存在 localStorage。

---

## 腳本格式

**所有台詞、選項、站點、chat 問答和介面上的字都在 `src/script/`**，程式碼裡沒有寫死任何台詞。
要換腳本，就照下面的格式改這幾個檔案。檔案是 TypeScript，在 VS Code 裡打錯欄位名稱會被標紅；
另外，執行 `npm run dev` 時，瀏覽器 console 會提醒找不到的站或句子 id。

```
src/script/
  stops.ts   導覽有哪幾站
  beats.ts   每一站的台詞和選項
  chat.ts    Ask Wally 的關鍵字和回答
  ui.ts      介面文字（Skip、狀態卡、chat 提示…）和時間設定
  types.ts   格式定義（不用改）
```

### 寫重點詞

台詞裡用 `*星號*` 包住重點詞，例如 `'He designs for *growth* and *AI*.'`。
重點詞會先和其他字一起填成黑色，全部填完後再補上強調色。多個字也可以一起包：`*health tech startup*`。
要換行就寫 `\n`，例如 `'Back in *2020*,\nhe co-founded a *health tech startup*.'`。

### stops.ts — 站

```ts
{ id: 'about', n: 2, name: 'About', section: 'about', mode: 'guide' }
```

| 欄位 | 說明 |
|---|---|
| `id` | 站的代號，台詞和 chat 用它指向這一站 |
| `n` | 顯示用的編號（"Stop 2 of 4"） |
| `name` | 站名，顯示在狀態卡和 Jump to… |
| `section` | 頁面上對應的區塊（HTML 的 `data-section`）。首頁目前有 `hero`、`about`、`work`、`work-1`～`work-3`、`contact` |
| `mode` | 這一站的台詞沒寫 `mode` 時用哪個模式：`'lead'`、`'colead'`、`'guide'` |
| `inTour` | 寫 `false` 代表不在主導覽裡，只給小導覽或 Jump to… 用 |

陣列的順序就是導覽的順序。`tour.minutes` 是大綱上的「~4 min」。

### beats.ts — 台詞

同一站的台詞照檔案裡的順序播放。

```ts
{
  id: 'about-2',
  stop: 'about',
  text: 'Startup first, then *BenQ*, now *Superhuman*.',
  options: [
    { label: 'Why this path?', do: 'deeper', to: 'about-2a' },
    { label: 'Next', do: 'next', primary: true },
  ],
}
```

| 欄位 | 說明 |
|---|---|
| `id` | 這句的代號（不能重複） |
| `stop` | 屬於哪一站 |
| `mode` | `'lead'` / `'colead'` / `'guide'`，沒寫就用站的 `mode` |
| `text` | 台詞，`*重點詞*`，`\n` 換行 |
| `options` | 選項，見下表。選項會等這句說完才出現。不用寫 Skip tour，它是固定在下方的按鈕 |
| `branch` | `true` = 分支句，只能從 `deeper` 選項進來。分支句按 Next 會接著播檔案裡它後面的那句 |
| `wait` | 只用在 Lead：一直等訪客選，不會自動交給 Guide（開場那句用的） |
| `holdMs` | 只用在 Lead：說完後停留幾毫秒才交給 Guide（預設是 `ui.timing.leadHoldMs`，6000） |
| `at` | 只用在 Lead：Wally 站的位置，`'center'`（預設）、`'left'`、`'center-left'`。換位置時會滑過去 |
| `advance` | 這句說完後自己往下：數字 = 等幾毫秒；`'scroll'` = 等訪客捲動。點頁面不會打斷這種句子 |
| `focus` | 只用在 Guide：spotlight 指向另一個區塊（例如 `'work-1'`），不用整站的區塊 |
| `place` | 只用在 Co-Lead：`'end'` = 放在頁面最後，不放在這一站的區塊前面 |
| `pose` / `look` | Wally 說完後的姿勢（`idle` `talking` `thinking` `pointing` `sleeping`）和方向（`left` `right` `up` `down`） |

**選項的 `do`**

| `do` | 作用 | 額外欄位 |
|---|---|---|
| `'next'` | 下一句；這站說完就到下一站；最後一站說完就結束導覽 | |
| `'deeper'` | 跳到一句分支句 | `to: '分支句 id'` |
| `'skip'` | 直接進 Idle，導覽暫停 | |
| `'jumpTo'` | 跳到某一站 | `stop: '站 id'` |
| `'startTour'` | 開始完整導覽 | |
| `'browse'` | Just browse：進 Idle，導覽還沒開始 | |

`primary: true` 的選項是黑字，也是按 Enter 會觸發的那一個；其他選項是灰字。

常用的選項可以在檔案最上面定義一次再重複使用（範例裡的 `NEXT`、`more()`）。

### chat.ts — Ask Wally

```ts
{
  id: 'ai',
  keys: ['ai', 'llm', 'agent'],
  answer: 'He designs *AI* features people keep using after the demo.',
  miniTour: { label: 'Take the 2-stop AI tour', stops: ['ai-1', 'ai-2'] },
  suggest: ['Show me the work'],
}
```

| 欄位 | 說明 |
|---|---|
| `keys` | 小寫關鍵字，以整個單字比對。問題裡出現最多關鍵字的那一條勝出，同分時取檔案裡排在前面的 |
| `answer` | 回答，一樣可以用 `*重點詞*` |
| `miniTour` | 選填。回答下方的小導覽按鈕：`label` 是按鈕文字，`stops` 是要走的站（可以用 `inTour: false` 的站） |
| `suggest` | 選填。回答下方的建議問題，點了就直接問 |

對不上任何一條時，會顯示 `ui.chat.fallback` 和 `ui.chat.suggestions` 的 3 個建議問題。

### ui.ts — 介面文字和時間

`{n}`、`{total}`、`{name}`、`{stops}`、`{min}` 會由程式填入。`ui.timing` 裡可以調整：

| 設定 | 預設 | 意思 |
|---|---|---|
| `leadHoldMs` | 6000 | Lead 說完後停留多久才交給 Guide |
| `quietMs` | 1200 | 訪客停止捲動多久後，Wally 才開始說新的一句 |
| `asideMs` | 2200 | Resume 時那句 "You already found it…" 停留多久 |
| `sleepMs` | 45000 | Idle 多久沒有動作，Wally 就睡著 |

---

## 換掉 Wally 的 avatar

所有地方都是用 `<Wally state look size />` 畫出 Wally，介面固定在 `src/wally/types.ts`：

| prop | 值 |
|---|---|
| `state` | `idle` `talking` `thinking` `pointing` `sleeping` |
| `look` | `left` `right` `up` `down`（pointing 時看的方向） |
| `size` | `lead`（主導，118×122）、`inline`（Guide / Co-Lead，118×88）、`dock`（右下角，118×88） |

要換外觀：在 `src/wally/` 底下做一個新元件，接收同樣的 props，然後把 `src/wally/skin.ts` 的那一行改成指向它。其他程式都不用改。
目前的佔位圖是 Figma 匯出的 1× PNG（背景已經去掉），各種狀態都只用 CSS 做動態。

## 程式結構

```
src/
  script/     ← 腳本（見上面）
  choreo/     導覽狀態機：reducer.ts（模式和切換規則）、Tour.tsx（捲動、點擊、Wally 自動捲頁）、
              model.ts（查站和查句）、activity.ts（訪客有沒有在捲動或閒置）、chatMatch.ts
  modes/      Lead、Guide、CoLead、Idle、ChatPanel、Options 和 modes.css
  line/       台詞的文字動畫（沿用 engine/ 的時間表）
  wally/      Avatar：固定的介面 + 可替換的 skin
  page/       佔位首頁、區塊順序（layout.ts）和佔位內容（content.ts）
  dev/        Dev 面板
  engine/     文字動畫引擎（和 hero lab 共用）
  styles/     tokens.css：顏色、字體（暖灰底，灰色是次要，黑色是重點）
  lab/        舊的 hero 實驗室（#/lab）
```
