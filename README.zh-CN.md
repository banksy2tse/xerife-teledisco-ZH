<p align="center">
  <a href="README.zh-TW.md">繁體中文</a> &nbsp;|&nbsp;
  <b>简体中文</b> &nbsp;|&nbsp;
  <a href="README.pt-BR.md">Português (Original)</a>
</p>

<p align="center">
  <img src="assets/icon.png" width="128" alt="Xerife TeleDisco 图标">
</p>

<h1 align="center">Xerife TeleDisco（中文本地化版）</h1>

<p align="center">
  <b>将 Telegram 变成 Windows 上的无限容量硬盘。</b><br>
  在文件资源管理器中挂载为本地盘符（例如 <code>T:</code>），所有文件均保存在您个人 Telegram 账号的私人频道中。
</p>

<p align="center">
  🌐 本仓库（<code>xerife-teledisco-ZH</code>）为基于原作者 <b>Xerife Tech</b> 原始项目制作的<b>中文本地化／汉化版本</b><br>
  🔗 <b>原作者原始项目：</b><a href="https://github.com/XerifeTech-code/xerife-teledisco">https://github.com/XerifeTech-code/xerife-teledisco</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-0.10.0%20beta-22E1FF?style=for-the-badge" alt="版本 0.10.0 beta">
  <img src="https://img.shields.io/badge/%E7%8A%B6%E6%80%81-%E6%B5%8B%E8%AF%95%E4%B8%AD-FF4D7D?style=for-the-badge" alt="测试中">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2B2B2B?style=for-the-badge&logo=windows" alt="Windows 10 与 11">
  <img src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%20%7C%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87%20%7C%20pt--BR-3DFF9A?style=for-the-badge" alt="支持简体中文、繁体中文与巴西葡萄牙语">
  <img src="https://img.shields.io/badge/%E4%BB%B7%E6%A0%BC-%E5%85%8D%E8%B4%B9-FFD34D?style=for-the-badge" alt="免费">
</p>

<p align="center">
  <a href="https://github.com/XerifeTech-code/xerife-teledisco"><b>🏠 原作者项目（Xerife Tech）</b></a> &nbsp;·&nbsp;
  <a href="../../releases/latest/download/Xerife-TeleDisco-Instalador.exe"><b>⬇ 下载安装程序</b></a> &nbsp;·&nbsp;
  <a href="../../releases/latest/download/Xerife-TeleDisco-Portatil.exe"><b>⬇ 下载便携版</b></a> &nbsp;·&nbsp;
  <a href="https://www.youtube.com/@xerifetech">▶ Xerife Tech 频道</a>
</p>

> [!WARNING]
> ### ⚠️ 测试版警告：请仅使用可承受丢失风险的文件进行测试
> TeleDisco 仍处于起步阶段。这是**早期版本**之一，目前**仍在测试阶段**，可能存在尚未发现的错误。
>
> **首要原则：只存放您能够承受丢失风险的文件。**切勿存放家庭照片、个人重要文档、工作资料，或任何文件的唯一备份。请使用副本或不重要的文件进行测试，并务必将重要数据同时备份在其他位置。
>
> 欢迎使用、测试并反馈体验，帮助我们将其打磨成熟。正式脱离测试版后，此提示将会移除。

![Xerife TeleDisco：将 Telegram 变成电脑上的无限容量硬盘](docs/imagens/00-capa.png)

---

