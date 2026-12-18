; 安裝 Xerife TeleDisco 時一併安裝 WinFsp（支援無檔案大小限制的虛擬磁碟機）。
; 僅在尚未安裝 WinFsp 時執行；Windows 會提示要求系統管理員權限。
!pragma warning push
!pragma warning disable 6030

!ifdef LANG_TRADCHINESE
  LangString TELEDISCO_WINFSP_INSTALL ${LANG_TRADCHINESE} "正在安裝 WinFsp（虛擬磁碟機元件）..."
  LangString TELEDISCO_WINFSP_CODE ${LANG_TRADCHINESE} "WinFsp 安裝結果代碼："
!else
  LangString TELEDISCO_WINFSP_INSTALL 1028 "正在安裝 WinFsp（虛擬磁碟機元件）..."
  LangString TELEDISCO_WINFSP_CODE 1028 "WinFsp 安裝結果代碼："
!endif

!ifdef LANG_SIMPCHINESE
  LangString TELEDISCO_WINFSP_INSTALL ${LANG_SIMPCHINESE} "正在安装 WinFsp（虚拟驱动器组件）..."
  LangString TELEDISCO_WINFSP_CODE ${LANG_SIMPCHINESE} "WinFsp 安装结果代码："
!else
  LangString TELEDISCO_WINFSP_INSTALL 2052 "正在安装 WinFsp（虚拟驱动器组件）..."
  LangString TELEDISCO_WINFSP_CODE 2052 "WinFsp 安装结果代码："
!endif

!ifdef LANG_PORTUGUESEBR
  LangString TELEDISCO_WINFSP_INSTALL ${LANG_PORTUGUESEBR} "Instalando o WinFsp (componente da unidade de disco)..."
  LangString TELEDISCO_WINFSP_CODE ${LANG_PORTUGUESEBR} "WinFsp: código "
!else
  LangString TELEDISCO_WINFSP_INSTALL 1046 "Instalando o WinFsp (componente da unidade de disco)..."
  LangString TELEDISCO_WINFSP_CODE 1046 "WinFsp: código "
!endif

!ifdef LANG_ENGLISH
  LangString TELEDISCO_WINFSP_INSTALL ${LANG_ENGLISH} "Installing WinFsp (virtual drive component)..."
  LangString TELEDISCO_WINFSP_CODE ${LANG_ENGLISH} "WinFsp exit code: "
!else
  LangString TELEDISCO_WINFSP_INSTALL 1033 "Installing WinFsp (virtual drive component)..."
  LangString TELEDISCO_WINFSP_CODE 1033 "WinFsp exit code: "
!endif

!pragma warning pop

!macro customInstall
  IfFileExists "$PROGRAMFILES32\WinFsp\bin\winfsp-x64.dll" teledisco_winfsp_ok 0
  IfFileExists "$PROGRAMFILES64\WinFsp\bin\winfsp-x64.dll" teledisco_winfsp_ok 0
  IfFileExists "$INSTDIR\resources\vendor\winfsp.msi" 0 teledisco_winfsp_ok
    DetailPrint "$(TELEDISCO_WINFSP_INSTALL)"
    ExecWait '"$SYSDIR\msiexec.exe" /i "$INSTDIR\resources\vendor\winfsp.msi" /passive /norestart' $0
    DetailPrint "$(TELEDISCO_WINFSP_CODE)$0"
  teledisco_winfsp_ok:
!macroend
