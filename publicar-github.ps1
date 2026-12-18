# 將 Xerife TeleDisco 發布至 GitHub：推送原始碼與 README，並在 Releases 頁面上傳固定檔名的安裝程式與可攜版
# （Xerife-TeleDisco-Instalador.exe / Xerife-TeleDisco-Portatil.exe），使下方連結始終指向最新版本：
#   https://github.com/<帳號>/xerife-teledisco/releases/latest/download/Xerife-TeleDisco-Instalador.exe
# 用法：請先執行 build.bat，再執行：  .\publicar-github.ps1
param([string]$Repo = "xerife-teledisco")
$ErrorActionPreference = "Continue"   # gh 會將警告輸出至 stderr，PowerShell 5.1 預設會視為錯誤
Set-Location $PSScriptRoot

$Versao = (Get-Content package.json -Raw -Encoding UTF8 | ConvertFrom-Json).version
$inst = "dist\Xerife-TeleDisco-$Versao-instalador.exe"
$port = "dist\Xerife-TeleDisco-$Versao-portatil.exe"
if (-not (Test-Path $inst) -or -not (Test-Path $port)) { "找不到版本 $Versao 的 .exe 檔案（請先執行 build.bat）"; exit 1 }

# 安全檢查：應用程式金鑰與使用者登入資料絕不可提交至儲存庫
$proibidos = git ls-files 2>$null | Select-String -Pattern 'chave-api\.dat$|TeleDisco-dados|config\.json$|registro\.log$'
if ($proibidos) { "已中止：Git 中發現敏感檔案：$proibidos"; exit 1 }

gh auth status | Out-Null
$login = gh api user --jq .login
$id = gh api user --jq .id
"帳號：$login  |  版本 $Versao"

if (-not (Test-Path ".git")) { git init -b main | Out-Null }
git config user.name "Xerife Tech"
git config user.email "$id+$login@users.noreply.github.com"   # GitHub 隱私電子郵件
git add -A
$proibidos = git diff --cached --name-only | Select-String -Pattern 'chave-api\.dat$|TeleDisco-dados|config\.json$|registro\.log$'
if ($proibidos) { "已中止：待提交內容中發現敏感檔案：$proibidos"; exit 1 }
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { git commit -q -m "Xerife TeleDisco $Versao" -m "直接上傳免佔 C 槽快取、自動清理舊快取、選用檔案加密、同步排程、自訂快取容量與資料夾、更穩定的登入保存、測試版警告與完整中文在地化。" }

$desc = "將 Telegram 變成 Windows 上的無限容量硬碟：檔案總管磁碟機、QR Code 登入、資料夾對應私人頻道、同步與多機共用。免費支援繁體／簡體中文與葡萄牙文。由 Xerife Tech 開發。"
$existe = gh repo view "$login/$Repo" --json name 2>$null
if (-not $existe) {
    gh repo create "$login/$Repo" --public --source . --remote origin --description $desc --homepage "https://www.youtube.com/@xerifetech"
} elseif (-not (git remote 2>$null | Select-String origin)) {
    git remote add origin "https://github.com/$login/$Repo.git"
}
git push -u origin main

gh repo edit "$login/$Repo" --add-topic telegram --add-topic windows --add-topic cloud-storage --add-topic virtual-drive --add-topic electron --add-topic rclone --add-topic winfsp --add-topic backup --add-topic pt-br --add-topic zh-tw --add-topic zh-cn

# 建立固定檔名複本以供 Release 上傳
$tmp = Join-Path $env:TEMP "teledisco-release"
New-Item -ItemType Directory -Force $tmp | Out-Null
$a1 = Join-Path $tmp "Xerife-TeleDisco-Instalador.exe"; $a2 = Join-Path $tmp "Xerife-TeleDisco-Portatil.exe"
Copy-Item $inst $a1 -Force
Copy-Item $port $a2 -Force

$notas = @"
## Xerife TeleDisco $Versao (beta)

