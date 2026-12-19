<p align="center">
  <b>繁體中文</b> &nbsp;|&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;|&nbsp;
  <a href="README.pt-BR.md">Português (Original)</a>
</p>

<p align="center">
  <img src="assets/icon.png" width="128" alt="Xerife TeleDisco 標誌">
</p>

<h1 align="center">Xerife TeleDisco（中文在地化版）</h1>

<p align="center">
  <b>將 Telegram 變成 Windows 上的無限容量硬碟。</b><br>
  在檔案總管中顯示為本機磁碟機代號（例如 <code>T:</code>），所有檔案皆儲存於您個人 Telegram 帳號的私人頻道中。
</p>

<p align="center">
  🌐 本儲存庫（<code>xerife-teledisco-ZH</code>）為基於原作者 <b>Xerife Tech</b> 原始專案製作之<b>中文在地化／漢化版本</b><br>
  🔗 <b>原作者原始專案：</b><a href="https://github.com/XerifeTech-code/xerife-teledisco">https://github.com/XerifeTech-code/xerife-teledisco</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-0.10.0%20beta-22E1FF?style=for-the-badge" alt="版本 0.10.0 beta">
  <img src="https://img.shields.io/badge/%E7%8B%80%E6%85%8B-%E6%B8%AC%E8%A9%A6%E4%B8%AD-FF4D7D?style=for-the-badge" alt="測試中">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2B2B2B?style=for-the-badge&logo=windows" alt="Windows 10 與 11">
  <img src="https://img.shields.io/badge/%E8%AA%9E%E8%A8%80-%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%20%7C%20pt--BR-3DFF9A?style=for-the-badge" alt="支援繁體中文、簡體中文與巴西葡萄牙文">
  <img src="https://img.shields.io/badge/%E5%83%B9%E6%A0%BC-%E5%85%8D%E8%B2%BB-FFD34D?style=for-the-badge" alt="免費">
</p>

<p align="center">
  <a href="https://github.com/XerifeTech-code/xerife-teledisco"><b>🏠 原作者專案（Xerife Tech）</b></a> &nbsp;·&nbsp;
  <a href="../../releases/latest/download/Xerife-TeleDisco-Instalador.exe"><b>⬇ 下載安裝程式</b></a> &nbsp;·&nbsp;
  <a href="../../releases/latest/download/Xerife-TeleDisco-Portatil.exe"><b>⬇ 下載可攜版</b></a> &nbsp;·&nbsp;
  <a href="https://www.youtube.com/@xerifetech">▶ Xerife Tech 頻道</a>
</p>

> [!WARNING]
> ### ⚠️ 測試版警告：請僅使用可承受遺失風險的檔案進行測試
> TeleDisco 仍處於起步階段。這是**早期版本**之一，目前**仍在測試階段**，可能存在尚未被發現的錯誤。
>
> **最高原則：只放入您願意承受遺失風險的檔案。**切勿存放家庭照片、個人重要文件、工作資料，或任何檔案的唯一備份。請以複本或不重要檔案進行測試，並務必將重要資料同時備份在其他位置。
>
> 歡迎使用、測試並回饋意見，幫助我們讓它更加成熟穩定。待正式脫離測試版後，此警告將會移除。

![Xerife TeleDisco：將 Telegram 變成電腦上的無限容量硬碟](docs/imagens/00-capa.png)

---

