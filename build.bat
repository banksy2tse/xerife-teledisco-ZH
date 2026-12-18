@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "D:\IA\tools\node\node.exe" set "PATH=D:\IA\tools\node;%PATH%"
echo [Xerife TeleDisco] 正在安裝相依套件...
call npm install
if errorlevel 1 (
  echo [錯誤] npm install 執行失敗。
  pause
  exit /b 1
)
echo [Xerife TeleDisco] 正在建置安裝程式與可攜版...
call npm run dist
if errorlevel 1 (
  echo [錯誤] npm run dist 建置失敗。
  pause
  exit /b 1
)
echo.
echo 完成：請查看 dist\ 資料夾
pause