> [!WARNING]
> **測試版警告：請僅使用可承受遺失風險的檔案進行測試。** TeleDisco 仍處於測試階段，可能存在尚未被發現的錯誤。**只放入您願意承受遺失風險的檔案：** 切勿存放家庭照片、個人重要文件或任何檔案的唯一備份，重要資料請務必另存備份。

將 Telegram 變成 Windows 上的**無限容量硬碟**：在檔案總管中顯示為磁碟機代號，所有檔案皆儲存於您個人帳號的私人頻道中。

**下載項目：**
- **Xerife-TeleDisco-Instalador.exe：** 完整安裝版，建立捷徑、開機自動啟動並自動安裝 WinFsp。
- **Xerife-TeleDisco-Portatil.exe：** 免安裝可攜版，資料存放於 `.exe` 同目錄的 `TeleDisco-dados` 資料夾。

支援 Windows 10 與 11（64 位元）。支援 **QR Code** 或手機號碼登入，並會自動保留登入狀態。

**主要特色：** 檔案總管無限容量磁碟機（大檔自動分段）、同步「已儲存的訊息」／群組／頻道並依類型分類、資料夾對應私人頻道（手機建立的私人頻道也會變成資料夾）、多台電腦同步同一磁碟機、背景預載圖示與縮圖、內建繁體中文／簡體中文／葡萄牙文介面。

**${Versao} 更新內容：**
- **直接上傳（不佔滿 C 槽）：** 複製檔案至磁碟機時直接串流上傳至 Telegram，不建立本機暫存檔或磁碟快取。複製進度依實際上傳速度前進；若偏好快速複製，可至 **選項 › 使用磁碟快取** 切換並自訂快取上限與存放資料夾（可指向其他磁碟）。
- **自動清理舊快取：** 舊版本可能殘留未清理的快取資料夾（測試中曾超過 40 GB），現於掛載磁碟機時自動清除（保留尚有待上傳檔案的資料夾）。
- **選用檔案加密：** 於選項開啟後，檔案上傳前先在本機以 AES-256 加密。Telegram 端僅留存隨機檔名的密文，無人（包含 Telegram 本身）可開啟，僅能透過 TeleDisco 搭配您的帳號與密碼解密。預設關閉。
- **同步排程：** 每 5 分鐘至每日 1 次，或每天於指定時間自動同步。
- **可自訂預載快取上限**（從關閉到 10 GB）。
- **更穩定的保留登入：** 自動備份設定檔，即使 Windows 偶發讀取失敗也不會遺失登入狀態。
- **完整中文多語系支援：** 安裝精靈、應用程式介面、系統匣、日誌與專案文件皆支援繁體中文與簡體中文即時切換。
- 修正項目：縮圖預載器不再反覆重試卡住的檔案；讀取期間覆蓋檔案不再中斷讀取；日誌完整記錄每次上傳的大小與耗時。

若 Windows 顯示「Windows 已保護您的電腦」，請點擊 **其他資訊 › 仍要執行**（本程式未購買付費數位簽章）。

由 **Xerife Tech** 開發 · https://www.youtube.com/@xerifetech
"@
$tag = "v$Versao"
gh release view $tag --repo "$login/$Repo" 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) { gh release upload $tag $a1 $a2 --repo "$login/$Repo" --clobber; $nf = Join-Path $tmp "notas.md"; [IO.File]::WriteAllText($nf, $notas, (New-Object Text.UTF8Encoding $false)); gh release edit $tag --repo "$login/$Repo" --notes-file $nf }
else { $nf = Join-Path $tmp "notas.md"; [IO.File]::WriteAllText($nf, $notas, (New-Object Text.UTF8Encoding $false)); gh release create $tag $a1 $a2 --repo "$login/$Repo" --title "Xerife TeleDisco $Versao (beta)" --notes-file $nf --latest }
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue

"完成：https://github.com/$login/$Repo"
"發布頁面：https://github.com/$login/$Repo/releases/tag/$tag"
"安裝程式連結：https://github.com/$login/$Repo/releases/latest/download/Xerife-TeleDisco-Instalador.exe"
"可攜版連結：https://github.com/$login/$Repo/releases/latest/download/Xerife-TeleDisco-Portatil.exe"
