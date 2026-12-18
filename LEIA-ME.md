**繁體中文** | [简体中文](LEIA-ME.zh-CN.md) | [Português (Original)](LEIA-ME.pt-BR.md)

# Xerife TeleDisco（中文在地化版）— 開發筆記（v0.10.0 beta）

> **來源聲明：** 本儲存庫（`xerife-teledisco-ZH`）為基於原作者 **Xerife Tech** 原始專案製作之中文在地化版本。原作者原始儲存庫：[https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco)。

專案總覽、下載方式、截圖與建置指南請見 [README.md](README.md)。

## 重要程式碼規範

- 切勿在主程序中對磁碟機代號呼叫 `fs.*Sync`：主程序本身負責提供該磁碟機的檔案服務，同步呼叫會造成整個程序卡死（deadlock）。請一律使用 `fs.promises`。
- 應用程式金鑰（`src/chave-api.dat`）屬於每次建置的私有設定，**不可提交至儲存庫**。請使用 `node build/definir-chave.js <api_id> <api_hash>` 寫入，且絕不可使用 Telegram 官方應用程式的金鑰。
- 發布版本不可包含任何個人資料：電話範例格式一律採用通用佔位號碼（繁體中文為 `+886 912 345 678`，簡體中文為 `+86 138 0013 8000`，巴西葡萄牙文為 `+55 00 00000-0000`）。
- `vendor/rclone.exe` 與 `vendor/winfsp.msi` 會內嵌於 `.exe` 安裝包中，但不納入 Git 版本控制。
- 應用程式資料路徑：安裝版位於 `%APPDATA%\xerife-teledisco\dados`；可攜版位於 `.exe` 同層目錄的 `TeleDisco-dados`（其中的 `registro.log` 可供問題診斷）。

## 常用指令

- `rodar.bat` — 以開發模式執行應用程式
- `npm test` — 執行自動化測試（涵蓋同步、資料夾、登入／快取、圖示與使用模擬儲存空間的實際磁碟機測試；最後一項需要 WinFsp）
- `npm run l10n:zh` / `node scripts/zh-l10n.js` — 產生並套用中文文件與輔助腳本（支援 `--lang zh-TW|zh-CN|pt-BR`、`--verify`、`--status`、`--restore`、`--help`）
- `npm run l10n:verify` — 驗證中文文件、圖片參照與腳本完整性
- `build.bat` — 產生 `dist\Xerife-TeleDisco-<版本>-instalador.exe` 與 `-portatil.exe`
- `publicar-github.ps1` — 推送程式碼並建立包含兩個 `.exe`（使用固定檔名以對應 `latest` 下載連結）的 GitHub Release

## 版本歷程