## 目录
- [项目简介](#项目简介)
- [下载与安装](#下载与安装)
- [主要功能](#主要功能)
- [界面预览](#界面预览)
- [内部工作原理](#内部工作原理)
- [Telegram 官方 API 密钥](#telegram-官方-api-密钥)
- [常见问题](#常见问题)
- [中文本地化与语言脚本](#中文本地化与语言脚本)
- [自动追踪与同步原作者更新](#自动追踪与同步原作者更新)
- [从源码构建](#从源码构建)
- [项目结构](#项目结构)
- [安全性与隐私](#安全性与隐私)
- [许可与致谢](#许可与致谢)

---

## 项目简介

> [!NOTE]
> **来源与改编说明：** 本仓库（`xerife-teledisco-ZH`）是基于原作者 **Xerife Tech** 开发的开源项目制作的**中文本地化版本**，完整新增繁体中文／简体中文应用界面、多语言安装向导与中文文档翻译脚本。原始项目与上游更新请访问原作者仓库：[https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco)。

**Xerife TeleDisco** 可将 Telegram 挂载为 Windows 中的**本地磁盘驱动器**。登录后，文件资源管理器中会出现 **TeleDisco (T:)** 磁盘，使用方式与 U 盘相同：您可以像往常一样复制、打开、重命名和删除文件。在底层，每个文件都会变成系统在您账号下自动创建的私人频道 **Xerife TeleDisco** 中的一条消息。

Telegram 不限制总存储空间，仅限制单个文件大小（2 GB）。TeleDisco 会自动将大文件分割成多个分片，因此对您来说就是**无限容量、无单文件大小限制**。

![主界面显示已挂载的 T: 驱动器，包含 7,085 个文件、45 个文件夹及正在进行的传输](docs/imagens/01-unidade-montada.png)

## 下载与安装

| 文件 | 适用场景 |
|---|---|
| [**Xerife-TeleDisco-Instalador.exe**](../../releases/latest/download/Xerife-TeleDisco-Instalador.exe) | 完整安装版：创建快捷方式、支持随 Windows 自动启动，并自动安装 WinFsp |
| [**Xerife-TeleDisco-Portatil.exe**](../../releases/latest/download/Xerife-TeleDisco-Portatil.exe) | 免安装便携版：直接运行，数据保存在 `.exe` 同级目录的 `TeleDisco-dados` 文件夹中 |

> [!TIP]
> - **中文开源整合包：** 本仓库的 [Releases](../../releases) 内含繁／简中文化界面与官方开源 `rclone` + `WinFsp`。
> - **首次打开密钥配置：** 若下载的版本未内置 Telegram API 密钥，直接在中文登录界面粘贴于 [my.telegram.org](https://my.telegram.org) 免费获取的 `API ID` / `API Hash` 即可立即登录（本地加密保存，只需配置一次）。
> - **原作者原版：** 若想下载原作者葡萄牙语原版，也可前往 [原作者 Releases](https://github.com/XerifeTech-code/xerife-teledisco/releases)。

1. 下载上方任一文件（或在 [Releases](../../releases) 中查看全部历史版本）。
2. 如果系统弹出“Windows 已保护你的电脑”，请点击 **更多信息 › 仍要运行**（本程序未购买付费数字签名）。
3. 如果 Windows 请求权限安装 **WinFsp**（用于创建本地盘符的驱动程序），请点击 **是**。
4. 若首次打开尚未内置 Telegram API 密钥，在中文登录界面粘贴自 [my.telegram.org](https://my.telegram.org) 获取的 `API ID` / `API Hash` 并保存，随后使用手机端 Telegram 扫描二维码。完成后磁盘将自动挂载出现。

**系统要求：** Windows 10 或 11（64 位）以及一个 Telegram 账号。

## 主要功能

- **轻松登录：** 支持二维码（默认）或手机号登录，完整兼容两步验证，无需额外注册或手动配置密钥。
- **保存登录状态：** 启动程序或重启电脑后自动登录；即使暂时断网也会持续重试，不会丢失登录状态。
- **文件资源管理器盘符：** 可自由选择盘符并自动挂载。
- **直接上传，不占满 C 盘（新功能）：** 复制文件到磁盘时会直接流式上传至 Telegram，不在本地产生临时副本或磁盘缓存。速度取决于实际上传带宽，但完全不占用本地磁盘空间。如果偏好快速复制和直接编辑文件，也可切换为**使用磁盘缓存**模式，并自定义缓存大小和缓存文件夹（支持指定到其他磁盘）。
- **可选文件加密（新功能）：** 在“选项”中开启后，每个文件在上传到 Telegram 之前都会先在本机使用 AES-256 加密。Telegram 端只会保留随机文件名的密文文件，任何人都无法打开，包括 Telegram 官方；只有通过 TeleDisco 配合您的账号与密码才能解密访问。
- **同步计划（新功能）：** 支持每 5 分钟至每天 1 次的定时间隔，或每天在您指定的时刻自动同步。
- **支持任意大小文件：** 自动无感分割为每片最高 2 GB 上传与重组。
- **移动、重命名和复制无需重传：** 仅更新索引，无需重新上传文件。
- **同步 Telegram 已有文件：** 导入“收藏夹（已保存的消息）”、群组和频道中的文件，按照片、视频、音乐、文档、程序、压缩包与其他自动分类，不额外占用空间。
- **文件夹 = 私人频道：** 在根目录创建的每个文件夹都会对应一个私人频道，在手机上创建的私人频道也会变成文件夹；双向同步，支持重命名。
- **多台电脑同步：** 在其他电脑使用同一账号登录即可呈现相同磁盘；多端修改会自动合并，互不覆盖。
- **快速图标与缩略图：** 内置预载缓存（容量可从关闭自由调整至 10 GB）与后台预加载器，提前缓存照片、视频、PDF、文档缩略图以及程序图标。
- **系统托盘常驻：** 关闭窗口不会卸载磁盘，应用在后台安静运行。
- **文件日志：** 详细记录至 `registro.log`，便于故障诊断。
- **完整中文多语言支持（新增）：** 应用界面、安装向导、系统托盘菜单、运行日志与项目文档均提供繁体中文（默认）、简体中文和巴西葡萄牙语，可在登录页与选项页随时切换。

## 界面预览

| | |
|---|---|
| ![二维码登录界面](docs/imagens/02-login-qr-code.png) | ![手机号登录界面](docs/imagens/03-login-telefone.png) |
| **二维码登录：** Telegram › 设置 › 设备 › 关联桌面设备。 | **手机号登录：** 通过 Telegram 客户端或短信接收验证码。 |
| ![使用已保存的登录状态自动连接](docs/imagens/04-login-salvo.png) | ![选择需要同步的会话列表](docs/imagens/05-sincronizar-conversas.png) |
| **保存登录状态：** 下次打开自动进入，免去重复扫码。 | **同步配置：** 自由勾选需要导入文件的会话来源。 |
| ![文件夹对应私人频道管理界面](docs/imagens/06-pastas-canais.png) | ![缓存与缩略图选项界面](docs/imagens/07-opcoes-miniaturas.png) |
| **文件夹 = 私人频道**，并支持“重新找回”功能。 | **选项配置：** 调节缓存大小、缓存目录与缩略图预加载。 |
| ![直接上传与磁盘缓存模式选项](docs/imagens/10-opcoes-envio-direto.png) | ![可选文件加密设置界面](docs/imagens/11-opcoes-criptografia.png) |
| **直接上传：** 文件直传 Telegram，不占用 C 盘缓存。 | **可选加密：** 仅能使用您的专属密码解密打开。 |
| ![同步计划设置界面](docs/imagens/12-sincronizar-agenda.png) | ![运行日志界面](docs/imagens/08-registro.png) |
| **同步计划：** 按固定间隔或每日指定时间自动同步。 | **运行日志：** 实时查看程序正在执行的每一步操作。 |

> 以上截图使用示例数据。

## 内部工作原理

![架构图：Windows 文件资源管理器、通过 rclone 与 WinFsp 挂载的本地驱动器、TeleDisco 引擎与 Telegram 私人频道](docs/imagens/09-como-funciona.png)

```
Windows 文件资源管理器 ──► T:（WinFsp + rclone；直接上传，无本地磁盘缓存）
                            │ 本地 127.0.0.1 WebDAV（随机端口 + 访问令牌）
                            ▼
                   内置本地服务器（src/webdav.js）
                     │ 索引映射：文件夹／文件 → 消息（src/index-store.js）
                     ▼
                   Telegram — 私人频道 "Xerife TeleDisco"（src/telegram.js，GramJS/MTProto）
```

- 每个文件会以文档消息（Document）形式存入私人频道；大于 1.9 GB 时自动分片存储。
- **流式上传：** Windows 复制的数据会以 512 KB 分块并发发送至 Telegram，不生成临时文件；仅当 Telegram 确认写入后才登记到索引中。
- **可选加密：** 每个文件使用 AES-256-CTR 和随机主密钥加密；索引中只保存经由您密码封装（scrypt + AES-256-GCM）后的密钥，本机通过 Windows DPAPI 保护。CTR 模式支持按需读取任意片段（视频跳转、缩略图），无需下载整个文件。
- **索引文件**保存在本机 `dados\indice.json`，同时备份于频道的置顶消息中。新电脑登录后会自动定位频道并恢复索引；多台电脑使用时会自动进行三方合并（3-way merge）。
- **按需读取：** 播放视频不会下载整个文件；加载图标和缩略图时仅拉取文件开头部分（以及 `.exe` 文件的图标资源段）。
- 本地服务仅监听 `127.0.0.1`，每次挂载均生成独立随机令牌进行鉴权。

## Telegram 官方 API 密钥

Xerife TeleDisco 基于 **Telegram 官方 API** 构建，与 Telegram 向开发者公开提供的接口完全一致（第三方客户端、机器人和备份工具均依赖此 API）。

使用该 API 时，Telegram 要求每个应用必须在官方开发者门户 [my.telegram.org](https://my.telegram.org)（*API development tools*）完成**注册**。注册后 Telegram 会分配由两项值组成的专属密钥：

| 参数 | 说明 |
|---|---|
| `api_id` | 向 Telegram 标识应用身份的数字编号 |
| `api_hash` | 与 `api_id` 配套使用的应用密钥 |

Xerife TeleDisco 拥有**自己的官方密钥**，已在 my.telegram.org 以“Xerife TeleDisco”名义注册。这意味着：

- **直连官方协议：** 程序通过官方协议（MTProto，借助 [GramJS](https://github.com/gram-js/gramjs) 库）直接与 Telegram 服务器通信，不经过任何中转服务器。
- **不冒充其他官方应用：** 不使用 Telegram 官方 Android、iPhone 或 Desktop 客户端密钥，避免违反服务条款或引发账号封禁。
- **密钥仅标识程序，不关联个人账号：** 密钥本身无权访问任何账号。每位用户均使用自己的账号登录（二维码或 Telegram 验证码），生成的会话仅保留在本机。在手机端 **设置 › 设备** 中可随时查看并注销该设备。
- **开源中文版支持界面直接填写密钥：** 原作者构建的 `.exe` 内置了其专属密钥；而本仓库由 GitHub Actions 公开构建的中文版 `.exe` 若未内置密钥，首次打开时只需在中文登录界面粘贴于 [my.telegram.org](https://my.telegram.org) 免费获取的 `API ID` / `API Hash`，即可本地加密保存并立即登录（只需配置一次）。

**为什么仓库中不包含此密钥？** Telegram API 条款要求开发者对应用的 `api_hash` 保密。若密钥公开，他人可能将其用于其他滥用程序，一旦被 Telegram 封禁，所有用户的 TeleDisco 都将失效。因此 `src/chave-api.dat` 不纳入 Git 仓库；从源码自行构建的开发者请在 my.telegram.org 注册自己的应用并写入密钥（参见[从源码构建](#从源码构建)）。

> Xerife TeleDisco 使用 Telegram 官方 API，但并非 Telegram 官方出品，也与 Telegram 无任何隶属关系。

## 常见问题

**这是官方程序吗？对我的账号安全吗？** 本程序使用在 Telegram 开发者门户注册的专属官方 API 密钥（见[Telegram 官方 API 密钥](#telegram-官方-api-密钥)）。它不是 Telegram 官方应用，但完全采用 Telegram 允许并公开文档化的接入方式。

**是否免费？** 是的。存储空间来自您自己的 Telegram 账号（同样免费），无需开通 Telegram Premium。

**除我之外，别人能看到我的文件吗？** 不能。文件存放在您个人账号的私人频道中，没有公开链接，本程序也没有任何自有服务器。

**如果我卸载软件，文件会丢失吗？** 不会。所有内容都安全保存在您的 Telegram 账号中；重新安装并登录同一账号即可完整恢复磁盘。

**哪些场景不适用？** 不适合高频持续改写的文件（例如数据库或已安装的大型游戏）。适合用来保存和查阅：照片、视频、文档、安装包、课程视频及各类备份。

**为什么复制到磁盘的速度变慢了？** 自 0.10 版本起默认启用**直接上传**至 Telegram，不再经由 C 盘缓存中转，因此 Windows 复制进度条显示的是真实上传速度。若偏好快速复制，可在 **选项 › 使用磁盘缓存** 中切换。

**忘记加密密码怎么办？** 已加密的文件任何人都无法恢复，包括 Xerife Tech 也无法解密。因此加密功能为可选项且默认关闭，开启前请务必妥善备份密码。

**必须安装 WinFsp 吗？** 软件已附带 WinFsp。若未安装，程序将回退到 Windows 原生模式，单文件大小上限为 50 MB。

## 中文本地化与语言脚本

本项目已集成完整的双重中文本地化方案：

1. **应用本体汉化（安装即享中文界面）：**
   - 内置 **繁体中文（`zh-TW`，默认）**、**简体中文（`zh-CN`）** 与 **巴西葡萄牙语（`pt-BR`）**。
   - NSIS 安装程序内置繁体中文与简体中文安装向导界面。
   - 应用启动后自动呈现中文界面（也支持通过环境变量 `TELEDISCO_LANG=zh-TW|zh-CN|pt-BR` 指定语言），并在登录页和“选项”页提供语言切换菜单，界面文本、窗口标题、托盘菜单与运行日志即时切换，无需重启。
2. **项目介绍、文档与辅助脚本中文化脚本（`scripts/zh-l10n.js`）：**
   - 安全保留原始葡萄牙语文档为 `README.pt-BR.md`、`LEIA-ME.pt-BR.md`、`LICENCA.pt-BR.txt`（绝不用中文覆盖有效原文）。
   - 同时生成完整的繁体中文（`*.zh-TW.*`）与简体中文（`*.zh-CN.*`）文档及许可参考译文（保留原始许可全文以确保法律效力完整无损）。
   - 将指定语言写入根目录 `README.md`、`LEIA-ME.md`、`LICENCA.txt`，并同步中文化 `build.bat`、`rodar.bat`、`build/definir-chave.js`、`build/limpar-dist.js` 与 `publicar-github.ps1`。

### 脚本用法

| 命令 | 说明 |
|---|---|
| `node scripts/zh-l10n.js`（或 `npm run l10n:zh`） | 生成全部中文版本并应用 **繁体中文（`zh-TW`）** 至主文档与辅助脚本 |
| `node scripts/zh-l10n.js --lang zh-CN` | 应用 **简体中文（`zh-CN`）** 至主文档与辅助脚本 |
| `node scripts/zh-l10n.js --lang pt-BR`（或 `--restore`） | 还原主文档与辅助脚本为原始葡萄牙语 |
| `node scripts/zh-l10n.js --verify`（或 `npm run l10n:verify`） | 校验所有文档、13 张图片引用、UTF-8 编码、原始许可全文与中文完整性 |
| `node scripts/zh-l10n.js --status` | 查看当前生效语言及各语言版本文件状态 |
| `node scripts/zh-l10n.js --help` | 显示中文命令行帮助 |

Windows PowerShell 用户也可直接运行封装脚本：

```powershell
.\scripts\zh-l10n.ps1                # 默认应用繁体中文 (zh-TW)
.\scripts\zh-l10n.ps1 -Lang zh-CN    # 切换为简体中文
.\scripts\zh-l10n.ps1 -Verify        # 执行完整性校验
.\scripts\zh-l10n.ps1 -Status        # 查看当前语言状态
.\scripts\zh-l10n.ps1 -Restore       # 还原原始葡萄牙语
```

## 自动追踪与同步原作者更新

为确保本中文化仓库持续跟进原作者 [XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco) 的新功能与修复，同时避免意外破坏繁简中文本地化，本项目内置了自动化上游追踪与同步机制：

1. **GitHub Actions 每日自动追踪（`.github/workflows/sync-upstream.yml`）：**
   - 每日北京时间 **09:00（UTC+8）** 自动检查原作者 `main` 分支与标签，也可在 GitHub **Actions** 页面手动触发（可切换 `auto_merge` 决定是否在校验全部通过后自动合并至 `main`，或改为创建 Pull Request 供人工审核）。
   - **镜像分支（`upstream-mirror`）：** 每次运行都会同步更新 `upstream-mirror` 分支，使其始终与原作者最新 `main` 保持一致，便于随时比对上游改动。
   - **安全校验与冲突保护：** 检测到新提交时，会在 Windows 环境中自动尝试合并并运行 `npm run l10n:verify` 与 `npm test`；全部通过后才自动合并至 `main`（或创建 PR）并生成提醒 Issue。若出现合并冲突或校验失败，则会立即安全中止合并，并自动创建（不重复刷屏）带有 `upstream-sync` 标签的中文 Issue，附上代码差异链接、冲突文件列表以及可直接粘贴到 Antigravity 补齐汉化的提示词。
2. **本地一键检查与同步脚本（`scripts/sync-upstream.ps1`）：**
   Windows 用户也可随时在项目根目录手动检查或同步上游进度：
   ```powershell
   .\scripts\sync-upstream.ps1                # 安全只读：仅拉取 upstream 并显示新提交摘要（不修改工作区）
   .\scripts\sync-upstream.ps1 -Merge         # 尝试安全合并 upstream/main，并运行 l10n:verify 与 npm test
   .\scripts\sync-upstream.ps1 -Merge -Push   # 合并与全部校验通过后自动推送至 origin
   ```

## 从源码构建

需要 **Node.js 20+** 与 Windows 系统。

```powershell
git clone https://github.com/XerifeTech-code/xerife-teledisco.git
cd xerife-teledisco
npm install
```

1. **申请 Telegram 应用密钥：** 前往 [my.telegram.org](https://my.telegram.org) → *API development tools* 创建应用，并写入您的 `api_id`／`api_hash`（会加密保存至不提交仓库的 `src/chave-api.dat`）：
   ```powershell
   node build/definir-chave.js <api_id> <api_hash>
   ```
   切勿使用 Telegram 官方客户端密钥（违反服务条款且可能导致封号）。
2. **外部依赖程序**放入 `vendor/` 目录（因属二进制文件未纳入 Git）：
   - `vendor/rclone.exe` — [rclone Windows 64 位版](https://rclone.org/downloads/)（MIT）
   - `vendor/winfsp.msi` — [WinFsp 2.x](https://github.com/winfsp/winfsp/releases)（GPLv3 附带 FLOSS 例外条款）
3. 运行、校验与构建：
   - `rodar.bat` — 以开发模式启动应用
   - `npm test` — 运行自动化测试（真实驱动器挂载测试需要 WinFsp）
   - `npm run l10n:verify` — 校验中文文档与本地化脚本完整性
   - `build.bat` — 在 `dist\` 中生成安装程序与便携版可执行文件

## 项目结构

| 目录／文件 | 说明 |
|---|---|
| `main.js`、`preload.js` | Electron 主进程、系统托盘以及与渲染进程的安全桥接 |
| `renderer/` | 前端界面（HTML、CSS、JS）及界面语言包（`renderer/locales/`） |
| `src/i18n.js`、`src/locales/` | 核心多语言引擎与后端语言包（`zh-TW`、`zh-CN`、`pt-BR`） |
| `src/engine.js` | 核心编排引擎：串联登录、索引、服务器、挂载与同步 |
| `src/telegram.js` | Telegram 连接（GramJS）、分片上传与读取、预览缓存 |
| `src/webdav.js` | 供虚拟磁盘使用的本地 WebDAV 服务器 |
| `src/index-store.js` | 文件夹与文件索引存储 |
| `src/mount.js` | 通过 rclone + WinFsp（或 `net use`）挂载磁盘 |
| `src/sync.js`、`src/pastas.js` | 会话同步与“文件夹 = 私人频道”双向管理 |
| `src/previas.js`、`src/miniaturas.js` | 预载缓存及后台图标／缩略图预加载器 |
| `src/cifra.js` | 可选文件加密模块（密码保护密钥库、AES-256） |
| `scripts/` | 中文文档与脚本本地化工具（`zh-l10n.js`、`zh-l10n.ps1`、译文数据）与上游同步脚本（`sync-upstream.ps1`） |
| `.github/workflows/` | GitHub Actions 自动化工作流：每日追踪同步上游（`sync-upstream.yml`）与自动构建发布 Windows 中文安装包（`release.yml`） |
| `test/` | 自动化测试套件（`npm test`） |
| `build/` | 应用图标、NSIS 安装脚本（WinFsp 与中文安装向导）及密钥写入脚本 |
| `docs/imagens/` | 本 README 使用的界面截图与架构图 |

重要代码规范：切勿在 Electron 主进程中对挂载的盘符使用 `fs.*Sync` 同步 API。由于主进程本身负责提供该盘符的文件服务，同步调用会导致死锁（deadlock），请一律使用 `fs.promises`。

## 安全性与隐私

- **每位用户均使用自己的账号。** 私人频道、索引和会话仅保存在用户本机与个人账号中。
- **会话由 Windows 加密保护**（通过 Electron `safeStorage` 调用 DPAPI），并附带配置文件备份。若电脑丢失，可在手机端 **设置 › 设备** 中立即注销该会话。
- **可选文件加密**使用您的专属密码加密内容，连 Telegram 也无法打开。
- **程序从不索要账号登录密码**，仅需 Telegram 验证码，或在开启两步验证时输入两步验证密码。
- **无遥测、无中转服务器：** 您的电脑直接与 Telegram 通信，不经过任何 Xerife Tech 服务器。
- **测试版提示：** TeleDisco 尚处于测试阶段，切勿将其作为重要文件的唯一存储位置。Telegram 本身也并非专业备份服务，不可替代的数据请务必多地备份。

## 许可与致谢

- **原始项目与原作者：** 由 **Xerife Tech** 开发 · [https://github.com/XerifeTech-code/xerife-teledisco](https://github.com/XerifeTech-code/xerife-teledisco) · [youtube.com/@xerifetech](https://www.youtube.com/@xerifetech)
- **本仓库（`xerife-teledisco-ZH`）：** 基于上述原始项目制作的中文本地化版本，遵守原始许可条款并完整保留原作者署名。

个人与工作使用均免费；详见 [LICENCA.txt](LICENCA.txt)（[简体中文参考译文](LICENCA.zh-CN.txt) · [原始条文](LICENCA.pt-BR.txt)）。本项目与 Telegram 无关。

使用的开源组件：[Electron](https://www.electronjs.org/)、[GramJS](https://github.com/gram-js/gramjs)（MIT）、[rclone](https://rclone.org/)（MIT）与 [WinFsp](https://winfsp.dev/)（GPLv3 附带 FLOSS 例外条款；许可正文见 `vendor/LICENSE-winfsp.txt`）。
