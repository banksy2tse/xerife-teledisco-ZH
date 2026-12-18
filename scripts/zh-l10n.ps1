<#
.SYNOPSIS
    Xerife TeleDisco 中文在地化腳本 Windows PowerShell 包裝工具。
.DESCRIPTION
    呼叫 scripts/zh-l10n.js 進行專案文件（README / LEIA-ME / LICENCA）與輔助腳本的繁簡中文切換、驗證與還原。
.EXAMPLE
    .\scripts\zh-l10n.ps1
    .\scripts\zh-l10n.ps1 -Lang zh-CN
    .\scripts\zh-l10n.ps1 -Verify
    .\scripts\zh-l10n.ps1 -Status
    .\scripts\zh-l10n.ps1 -Restore
#>
param(
    [ValidateSet('zh-TW', 'zh-CN', 'pt-BR')]
    [string]$Lang,
    [switch]$Verify,
    [switch]$Status,
    [switch]$Restore,
    [switch]$Help,
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ExtraArgs
)

$ErrorActionPreference = 'Stop'
try {
    [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
} catch {
    # 非互動式主機可略過編碼設定
}

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
    $nodeExe = $nodeCmd.Source
} elseif (Test-Path 'D:\IA\tools\node\node.exe') {
    $nodeExe = 'D:\IA\tools\node\node.exe'
} else {
    Write-Error '找不到 Node.js（node）。請先安裝 Node.js 20+ 後再執行本腳本。'
    exit 1
}

$scriptPath = Join-Path $PSScriptRoot 'zh-l10n.js'
if (-not (Test-Path $scriptPath)) {
    Write-Error "找不到核心在地化腳本：$scriptPath"
    exit 1
}

$cliArgs = New-Object System.Collections.Generic.List[string]
if ($Help) { $cliArgs.Add('--help') }
if ($Verify) { $cliArgs.Add('--verify') }
if ($Status) { $cliArgs.Add('--status') }
if ($Restore) { $cliArgs.Add('--restore') }
if ($PSBoundParameters.ContainsKey('Lang')) {
    $cliArgs.Add('--lang')
    $cliArgs.Add($Lang)
}
if ($ExtraArgs) {
    foreach ($a in $ExtraArgs) {
        $cliArgs.Add($a)
    }
}

& $nodeExe $scriptPath @cliArgs
exit $LASTEXITCODE
