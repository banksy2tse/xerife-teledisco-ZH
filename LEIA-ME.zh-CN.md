[繁體中文](LEIA-ME.zh-TW.md) | **简体中文** | [Português (Original)](LEIA-ME.pt-BR.md)

# Xerife TeleDisco（中文本地化版）— 开发笔记（v0.10.0 beta）

> **来源声明：** 本仓库（`xerife-teledisco-ZH`）为基于原作者 **Xerife Tech** 原始项目制作的中文本地化版本。原作者原始仓库：[https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco)。

项目概览、下载方式、界面截图与构建指南请参阅 [README.md](README.md)。

## 重要代码规范

- 切勿在主进程中对盘符路径调用 `fs.*Sync`：主进程本身负责提供该盘符的文件服务，同步调用会导致整个进程死锁（deadlock）。请一律使用 `fs.promises`。
- 应用密钥（`src/chave-api.dat`）随每次构建生成，**不可提交到代码仓库**。请通过 `node build/definir-chave.js <api_id> <api_hash>` 写入，严禁使用 Telegram 官方客户端的密钥。
- 发布版本中不得包含任何个人隐私数据：手机号示例统一使用通用占位号码（简体中文为 `+86 138 0013 8000`，繁体中文为 `+886 912 345 678`，巴西葡萄牙语为 `+55 00 00000-0000`）。
- `vendor/rclone.exe` 与 `vendor/winfsp.msi` 会打包进 `.exe` 安装文件中，但不纳入 Git 版本控制。
- 应用数据路径：安装版位于 `%APPDATA%\xerife-teledisco\dados`；便携版位于 `.exe` 同级目录下的 `TeleDisco-dados`（其中的 `registro.log` 可用于排查诊断）。

## 常用命令

- `rodar.bat` — 以开发模式运行应用
- `npm test` — 运行自动化测试（涵盖同步、文件夹、登录／缓存、图标以及基于模拟存储的真实驱动器测试；最后一项需要 WinFsp）
- `npm run l10n:zh` / `node scripts/zh-l10n.js` — 生成并应用中文文档与辅助脚本（支持 `--lang zh-TW|zh-CN|pt-BR`、`--verify`、`--status`、`--restore`、`--help`）
- `npm run l10n:verify` — 校验中文文档、图片引用与脚本完整性
- `build.bat` — 生成 `dist\Xerife-TeleDisco-<版本>-instalador.exe` 与 `-portatil.exe`
- `publicar-github.ps1` — 推送代码并创建包含两个 `.exe`（使用固定文件名以支持 `latest` 下载链接）的 GitHub Release

## 版本历史