## 目錄
- [專案簡介](#專案簡介)
- [下載與安裝](#下載與安裝)
- [主要功能](#主要功能)
- [介面預覽](#介面預覽)
- [內部運作原理](#內部運作原理)
- [Telegram 官方 API 金鑰](#telegram-官方-api-金鑰)
- [常見問題](#常見問題)
- [中文在地化與語言腳本](#中文在地化與語言腳本)
- [自動追蹤與同步原作者更新](#自動追蹤與同步原作者更新)
- [從原始碼建置](#從原始碼建置)
- [專案結構](#專案結構)
- [安全性與隱私](#安全性與隱私)
- [授權與致謝](#授權與致謝)

---

## 專案簡介

> [!NOTE]
> **來源與改作聲明：** 本儲存庫（`xerife-teledisco-ZH`）是基於原作者 **Xerife Tech** 開發的開源專案製作之**中文在地化版本**，完整新增繁體中文／簡體中文應用程式介面、多語系安裝程式與中文文件翻譯腳本。原始專案與上游更新請見原作者儲存庫：[https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco)。

**Xerife TeleDisco** 可將 Telegram 掛載為 Windows 中的**本機磁碟機**。登入後，檔案總管會出現 **TeleDisco (T:)** 磁碟機，操作方式與隨身碟相同：您可以如常複製、開啟、重新命名與刪除檔案。在背景運作上，每個檔案都會成為系統自動在您帳號下建立的私人頻道 **Xerife TeleDisco** 中的一則訊息。

Telegram 不限制總儲存空間，僅限制單一檔案大小（2 GB）。TeleDisco 會自動將大型檔案分割為多個分段，因此對您而言等同於**無限空間、不限單檔大小**。

![主畫面顯示已掛載的 T: 磁碟機，共 7,085 個檔案、45 個資料夾與進行中的傳輸](docs/imagens/01-unidade-montada.png)

## 下載與安裝

| 檔案 | 適用對象 |
|---|---|
| [**Xerife-TeleDisco-Instalador.exe**](../../releases/latest/download/Xerife-TeleDisco-Instalador.exe) | 完整安裝版：建立捷徑、支援開機自動啟動，並自動安裝 WinFsp |
| [**Xerife-TeleDisco-Portatil.exe**](../../releases/latest/download/Xerife-TeleDisco-Portatil.exe) | 免安裝可攜版：直接執行，資料儲存在 `.exe` 同目錄的 `TeleDisco-dados` 資料夾中 |

> [!TIP]
> - **中文開源整合包：** 本儲存庫的 [Releases](../../releases) 內含繁／簡中文化介面與官方開源 `rclone` + `WinFsp`。
> - **首次開啟金鑰設定：** 若下載的版本未內建 Telegram API 金鑰，直接在中文登入畫面貼上於 [my.telegram.org](https://my.telegram.org) 免費取得的 `API ID` / `API Hash` 即可立即登入（本機加密保存，只需設定一次）。
> - **原作者原版：** 若想下載原作者葡萄牙文原版，亦可前往 [原作者 Releases](https://github.com/XerifeTech-code/xerife-teledisco/releases)。

1. 下載上方任一檔案（或前往 [Releases](../../releases) 查看所有版本）。
2. 若系統顯示「Windows 已保護您的電腦」，請點擊 **其他資訊 › 仍要執行**（本程式未購買付費數位簽章）。
3. 若 Windows 詢問是否允許安裝 **WinFsp**（用來建立本機磁碟機代號的驅動程式），請點擊 **是**。
4. 若首次開啟尚未內建 Telegram API 金鑰，於中文登入畫面貼上自 [my.telegram.org](https://my.telegram.org) 取得的 `API ID` / `API Hash` 並儲存，接著使用手機版 Telegram 掃描 QR Code。完成後磁碟機即會自動掛載出現。

**系統需求：** Windows 10 或 11（64 位元）及一個 Telegram 帳號。

## 主要功能

- **輕鬆登入：** 支援 QR Code（預設）或手機號碼登入，完整相容兩步驟驗證，無需額外註冊或手動設定金鑰。
- **保留登入狀態：** 開啟程式或重新開機後自動登入；即使暫時沒有網路，也會持續重試而不會遺失登入狀態。
- **檔案總管磁碟機：** 可自訂磁碟機代號並自動掛載。
- **直接上傳，不佔滿 C 槽（新功能）：** 複製檔案至磁碟機時會直接串流上傳至 Telegram，不在本機建立暫存複本或磁碟快取。上傳耗時依網路速度而定，但不會佔用本機磁碟空間。若偏好高速複製與直接編輯檔案，也可改切換為**使用磁碟快取**模式，並自訂快取容量上限與存放資料夾（可指定其他磁碟）。
- **選用檔案加密（新功能）：** 於「選項」開啟後，每個檔案在送往 Telegram 前皆先於本機以 AES-256 加密。Telegram 端僅留存隨機檔名的密文檔案，任何人都無法開啟，包含 Telegram 本身亦然；只能透過 TeleDisco 搭配您的帳號與密碼解密讀取。
- **同步排程（新功能）：** 可設定每 5 分鐘至每日 1 次的固定間隔，或每天於您指定的時間自動同步。
- **支援任意大小的檔案：** 自動無縫分割為每段最高 2 GB 上傳與重組。
- **移動、重新命名與複製免重傳：** 僅更新索引資料，無需重新上傳檔案。
- **同步 Telegram 既有檔案：** 自動匯入「已儲存的訊息」、群組與頻道中的檔案，並依圖片、影片、音樂、文件、程式、壓縮檔與其他自動分類，不佔用額外空間。
- **資料夾 = 私人頻道：** 在磁碟機根目錄建立的每個資料夾都會對應一個私人頻道，而在手機上建立的私人頻道也會變成資料夾；雙向即時對應，包含重新命名。
- **多台電腦共用：** 在其他電腦登入同一個帳號即可看到相同的磁碟機；多端變更會自動合併，不會互相覆蓋資料。
- **快速圖示與縮圖：** 內建預載快取（容量可自訂，從關閉到 10 GB）與背景預載器，預先載入照片、影片、PDF、文件縮圖與執行檔圖示。
- **系統匣背景常駐：** 關閉視窗不會卸載磁碟機，程式會在系統匣中安靜運作。
- **檔案日誌：** 完整寫入 `registro.log`，方便檢視運作狀態與問題診斷。
- **完整中文多語系支援（新增）：** 應用程式介面、安裝精靈、系統匣選單、日誌訊息與專案文件均提供繁體中文（預設）、簡體中文與巴西葡萄牙文，並可於登入畫面與選項中隨時切換。

## 介面預覽

| | |
|---|---|
| ![QR Code 登入畫面](docs/imagens/02-login-qr-code.png) | ![手機號碼登入畫面](docs/imagens/03-login-telefone.png) |
| **QR Code 登入：** Telegram › 設定 › 裝置 › 連結桌面裝置。 | **手機號碼登入：** 透過 Telegram 應用程式或簡訊接收驗證碼。 |
| ![使用已儲存的登入狀態自動連線](docs/imagens/04-login-salvo.png) | ![選擇要同步的對話列表](docs/imagens/05-sincronizar-conversas.png) |
| **保留登入狀態：** 下次開啟自動進入，免重新掃碼。 | **同步設定：** 自由挑選要匯入檔案的對話來源。 |
| ![資料夾對應私人頻道管理畫面](docs/imagens/06-pastas-canais.png) | ![快取與縮圖選項畫面](docs/imagens/07-opcoes-miniaturas.png) |
| **資料夾 = 私人頻道**，並支援「重新帶回」功能。 | **選項設定：** 調整快取上限、快取資料夾與縮圖預載。 |
| ![直接上傳與磁碟快取模式選項](docs/imagens/10-opcoes-envio-direto.png) | ![選用檔案加密設定畫面](docs/imagens/11-opcoes-criptografia.png) |
| **直接上傳：** 檔案直傳 Telegram，不佔用 C 槽快取。 | **選用加密：** 僅能以您的專屬密碼解密開啟。 |
| ![同步排程設定畫面](docs/imagens/12-sincronizar-agenda.png) | ![運作日誌畫面](docs/imagens/08-registro.png) |
| **同步排程：** 依固定間隔或每日指定時間自動執行。 | **運作日誌：** 即時掌握程式正在執行的每一項動作。 |

> 以上截圖使用範例資料。

## 內部運作原理

![架構圖：Windows 檔案總管、透過 rclone 與 WinFsp 掛載的本機磁碟機、TeleDisco 引擎與 Telegram 私人頻道](docs/imagens/09-como-funciona.png)

```
Windows 檔案總管 ──► T:（WinFsp + rclone；直接上傳，無本機磁碟快取）
                        │ 本機 127.0.0.1 WebDAV（隨機連接埠 + 權杖）
                        ▼
               內建本機伺服器（src/webdav.js）
                 │ 索引對應：資料夾／檔案 → 訊息（src/index-store.js）
                 ▼
               Telegram — 私人頻道 "Xerife TeleDisco"（src/telegram.js，GramJS/MTProto）
```

- 每個檔案會轉換為私人頻道中的一則檔案訊息（Document）；超過 1.9 GB 時會自動分段儲存。
- **串流上傳：** Windows 複製的資料會以 512 KB 為單位並行送往 Telegram，無需建立暫存檔；待 Telegram 確認接收後，才會寫入索引。
- **選用加密：** 每個檔案採用 AES-256-CTR 與隨機主金鑰加密；索引中僅保存經您密碼包裹（scrypt + AES-256-GCM）的金鑰，本機端則受 Windows DPAPI 保護。CTR 模式支援隨機存取任意區段（如影片串流或縮圖讀取），無需下載整份檔案。
- **索引檔案**儲存於本機 `dados\indice.json`，並同時備份於頻道的釘選訊息中。在新電腦登入時會自動找回頻道並還原索引；多台電腦同時使用時會進行三方合併（3-way merge）。
- **按需讀取：** 播放影片無需下載完整檔案；讀取圖示與縮圖時，僅抓取檔案開頭區段（以及 `.exe` 的圖示資源區段）。
- 本機伺服器僅接受來自 `127.0.0.1` 的連線，並在每次掛載時產生獨立隨機權杖。

## Telegram 官方 API 金鑰

Xerife TeleDisco 建立於 **Telegram 官方 API** 之上，與 Telegram 公開給開發者用來打造第三方用戶端、機器人及備份工具的介面完全相同。

為使用此 API，Telegram 要求每個應用程式必須至官方開發者入口網站 [my.telegram.org](https://my.telegram.org)（*API development tools*）完成**註冊**。註冊後 Telegram 會核發由兩項數值組成的專屬金鑰：

| 參數 | 說明 |
|---|---|
| `api_id` | 向 Telegram 識別應用程式身分的數字編號 |
| `api_hash` | 搭配 `api_id` 使用的應用程式密鑰 |

Xerife TeleDisco 擁有**專屬的官方金鑰**，已在 my.telegram.org 以「Xerife TeleDisco」名義註冊。在實務上代表：

- **直接且官方的連線：** 程式透過官方協議（MTProto，經由 [GramJS](https://github.com/gram-js/gramjs) 函式庫）直接與 Telegram 伺服器通訊，不經過任何中繼伺服器。
- **不冒充其他官方客戶端：** 不會借用 Telegram 官方 Android、iPhone 或 Desktop 應用程式的金鑰，避免違反使用條款及導致帳號遭封鎖。
- **金鑰僅識別程式，不代表個人帳號：** 金鑰本身無法存取任何帳號。每位使用者均須使用自己的帳號登入（透過 QR Code 或 Telegram 驗證碼），產生的工作階段僅保存在使用者本機電腦。您隨時可在手機 **設定 › 裝置** 中檢視並登出此裝置。
- **開源中文版支援畫面直接輸入金鑰：** 原作者建置的 `.exe` 內嵌其專屬金鑰；而本儲存庫由 GitHub Actions 公開建置的中文版 `.exe` 若未內建密鑰，首次開啟時只需於中文登入畫面貼上在 [my.telegram.org](https://my.telegram.org) 免費取得的 `API ID` / `API Hash`，即可本機加密保存並立即登入（只需設定一次）。

**為何本儲存庫不包含該金鑰？** Telegram API 條款要求開發者妥善保密應用程式的 `api_hash`。若將金鑰公開，任何人都可能在外部程式中濫用，一旦遭 Telegram 封鎖，將導致所有人的 TeleDisco 無法運作。因此 `src/chave-api.dat` 不會提交至 Git；欲從原始碼自行建置者，請至 my.telegram.org 註冊個人應用程式並寫入專屬金鑰（詳見[從原始碼建置](#從原始碼建置)）。

> Xerife TeleDisco 使用 Telegram 官方 API，但並非由 Telegram 開發，亦與 Telegram 無任何從屬關係。

## 常見問題

**這是官方程式嗎？對我的帳號安全嗎？** 本程式使用在 Telegram 開發者入口網站註冊的專屬官方 API 金鑰（見[Telegram 官方 API 金鑰](#telegram-官方-api-金鑰)）。它不是 Telegram 官方出品，但完全依照 Telegram 允許且公開文件化的方式連線。

**完全免費嗎？** 是的。儲存空間來自您自己的 Telegram 帳號（同樣免費），不需要訂閱 Telegram Premium。

**除了我之外，其他人看得到我的檔案嗎？** 看不到。檔案存放在您帳號的私人頻道中，沒有公開連結，本程式也沒有任何自架伺服器。

**解除安裝後，我的檔案會不見嗎？** 不會。所有檔案仍完整保留在您的 Telegram 中；重新安裝並登入同一帳號後，磁碟機就會原樣恢復。

**哪些用途不適合？** 不適合頻繁即時寫入變動的檔案（例如資料庫或已安裝的大型遊戲）。最適合用於存放與查閱：照片、影片、文件、安裝程式、課程影音與各類備份。

**為何複製檔案到磁碟機變慢了？** 自 0.10 版起預設採用**直接上傳**至 Telegram，不再先寫入 C 槽快取，因此 Windows 複製進度條顯示的是真實上傳速度。若偏好快速複製，可至 **選項 › 使用磁碟快取** 切換。

**忘記加密密碼怎麼辦？** 加密後的檔案沒有任何人能復原，包含 Xerife Tech 也無法協助解鎖。因此加密功能為選用且預設關閉，開啟前請務必將密碼妥善記錄於安全處。

**一定需要安裝 WinFsp 嗎？** 程式已隨附 WinFsp。若未安裝，應用程式會退回 Windows 原生模式，單檔大小將受限於 50 MB。

## 中文在地化與語言腳本

本專案已整合完整的雙重中文化支援：

1. **應用程式本體中文化（安裝即享中文介面）：**
   - 支援 **繁體中文（`zh-TW`，預設）**、**简体中文（`zh-CN`）** 與 **巴西葡萄牙文（`pt-BR`）**。
   - NSIS 安裝程式內建繁體中文與簡體中文安裝引導介面。
   - 應用程式啟動後自動套用中文介面（或依環境變數 `TELEDISCO_LANG=zh-TW|zh-CN|pt-BR` 啟動），並於登入畫面與「選項」分頁提供即時語言切換器，介面、視窗標題、系統匣選單與日誌即時更新，無需重新啟動。
2. **專案介紹、文件與輔助腳本中文化腳本（`scripts/zh-l10n.js`）：**
   - 自動安全保留原始葡萄牙文文件為 `README.pt-BR.md`、`LEIA-ME.pt-BR.md`、`LICENCA.pt-BR.txt`（絕不以中文覆蓋有效原文）。
   - 同時產生繁體中文（`*.zh-TW.*`）與簡體中文（`*.zh-CN.*`）完整文件與授權參考譯文（內附原始授權全文以確保法律效力完整無損）。
   - 將指定語系套用至根目錄 `README.md`、`LEIA-ME.md`、`LICENCA.txt`，並同步中文化 `build.bat`、`rodar.bat`、`build/definir-chave.js`、`build/limpar-dist.js` 與 `publicar-github.ps1`。

### 腳本使用方式

| 指令 | 說明 |
|---|---|
| `node scripts/zh-l10n.js`（或 `npm run l10n:zh`） | 產生所有中文版本並套用 **繁體中文（`zh-TW`）** 至主文件與輔助腳本 |
| `node scripts/zh-l10n.js --lang zh-CN` | 套用 **簡體中文（`zh-CN`）** 至主文件與輔助腳本 |
| `node scripts/zh-l10n.js --lang pt-BR`（或 `--restore`） | 還原主文件與輔助腳本為原始葡萄牙文 |
| `node scripts/zh-l10n.js --verify`（或 `npm run l10n:verify`） | 驗證所有文件、13 張圖片參照、UTF-8 編碼、授權全文與中文完整性 |
| `node scripts/zh-l10n.js --status` | 檢視目前啟用語系與各語系檔案狀態 |
| `node scripts/zh-l10n.js --help` | 顯示中文命令列說明 |

Windows PowerShell 使用者亦可直接使用包裝腳本：

```powershell
.\scripts\zh-l10n.ps1                # 預設套用繁體中文 (zh-TW)
.\scripts\zh-l10n.ps1 -Lang zh-CN    # 切換為簡體中文
.\scripts\zh-l10n.ps1 -Verify        # 執行完整性驗證
.\scripts\zh-l10n.ps1 -Status        # 檢視目前語言狀態
.\scripts\zh-l10n.ps1 -Restore       # 還原原始葡萄牙文
```

## 自動追蹤與同步原作者更新

為確保本中文化倉庫持續跟進原作者 [XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco) 的新功能與修復，同時避免意外破壞繁簡中文在地化，本專案內建了自動化上游追蹤與同步機制：

1. **GitHub Actions 每日自動追蹤（`.github/workflows/sync-upstream.yml`）：**
   - 每日台北／香港時間 **09:00（UTC+8）** 自動檢查原作者 `main` 分支與標籤，亦可於 GitHub **Actions** 頁面手動觸發（可切換 `auto_merge` 決定是否於驗證全數通過後自動合併至 `main`，或改為建立 Pull Request 供人工審核）。
   - **鏡像分支（`upstream-mirror`）：** 每次執行皆會同步更新 `upstream-mirror` 分支，使其始終與原作者最新 `main` 保持完全一致，方便隨時比對上游差異。
   - **安全驗證與衝突保護：** 偵測到新提交時，會於 Windows 環境自動嘗試合併並執行 `npm run l10n:verify` 與 `npm test`；全部通過才自動合併至 `main`（或建立 PR）並發送提醒 Issue。若發生合併衝突或驗證未通過，則立即安全中止合併，並自動建立（不重複洗版）標記 `upstream-sync` 的中文 Issue，附上差異比較連結、衝突檔案清單與可直接貼入 Antigravity 補齊漢化的指令。
2. **本機一鍵檢查與同步腳本（`scripts/sync-upstream.ps1`）：**
   Windows 使用者亦可隨時於專案根目錄手動檢查或同步上游進度：
   ```powershell
   .\scripts\sync-upstream.ps1                # 安全唯讀：僅抓取 upstream 並顯示新提交摘要（不修改工作區）
   .\scripts\sync-upstream.ps1 -Merge         # 嘗試安全合併 upstream/main，並執行 l10n:verify 與 npm test
   .\scripts\sync-upstream.ps1 -Merge -Push   # 合併與全部驗證通過後自動推送至 origin
   ```

## 從原始碼建置

需要 **Node.js 20+** 與 Windows 作業系統。

```powershell
git clone https://github.com/XerifeTech-code/xerife-teledisco.git
cd xerife-teledisco
npm install
```

1. **申請 Telegram 應用程式金鑰：** 前往 [my.telegram.org](https://my.telegram.org) → *API development tools* 建立應用程式，並寫入您的 `api_id`／`api_hash`（將加密儲存在不納入版本控制的 `src/chave-api.dat` 中）：
   ```powershell
   node build/definir-chave.js <api_id> <api_hash>
   ```
   切勿使用 Telegram 官方應用程式的金鑰（此舉違反條款且可能導致帳號遭封鎖）。
2. **相依外部程式**放置於 `vendor/`（因屬二進位執行檔而未納入儲存庫）：
   - `vendor/rclone.exe` — [rclone Windows 64 位元版](https://rclone.org/downloads/)（MIT）
   - `vendor/winfsp.msi` — [WinFsp 2.x](https://github.com/winfsp/winfsp/releases)（GPLv3 附加 FLOSS 例外條款）
3. 執行、驗證與建置：
   - `rodar.bat` — 以開發模式啟動應用程式
   - `npm test` — 執行自動化測試（實際磁碟機掛載測試需要 WinFsp）
   - `npm run l10n:verify` — 驗證中文文件與在地化腳本完整性
   - `build.bat` — 於 `dist\` 產生安裝程式與可攜版執行檔

## 專案結構

| 資料夾／檔案 | 說明 |
|---|---|
| `main.js`、`preload.js` | Electron 主程序、系統匣與渲染程序安全橋接 |
| `renderer/` | 使用者介面（HTML、CSS、JS）與介面語系檔（`renderer/locales/`） |
| `src/i18n.js`、`src/locales/` | 核心多語系引擎與後端語系字典（`zh-TW`、`zh-CN`、`pt-BR`） |
| `src/engine.js` | 核心調度引擎：整合登入、索引、伺服器、掛載與同步 |
| `src/telegram.js` | Telegram 連線（GramJS）、分段上傳與讀取、預覽快取 |
| `src/webdav.js` | 供虛擬磁碟機使用的本機 WebDAV 伺服器 |
| `src/index-store.js` | 資料夾與檔案索引管理 |
| `src/mount.js` | 透過 rclone + WinFsp（或 `net use`）進行掛載 |
| `src/sync.js`、`src/pastas.js` | 對話同步與「資料夾 = 私人頻道」雙向管理 |
| `src/previas.js`、`src/miniaturas.js` | 預載快取與背景圖示／縮圖預載器 |
| `src/cifra.js` | 選用檔案加密模組（密碼保護金鑰庫、AES-256） |
| `scripts/` | 中文文件與腳本在地化工具（`zh-l10n.js`、`zh-l10n.ps1`、譯文資料）與上游同步腳本（`sync-upstream.ps1`） |
| `.github/workflows/` | GitHub Actions 自動化工作流程：每日追蹤同步上游（`sync-upstream.yml`）與自動建置發布 Windows 中文安裝檔（`release.yml`） |
| `test/` | 自動化測試套件（`npm test`） |
| `build/` | 應用程式圖示、NSIS 安裝腳本（WinFsp 與中文安裝介面）與金鑰寫入工具 |
| `docs/imagens/` | 本說明文件使用的截圖與架構圖 |

重要開發規範：切勿在 Electron 主程序中對磁碟機代號使用 `fs.*Sync` 同步 API。由於主程序本身負責提供該磁碟機的檔案服務，同步呼叫會造成死鎖（deadlock），請一律使用 `fs.promises`。

## 安全性與隱私

- **每位使用者皆使用個人帳號。** 私人頻道、索引與工作階段僅存放在使用者自己的電腦與帳號內。
- **工作階段由 Windows 加密保護**（透過 Electron `safeStorage` 呼叫 DPAPI），並附帶設定檔備份。電腦遺失時，可直接於手機 **設定 › 裝置** 強制登出。
- **選用檔案加密**以您自訂的密碼加密檔案內容，連 Telegram 亦無法讀取。
- **程式絕不索取帳號登入密碼**，僅需要 Telegram 驗證碼，或於您啟用兩步驟驗證時輸入兩步驟密碼。
- **零遙測、無中繼伺服器：** 您的電腦直接與 Telegram 通訊，不經過任何 Xerife Tech 伺服器。
- **測試版提醒：** TeleDisco 仍在測試階段，切勿將其作為重要檔案的唯一儲存處。Telegram 本身亦非專職備份服務，請務必將不可取代的資料進行多處備份。

## 授權與致謝

- **原始專案與原作者：** 由 **Xerife Tech** 開發 · [https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco) · [youtube.com/@xerifetech](https://www.youtube.com/@xerifetech)
- **本儲存庫（`xerife-teledisco-ZH`）：** 基於上述原始專案製作之中文在地化版本，遵循原始授權條款並完整保留原作者署名。

個人與工作用途皆免費使用；詳見 [LICENCA.txt](LICENCA.txt)（[繁體中文參考譯文](LICENCA.zh-TW.txt) · [原始條文](LICENCA.pt-BR.txt)）。本專案與 Telegram 無關聯。

使用開源元件：[Electron](https://www.electronjs.org/)、[GramJS](https://github.com/gram-js/gramjs)（MIT）、[rclone](https://rclone.org/)（MIT）與 [WinFsp](https://winfsp.dev/)（GPLv3 附加 FLOSS 例外條款；授權條文見 `vendor/LICENSE-winfsp.txt`）。
