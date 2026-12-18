<#
.SYNOPSIS
    Xerife TeleDisco 本機一鍵檢查與安全同步原作者更新工具。
.DESCRIPTION
    檢查原作者倉庫（XerifeTech-code/xerife-teledisco）是否有尚未合併的新提交。
    預設為安全唯讀模式，僅抓取 upstream 並顯示差異摘要，不會修改工作區檔案。
    加上 -Merge 參數時，會於確認工作區乾淨後嘗試安全合併 upstream/main，
    並自動執行 npm run l10n:verify 與 npm test 驗證漢化與功能完整性；
    若發生合併衝突會自動中止合併（git merge --abort）並列印衝突檔案清單，確保倉庫維持乾淨狀態。
.EXAMPLE
    .\scripts\sync-upstream.ps1
    .\scripts\sync-upstream.ps1 -Merge
    .\scripts\sync-upstream.ps1 -Merge -Push
    .\scripts\sync-upstream.ps1 -Help
#>
[CmdletBinding()]
param(
    [switch]$Merge,
    [switch]$Push,
    [switch]$SkipTests,
    [string]$UpstreamUrl = 'https://github.com/XerifeTech-code/xerife-teledisco.git',
    [switch]$Help
)

$ErrorActionPreference = 'Stop'
if (Get-Variable -Name PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) {
    $PSNativeCommandUseErrorActionPreference = $false
}

try {
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [Console]::InputEncoding  = $utf8NoBom
    [Console]::OutputEncoding = $utf8NoBom
    $OutputEncoding           = $utf8NoBom
} catch {
    # 非互動式主機可略過終端機編碼設定
}

if ($Help) {
    Write-Host ''
    Write-Host 'Xerife TeleDisco — 原作者上游追蹤與同步工具 (scripts/sync-upstream.ps1)' -ForegroundColor Cyan
    Write-Host ''
    Write-Host '用法：'
    Write-Host '  .\scripts\sync-upstream.ps1                僅檢查原作者是否有新更新（安全唯讀，不更動工作區）'
    Write-Host '  .\scripts\sync-upstream.ps1 -Merge         嘗試安全合併 upstream/main 並執行漢化校驗與測試'
    Write-Host '  .\scripts\sync-upstream.ps1 -Merge -Push   合併且驗證全部通過後，自動推送至 origin'
    Write-Host '  .\scripts\sync-upstream.ps1 -Merge -SkipTests  合併並僅執行 l10n:verify（略過 npm test）'
    Write-Host '  .\scripts\sync-upstream.ps1 -Help          顯示本說明訊息'
    Write-Host ''
    exit 0
}

function Invoke-Native {
    param(
        [Parameter(Mandatory = $true)][string]$FilePath,
        [string[]]$Arguments = @()
    )
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $lines = & $FilePath @Arguments 2>&1 | ForEach-Object { $_.ToString() }
        $code = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $prevEap
    }
    return New-Object PSObject -Property @{
        ExitCode = $code
        Output   = ($lines -join "`n").Trim()
    }
}

function Resolve-NpmCommand {
    $npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue
    if ($npmCmd) { return $npmCmd.Source }
    $npmCmd = Get-Command npm -ErrorAction SilentlyContinue
    if ($npmCmd) { return $npmCmd.Source }
    if (Test-Path 'D:\IA\tools\node\npm.cmd') { return 'D:\IA\tools\node\npm.cmd' }
    return $null
}

$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitCmd) {
    Write-Error '找不到 Git（git）。請先安裝 Git for Windows 後再執行本腳本。'
    exit 1
}

$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $repoRoot '.git'))) {
    Write-Error "找不到 Git 倉庫目錄：$repoRoot"
    exit 1
}

