@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "D:\IA\tools\node\node.exe" set "PATH=D:\IA\tools\node;%PATH%"
if not exist node_modules\electron (
  echo [Xerife TeleDisco] 尚未偵測到 Electron，正在安裝相依套件...
  call npm install
)
echo [Xerife TeleDisco] 正在以開發模式啟動應用程式...
start "" npx electron .