- **0.10.0 beta**（2026/12/06）— **直接上传**：rclone 改用 `--vfs-cache-mode=off`（已验证文件资源管理器、`copy`、`robocopy`、`Copy-Item` 和 `CopyFileEx` 均工作正常；`minimal` 模式仍会将完整文件写入磁盘，因为 Windows 会以读写模式打开文件），服务端直接将 PUT 数据流式上传至 Telegram（`telegram.js` 中的 `novoEnvio`：每片 512 KB 调用 SaveFilePart／SaveBigFilePart、6 路并发、无临时文件；无 Content-Length 时采用 `-1` 直至最后一片）。保留“使用磁盘缓存”选项（旧版 full 模式），支持自定义缓存大小与**缓存文件夹**；预载缓存大小可在 0 至 10 GB 间自由设定。**可选文件加密**（`src/cifra.js`）：逐文件 AES-256-CTR 加密，主密钥经密码封装（scrypt + GCM）存于索引的 `meta.cifra`，本机密钥通过 DPAPI 保存于 `chaveCifra`；Telegram 端显示随机 `.tdc` 文件名及 `🔒` 说明。**同步计划**：支持固定间隔（5 分钟至 24 小时）或每日固定时刻。登录持久化更稳健：解密失败的凭据保留原样，新增 `config.json.bak` 备份，并在缺少 DPAPI 时回退至本地 AES-GCM 加密。在应用界面、README 与 Release 中加入测试版提示。新增测试 `test-envio-cifra.js`。
- **0.9.3**（2026/12/04）— 修复“文件夹 = 私人频道”列表中名称与状态对齐（对 `div` 应用 CSS `.conv`）。完成 GitHub 发布准备：带截图的 README、`LICENCA.txt` 以及 `vendor/` 中的 rclone 许可文件。
- **0.2.4**（2026/11/27）— 支持解析新版 my.telegram.org 页面密钥；若应用已存在则不再重复创建（每账号仅限 1 个）；窗口自动读取页面文本并关闭；若未能提取密钥则保存 `dadosmytg-pagina.txt` 以便诊断。
- **0.3.0**（2026/11/28）— 应用密钥内置于 `src/chave-api.dat`（不提交至仓库）：应用启动后直接进入二维码／手机号登录页，移除激活页面；`/apps` 页面解析器同时支持读取 `data-value`。
- **0.4.0**（2026/11/28）— **同步功能**：将所选“收藏夹（已保存的消息）”、群组和频道中的文件导入 `\Telegram\<会话>\<照片|视频|音乐|文档|程序|压缩包|其他>` 而无需重传（分片记录 `chat` + `msgId`；在磁盘中删除文件绝不会删除 Telegram 原始消息）。各会话基于 `lastId` 增量同步，每 15 分钟自动执行。**多台电脑同步**：频道索引每 1 分钟及每次备份前进行三方合并（基准文件位于 `dados\indice-base.json`）；所选同步会话配置随索引（`meta.sync`）一同同步。测试文件：`test/test-sync.js`。
- **0.5.0**（2026/11/28）— 公开发布版本：仅保留二维码与手机号登录（移除激活页、`my-telegram.js` 及官方网页窗口）。使用通用手机号示例并新增手机号输入预览，确保应用不含任何个人数据。每位用户独立使用个人账号：频道、索引与会话仅存于本人电脑与账号。
- **0.6.0**（2026/11/28）— 内置 WinFsp 2.2（`vendor/winfsp.msi`，由 Navimatics 签名；许可正文见 `vendor/LICENSE-winfsp.txt`）。安装程序在缺少 WinFsp 时自动安装（`build/installer.nsh`）；应用本体（含便携版）在首次挂载时也会自动安装，并提供“安装 WinFsp”按钮，安装后自动重新以完整模式挂载。
- **0.7.0**（2026/11/28）— **文件夹 = 私人频道**（`src/pastas.js`，索引存于 `meta.pastas`）：每个根目录文件夹（`\Telegram` 除外）都会对应一个私人频道，其内文件与子文件夹均存入该频道（分片含 `chat` + `dono: true`）。用户个人创建的私人频道（广播频道、创建者身份、无公开 `@` 用户名，包括手机端新建频道）自动映射为文件夹；频道中发送的文件会出现在对应文件夹（说明带 `📁 /路径` 表示由磁盘上传，仅在 10 分钟后按原路径导入），频道中删除则从文件夹移除，重命名文件夹与频道双向同步，移动文件到文件夹时直接转发至对应频道而免重传。删除整个文件夹仅解除关联（保留频道），可在“同步”页签点击“重新找回”。历史已有文件夹会在首次运行时自动分配频道（`meta.pastasMigradas`）。每 2 分钟执行一轮同步，每 15 分钟全量同步时核对删除项。测试文件：`test/test-pastas.js`。
- **0.8.0**（2026/11/28）— **真正可靠的登录保持**：启动时进入“正在重连”（新状态），期间界面不会启动二维码流程（修复此前二维码打断重连的问题）；二维码与手机号登录使用独立空会话客户端，不覆盖已保存会话；开机无网时自动退避重试（5 秒、10 秒……上限 30 秒），仅当 Telegram 明确告知会话失效（`sessaoValida`）时才要求重新登录。新增“使用其他账号登录”按钮。**预载缓存**（`src/previas.js`，位于 `dados\previas`，上限 1 GB，按最旧淘汰）：缓存每个文件开头 1 MB 以及视频末尾片段；列举文件夹（PROPFIND）时批量拉取消息元数据并在后台下载照片／视频／音乐／PDF／Office／exe 预览片段（3 路并发，优先当前打开的文件夹）。“选项”中新增“清除预载缓存”按钮。测试文件：`test/test-login-cache.js`。
- **0.9.0**（2026/11/28）— **快速图标与缩略图**。此前卡顿原因：Windows 绘制图标仅需读取约 64 KB，但 rclone 预读 16 MB（`--buffer-size`）且服务器每文件并发拉取 4 个分片——在 30 个文件的目录中会同时向 Telegram 发起约 120 个请求。现调整为 `--buffer-size=1M`，且 `readRange` 初始仅拉取 1 个分片，仅当检测到连续读取（复制／视频播放）时才提升至 4 路并发。针对 `.exe`／`.dll` 解析 PE 头并额外缓存图标资源段（大体积程序通常位于文件末尾）；PDF／Office／EPUB／ZIP 亦缓存末尾片段。**后台预加载器**（`src/miniaturas.js`）：独立低优先级 PowerShell 进程逐一请求 Windows（`IShellItemImageFactory`）生成整盘缩略图与图标，写入系统 thumbcache／iconcache。当前打开的文件夹优先处理，进度保存于 `dados\miniaturas.json`。“选项”提供开关可停用预加载。测试文件：`test/test-icones.js`。
- **0.9.1**（2026/11/28）— 预载缓存与缩略图预加载器的后台下载在界面中自动隐藏（仅展示超过 8 MB 的真实复制／打开下载）。新增 `Engine._atividadeVisivel`。
- **0.9.2**（2026/11/28）— 登录阶段为 `me()` 与 `ensureChannel()` 增加超时保护（30 秒／60 秒）：若 Telegram 无响应则自动重连重试，避免长时间停留在“正在登录...”。
- **0.2.3**（2026/11/27）— 模拟浏览器方式在 my.telegram.org 创建应用（携带 `/apps` referer、名称不含 `Tele`），将返回结果写入日志；若被 Telegram 拒绝，则在应用内打开已登录并填好表单的官方页面（单击 Create application 即可，无需再次输入验证码）。
- **0.2.2**（2026/11/26）— 自动去除区号前导 `0`（如 `+55 0 92...`），提交前展示号码预览，并提前校验不完整号码以避免消耗 Telegram 尝试次数。
- **0.2.1**（2026/11/26）— 接受任意格式的手机号输入（未写国际区号默认按 `+55` 处理），错误同时显示在界面与日志中。
- **0.2.0**（2026/11/26）— 新增二维码（默认）与手机号登录、内置应用密钥、登录后自动挂载磁盘并自动选择空闲盘符。
- **0.1.0**（2026/11/26）— 首个版本：登录、私人频道、磁盘挂载、超 2 GB 分片存储、频道索引备份、系统托盘、安装程序与便携版。