- **0.10.0 beta**（2026/12/06）— **直接上傳**：rclone 改用 `--vfs-cache-mode=off`（已實測檔案總管、`copy`、`robocopy`、`Copy-Item` 與 `CopyFileEx` 皆可正常運作；`minimal` 模式會將整份資料寫入磁碟，因 Windows 會以讀寫模式開啟檔案），伺服器將 PUT 請求直接串流傳送至 Telegram（`telegram.js` 中的 `novoEnvio`：每段 512 KB 呼叫 SaveFilePart／SaveBigFilePart、6 路並行、無暫存檔；缺少 Content-Length 時採用 `-1` 直至最後分段）。保留「使用磁碟快取」選項（舊版 full 模式），並可自訂快取上限與**快取資料夾**；預載快取上限可於 0 至 10 GB 間自由設定。**選用檔案加密**（`src/cifra.js`）：逐檔使用 AES-256-CTR，主金鑰以密碼（scrypt + GCM）包裹存於索引的 `meta.cifra`，本機金鑰透過 DPAPI 存於 `chaveCifra`；Telegram 端顯示為隨機 `.tdc` 檔名與 `🔒` 說明文字。**同步排程**：支援固定間隔（5 分鐘至 24 小時）或每日固定時間。強化登入狀態保存：解密失敗的密鑰會保留於原檔中，新增 `config.json.bak` 備份，並於缺乏 DPAPI 時退回本機 AES-GCM 加密。於應用程式、README 與 Release 加上測試版警告。新增測試 `test-envio-cifra.js`。
- **0.9.3**（2026/12/04）— 修正「資料夾 = 私人頻道」清單的名稱與狀態對齊（於 `div` 套用 CSS `.conv`）。完成 GitHub 發布準備：附截圖的 README、`LICENCA.txt` 與 `vendor/` 中的 rclone 授權檔。
- **0.2.4**（2026/11/27）— 支援讀取新版 my.telegram.org 版面金鑰；若應用程式已存在則不重複建立（每帳號限 1 個）；視窗自動讀取頁面文字並關閉；找不到金鑰時另存 `dadosmytg-pagina.txt` 供診斷。
- **0.3.0**（2026/11/28）— 應用程式金鑰改為內嵌於 `src/chave-api.dat`（不納入儲存庫）：啟動即直接進入 QR Code／手機號碼登入畫面，移除啟用頁；`/apps` 頁面解析器同步支援讀取 `data-value`。
- **0.4.0**（2026/11/28）— **同步功能**：將選取的「已儲存的訊息」、群組與頻道中的檔案匯入 `\Telegram\<對話>\<照片|影片|音樂|文件|程式|壓縮檔|其他>` 而無需重新上傳（分段記錄 `chat` + `msgId`；在磁碟機中刪除檔案絕不會刪除 Telegram 原始訊息）。各對話以 `lastId` 進行增量同步，每 15 分鐘自動執行。**多台電腦共用**：頻道索引每 1 分鐘及每次備份前進行三方合併（基準檔位於 `dados\indice-base.json`）；選取的同步對話設定亦隨索引（`meta.sync`）同步。測試檔：`test/test-sync.js`。
- **0.5.0**（2026/11/28）— 公開發布版本：僅保留 QR Code 與手機號碼登入（移除啟用畫面、`my-telegram.js` 與官方網頁視窗）。採用通用電話號碼範例，新增手機號碼登入即時預覽，確保應用程式不含任何個人資料。每位使用者皆使用個人帳號：頻道、索引與工作階段僅留存於本人電腦與帳號。
- **0.6.0**（2026/11/28）— 內建 WinFsp 2.2（`vendor/winfsp.msi`，具 Navimatics 簽章；授權條文見 `vendor/LICENSE-winfsp.txt`）。若系統缺少 WinFsp，安裝程式會自動安裝（`build/installer.nsh`）；應用程式（含可攜版）於首次掛載時也會自動安裝，並提供「安裝 WinFsp」按鈕，安裝後自動重新掛載為完整模式。
- **0.7.0**（2026/11/28）— **資料夾 = 私人頻道**（`src/pastas.js`，索引記錄於 `meta.pastas`）：每個根目錄資料夾（`\Telegram` 除外）均配發一個私人頻道，其內檔案與子資料夾皆上傳至該頻道（分段附 `chat` + `dono: true`）。使用者個人建立的私人頻道（廣播頻道、身為建立者、無公開 `@` 用戶名，含手機建立者）會自動對應為資料夾；頻道新增的檔案會同步進資料夾（附帶 `📁 /路徑` 說明代表由磁碟機上傳，僅於 10 分鐘後於原路徑匯入），頻道刪檔會自資料夾移除，重新命名資料夾與頻道雙向連動，將檔案移入資料夾時直接轉寄至對應頻道而無需重傳。刪除整個資料夾僅解除連結（保留頻道），可於「同步」分頁點擊「重新帶回」。既有的舊資料夾將於首次執行時自動配發頻道（`meta.pastasMigradas`）。每 2 分鐘執行一輪同步，每 15 分鐘完整同步時核對已刪除項目。測試檔：`test/test-pastas.js`。
- **0.8.0**（2026/11/28）— **真正穩定的保留登入**：啟動時進入「重新連線中」（新增狀態），期間畫面不會觸發 QR Code 流程（修正先前 QR Code 中斷重連的問題）；QR Code 與手機號碼登入使用獨立空工作階段客戶端，不覆蓋已保存的工作階段；開機斷網時自動退避重試（5 秒、10 秒……最長 30 秒），僅在 Telegram 明確回報工作階段失效（`sessaoValida`）時才要求重新登入。新增「使用其他帳號登入」按鈕。**預載快取**（`src/previas.js`，目錄 `dados\previas`，上限 1 GB，自動淘汰最舊資料）：保存每個檔案前 1 MB 及影片檔尾區段；列出資料夾（PROPFIND）時批次抓取訊息中繼資料並在背景下載照片／影片／音樂／PDF／Office／exe 預覽區段（3 路並行，優先處理目前開啟的資料夾）。「選項」新增「清除預載快取」按鈕。測試檔：`test/test-login-cache.js`。
- **0.9.0**（2026/11/28）— **快速圖示與縮圖**。效能瓶頸原因：Windows 繪製圖示僅需讀取約 64 KB，但 rclone 預先請求 16 MB（`--buffer-size`）且伺服器每檔並行抓取 4 個分段——在 30 個檔案的資料夾中會同時向 Telegram 發出約 120 個請求。改為 `--buffer-size=1M`，且 `readRange` 起始僅讀 1 個分段，僅於偵測到連續讀取（複製／播放影片）時才加速至 4 路並行。針對 `.exe`／`.dll` 解析 PE 標頭並額外快取圖示資源區段（大型執行檔常位於檔尾）；PDF／Office／EPUB／ZIP 同步快取檔尾區段。**背景預載器**（`src/miniaturas.js`）：以低優先權獨立 PowerShell 程序逐一呼叫 Windows（`IShellItemImageFactory`）產生全磁碟機縮圖與圖示，寫入 Windows 系統的 thumbcache／iconcache。目前瀏覽的資料夾優先處理，進度存於 `dados\miniaturas.json`。「選項」提供開關可關閉預載。測試檔：`test/test-icones.js`。
- **0.9.1**（2026/11/28）— 預載快取與縮圖預載器的背景下載不再顯示於介面傳輸清單（僅顯示大於 8 MB 的實際複製／開啟下載）。新增 `Engine._atividadeVisivel`。
- **0.9.2**（2026/11/28）— 登入階段為 `me()` 與 `ensureChannel()` 加入逾時限制（30 秒／60 秒）：若 Telegram 無回應則自動重連重試，避免畫面長時間卡在「登入中...」。
- **0.2.3**（2026/11/27）— 模擬瀏覽器流程於 my.telegram.org 建立應用程式（設定 `/apps` referer、名稱不含 `Tele`），於日誌記錄伺服器回應；若遭 Telegram 拒絕，則在應用程式內開啟已登入並預填資料的官方頁面（單擊 Create application 即可，無需重新輸入驗證碼）。
- **0.2.2**（2026/11/26）— 自動移除區碼前導 `0`（如 `+55 0 92...`），傳送前顯示號碼預覽，並先行驗證號碼長度避免浪費 Telegram 驗證次數。
- **0.2.1**（2026/11/26）— 支援任意格式輸入手機號碼（未填國碼時預設為 `+55`），錯誤訊息同步顯示於介面與日誌。
- **0.2.0**（2026/11/26）— 新增 QR Code（預設）與手機號碼登入、內嵌應用程式金鑰、登入後自動掛載磁碟機並自動挑選閒置磁碟機代號。
- **0.1.0**（2026/11/26）— 首個版本：登入、私人頻道、虛擬磁碟機掛載、超過 2 GB 分段傳輸、頻道索引備份、系統匣、安裝程式與可攜版。