Push-Location $repoRoot
try {
    Write-Host ''
    Write-Host '=== Xerife TeleDisco 原作者上游同步檢查 ===' -ForegroundColor Cyan

    # 1. 驗證或設定 upstream 遠端
    $upstreamRepoDisplay = 'XerifeTech-code/xerife-teledisco'
    $remoteCheck = Invoke-Native 'git' @('remote', 'get-url', 'upstream')
    if ($remoteCheck.ExitCode -ne 0) {
        Write-Host "尚未設定 upstream 遠端，正在自動新增：$UpstreamUrl" -ForegroundColor Yellow
        $addRes = Invoke-Native 'git' @('remote', 'add', 'upstream', $UpstreamUrl)
        if ($addRes.ExitCode -ne 0) {
            Write-Error "新增 upstream 遠端失敗：$($addRes.Output)"
            exit 1
        }
    } else {
        $currentUpstream = $remoteCheck.Output.Trim()
        Write-Host "上游遠端（upstream）：$currentUpstream"
        if ($currentUpstream -ne $UpstreamUrl) {
            Write-Host "提醒：目前 upstream 網址與預設值（$UpstreamUrl）不同，將沿用目前設定。" -ForegroundColor Yellow
        }
    }

    # 2. 抓取原作者最新 main 與標籤（不更動本機工作區）
    Write-Host '正在抓取原作者倉庫最新進度（upstream/main 與 tags）...'
    $prevPrompt = $env:GIT_TERMINAL_PROMPT
    $env:GIT_TERMINAL_PROMPT = '0'
    try {
        $fetchRes = Invoke-Native 'git' @('fetch', 'upstream', '+refs/heads/main:refs/remotes/upstream/main', '--tags', '--force')
    } finally {
        $env:GIT_TERMINAL_PROMPT = $prevPrompt
    }
    if ($fetchRes.ExitCode -ne 0) {
        Write-Error "抓取 upstream/main 失敗，請檢查網路連線：`n$($fetchRes.Output)"
        exit 1
    }

    $currentBranch = (Invoke-Native 'git' @('rev-parse', '--abbrev-ref', 'HEAD')).Output.Trim()
    $headShortSha  = (Invoke-Native 'git' @('rev-parse', '--short', 'HEAD')).Output.Trim()
    $upstreamSha   = (Invoke-Native 'git' @('rev-parse', 'upstream/main')).Output.Trim()
    $shortSha      = (Invoke-Native 'git' @('rev-parse', '--short', 'upstream/main')).Output.Trim()
    $behindCount   = [int](Invoke-Native 'git' @('rev-list', '--count', 'HEAD..upstream/main')).Output.Trim()
    $aheadCount    = [int](Invoke-Native 'git' @('rev-list', '--count', 'upstream/main..HEAD')).Output.Trim()

    Write-Host "目前本機分支：$currentBranch（$headShortSha，領先原作者 $aheadCount 筆中文化提交）"
    Write-Host "原作者最新進度：upstream/main（$shortSha）"
    Write-Host ''

    # 3. 已完全同步
    if ($behindCount -eq 0) {
        Write-Host "✅ 已是最新狀態！目前與原作者倉庫 $upstreamRepoDisplay 完全同步（最新提交 $shortSha）。" -ForegroundColor Green
        Write-Host ''
        exit 0
    }

    # 4. 顯示原作者新增提交清單與 GitHub 比較連結
    $mergeBaseRes = Invoke-Native 'git' @('merge-base', 'HEAD', 'upstream/main')
    $compareUrl = if ($mergeBaseRes.ExitCode -eq 0 -and -not [string]::IsNullOrWhiteSpace($mergeBaseRes.Output)) {
        "https://github.com/$upstreamRepoDisplay/compare/$($mergeBaseRes.Output.Trim())...$upstreamSha"
    } else {
        "https://github.com/$upstreamRepoDisplay/commits/main"
    }

    Write-Host "🔔 偵測到原作者倉庫有 $behindCount 筆尚未合併的新提交：" -ForegroundColor Yellow
    Write-Host ''
    $logRes = Invoke-Native 'git' @('log', '--oneline', 'HEAD..upstream/main')
    if ($logRes.Output) {
        foreach ($line in ($logRes.Output -split "`r?`n")) {
            Write-Host "  • $line"
        }
    }
    Write-Host ''
    Write-Host "完整程式碼差異比較：$compareUrl" -ForegroundColor Cyan
    Write-Host ''

    if (-not $Merge) {
        Write-Host '目前為安全唯讀檢查模式，未修改任何本機檔案。'
        Write-Host '若要嘗試自動安全合併並驗證漢化與測試，請執行：'
        Write-Host '  .\scripts\sync-upstream.ps1 -Merge' -ForegroundColor Green
        Write-Host ''
        exit 0
    }

    # 5. -Merge 模式：先確認工作區完全乾淨
    $dirtyRes = Invoke-Native 'git' @('status', '--porcelain')
    if (-not [string]::IsNullOrWhiteSpace($dirtyRes.Output)) {
        Write-Host '❌ 偵測到本機工作區有尚未提交的變更，為避免資料遺失已取消自動合併。' -ForegroundColor Red
        Write-Host '請先執行 git commit 或 git stash 後再重新執行 .\scripts\sync-upstream.ps1 -Merge。'
        exit 1
    }

    Write-Host "正在嘗試安全合併 upstream/main（$shortSha）至 $currentBranch..." -ForegroundColor Cyan
    $mergeRes = Invoke-Native 'git' @('merge', '--no-edit', 'upstream/main')
    if ($mergeRes.ExitCode -ne 0) {
        $conflictRes = Invoke-Native 'git' @('diff', '--name-only', '--diff-filter=U')
        $conflictFiles = @($conflictRes.Output -split "`r?`n" | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })

        Invoke-Native 'git' @('merge', '--abort') | Out-Null

        Write-Host ''
        Write-Host '⚠️ 合併時偵測到檔案衝突，已自動執行 git merge --abort 還原工作區。' -ForegroundColor Yellow
        if ($conflictFiles.Count -gt 0) {
            Write-Host '發生衝突的檔案：' -ForegroundColor Yellow
            foreach ($cf in $conflictFiles) {
                Write-Host "  - $cf"
            }
        } elseif ($mergeRes.Output) {
            Write-Host $mergeRes.Output
        }
        Write-Host ''
        Write-Host '建議處理方式：'
        Write-Host '  1. 手動執行 git merge upstream/main 逐一解決衝突並更新繁簡中文翻譯；或'
        Write-Host "  2. 參考差異比較（$compareUrl），請 Antigravity 協助合併並補齊漢化。"
        Write-Host ''
        exit 2
    }

    Write-Host '✅ Git 合併完成（無檔案衝突）！開始執行漢化校驗與自動化測試...' -ForegroundColor Green
    Write-Host ''

    $npmExe = Resolve-NpmCommand
    if (-not $npmExe) {
        Write-Error '找不到 npm。請先安裝 Node.js 20+ 後手動執行 npm run l10n:verify 與 npm test。'
        exit 1
    }

    Write-Host '[1/2] 執行中文在地化完整性校驗（npm run l10n:verify）...'
    & $npmExe run l10n:verify
    $l10nExit = $LASTEXITCODE
    if ($l10nExit -ne 0) {
        Write-Host ''
        Write-Host "❌ 漢化校驗未通過（exit $l10nExit）。請檢查並更新 scripts/translations/ 與語系檔，或執行 git reset --hard ORIG_HEAD 回復合併前狀態。" -ForegroundColor Red
        exit $l10nExit
    }

    if (-not $SkipTests) {
        Write-Host ''
        Write-Host '[2/2] 執行自動化測試套件（npm test）...'
        & $npmExe test
        $testExit = $LASTEXITCODE
        if ($testExit -ne 0) {
            Write-Host ''
            Write-Host "❌ 自動化測試未通過（exit $testExit）。請檢視失敗訊息，或執行 git reset --hard ORIG_HEAD 回復合併前狀態。" -ForegroundColor Red
            exit $testExit
        }
    } else {
        Write-Host '[2/2] 已依 -SkipTests 參數略過 npm test。' -ForegroundColor Yellow
    }

    Write-Host ''
    Write-Host '✅ 合併與驗證全部通過！' -ForegroundColor Green
    Write-Host '提醒：建議檢視上述 Compare 連結，確認原作者是否有新增需要翻譯的中文介面文字或文件。' -ForegroundColor Yellow

    if ($Push) {
        Write-Host ''
        Write-Host "正在推送 $currentBranch 至 origin..." -ForegroundColor Cyan
        & git push origin $currentBranch
        if ($LASTEXITCODE -ne 0) {
            Write-Error "推送至 origin $currentBranch 失敗（exit $LASTEXITCODE）。"
            exit $LASTEXITCODE
        }
        Write-Host "✅ 已成功推送至 origin/$currentBranch！" -ForegroundColor Green
    } else {
        Write-Host "確認無誤後，請執行：git push origin $currentBranch"
    }
    Write-Host ''
    exit 0
} finally {
    Pop-Location
}
