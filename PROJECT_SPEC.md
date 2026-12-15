# 雙帝國超級政務系統（CHANG EMPIRE & WU EMPIRE）完整規格文件

> 部署目標：GitHub Pages（`https://github.com/lucasc-afk/empire-system`）
> 核心原則：所有資料真實串接 Firebase Realtime Database 與 ImgBB，無假資料畫面。

---

## 一、技術棧與部署架構

1. **框架與套件**：
   - React 18 + Vite + Tailwind CSS + Framer Motion + Lucide React + Recharts + `qrcode.react` + `html-to-image` + `react-router-dom`（`HashRouter`，避免 GitHub Pages 重新整理出現 404）。
2. **PWA 支援**：
   - `public/manifest.json` 與 `public/sw.js`，支援手機瀏覽器「加入主畫面」當作國家政務 App 使用。
3. **視覺風格**：
   - 現代科技深色毛玻璃風格（Modern Dark Glassmorphism），流暢過場與卡片動畫，RWD 支援電腦與手機。
4. **GitHub Pages 自動部署**：
   - `vite.config.js` 設定 `base: '/empire-system/'`。
   - `.github/workflows/deploy.yml`：推送到 `main` 分支自動執行 `npm ci`、`npm run build` 並部署至 GitHub Pages。
5. **環境變數與防呆**：
   - `.env` 與 `src/config/env.js`（「優先讀取 `import.meta.env`，若無則使用預設值」的備援機制）：
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_DATABASE_URL`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_SUPER_ADMIN_UID=QI53z2K8OiaIi5MaU8JyiWebbTS2`
     - `VITE_IMGBB_API_KEY`
6. **圖床串接（ImgBB）**：
   - `src/utils/imgbb.js`：所有圖片（大頭貼、聊天室圖片、新聞配圖、國旗國徽、軍階肩章、領土地圖底圖）一律上傳至 ImgBB API，只將回傳的圖片網址存入 Firebase。

---

## 二、雙帝國設定與動態組態

1. **大張帝國（CHANG EMPIRE）**：
   - 代碼：`CE`｜貨幣：張幣 (`CED`)｜虛擬登入網域：`@ce.empire`｜主題色：深海藍配現代流光金（`#0A192F` / `#D4AF37`）。
2. **大吳帝國（WU EMPIRE）**：
   - 代碼：`WE`｜貨幣：吳幣 (`WED`)｜虛擬登入網域：`@we.empire`｜主題色：曜石黑配現代緋紅銀（`#1A0B0E` / `#E11D48`）。
3. **動態設定檔（Firebase `/config`）**：
   - 國旗 URL、國徽 URL、國歌音檔 URL、建國紀念日（帝國紀年基準）、自創軍階表、領土地圖底圖、匯率、跨國版面隔離權限開關，管理員可在後台隨時修改或上傳替換（預設提供精緻 SVG 佔位圖示與初始值）。

---

## 三、唯一最高管理員權限與入籍審核流程

1. **唯一最高管理員（Super Admin）**：
   - 全系統僅有 UID `QI53z2K8OiaIi5MaU8JyiWebbTS2` 具備最高管理權限。
   - **上帝視角切換器**：一鍵切換大張視角（`CE`）、大吳視角（`WE`）與雙國總控台（`BOTH`）。
   - **奏摺與御批制**：內閣官員（首相、部長等）僅能提交「奏摺／提案」，重大決議、簽證、條約與任免必須由最高管理員按下「核准」才正式生效。
2. **免信箱帳密登入與註冊審核**：
   - 進入網站先到「帝國邊境大廳（Gateway）」選擇 `CHANG EMPIRE (CE)` 或 `WU EMPIRE (WE)`，即時切換主題色並可播放該國國歌。
   - 輸入「帳號＋密碼」，前端自動補上 `@ce.empire` 或 `@we.empire`（若已含 `@` 則直接保留）交給 Firebase Auth。
   - 註冊需填寫完整個資（顯示姓名、出生日期、所屬城市、性別／備註、ImgBB 大頭貼、自我介紹），狀態固定為 `PENDING`，停留在「入籍待審核大廳」。
   - 最高管理員於後台審核並發證（國民編號如 `CE-2026-0001`、護照號碼如 `P-CE-0001`、官職／爵位、初始軍階、啟動資金），核准後轉為 `ACTIVE` 解鎖全功能（Super Admin UID 登入自動跳過審核並初始化資料）。

---

## 四、八大核心部會模組

1. **模組 1：帝國邊境大廳與全局氛圍**（雙國門戶、動態 CSS 主題變數與浮水印、西元＋帝國紀年、國歌播放器、國慶煙火與紅包、即時通知中心）。
2. **模組 2：戶政與移民署**（雙帝國成員名錄、數位身分證 PNG 匯出、互動式電子護照翻頁＋主題＋PNG 匯出、公開防偽驗真 `#/verify/:citizenId`、跨國電子簽證蓋章與歸化／雙重國籍審核）。
3. **模組 3：外交與通訊部**（本國加密頻道、雙帝國外交大廳［戒嚴自動鎖定］、1 對 1 私訊專線、ImgBB 傳圖、發光名稱與稱號、已讀標記、兩國邦交狀態儀表板、條約簽署館）。
4. **模組 4：國防部與軍事編制**（陸海空／皇家禁衛軍、後台自創軍階編輯器與肩章上傳、軍人身分證 PNG 匯出、DEFCON 1~5 與戒嚴警報跑馬燈、動員令／軍演任務清單）。
5. **模組 5：財政與中央銀行**（CED/WED 雙國貨幣帳本與國庫、公民轉帳自動扣稅入庫、外匯櫃檯即時換匯、帝國特權與土地商城［護照主題、發光名稱、稱號、含 `mapCoord` 之土地權狀］）。
6. **模組 6：司法、內閣與榮譽院**（公開內閣組織架構圖、奏摺提案箱、勳章與爵位殿堂、公民榮譽值、帝國法院與通緝海報 PNG 匯出、全民公投即時長條圖、情報局匿名密報箱）。
7. **模組 7：文化、新聞與領土部**（帝國憲法與律法條文館、官方日報、雙帝國編年史自動時間軸、互動式領土地圖標記與地主查詢）。
8. **模組 8：國家統計局與中央廣播（EBS）**（Recharts 人口/GDP/國力/活躍度視覺化儀表板、EBS 強制紅黑警示彈窗與 Web Audio 警報音、唯一最高管理員 9 大管理總控台與全庫 JSON 匯出／還原）。
