# AdoreMix 广播服务器使用文档

AdoreMix 是一套基于 Qt/C++ 的广播服务器系统，支持文字转语音（TTS）、实时喊话、定时广播、设备管理等功能。本 npm 包把它打包成跨平台一键部署的命令行工具，自带配置向导、开机自启和多 TTS provider 切换。

> ✅ **软件开源 MIT 协议，自行部署完全免费商用；仅当选择中国电信云服务托管时，才产生每月 1.8~3.8 元的运营成本费。**
>
> 完整说明（含托管服务与发票）见下方 [开源与收费说明](#开源与收费说明) 章节。

## 目录

- [开源与收费说明](#开源与收费说明)

- [快速开始](#快速开始)
- [系统要求](#系统要求)
- [安装](#安装)
- [初始化](#初始化)
- [启动与管理](#启动与管理)
- [开机自启](#开机自启)
- [网络配置](#网络配置)
- [TTS 文字转语音](#tts-文字转语音)
- [WebUI 切换](#webui-切换)
- [端口系列](#端口系列一套服务跑多个实例)
- [数据库 schema 自动修复](#数据库-schema-自动修复升级不丢数据)
- [登录与 token](#登录与-token)
- [健康检查](#健康检查)
- [可选组件](#可选组件)（NGINX / 配置管理 UI / Audio8 TTS / MP3Server）
- [配置项详解](#配置项详解)
- [工作目录结构](#工作目录结构)
- [升级与卸载](#升级与卸载)
- [故障排查](#故障排查)
- [常见问题](#常见问题)

---

## 开源与收费说明

> ✅ **软件开源 MIT 协议，自行部署完全免费商用；仅当选择中国电信云服务托管时，才产生每月 1.8~3.8 元的运营成本费。**

本项目服务端、客户端代码已在 GitHub 开源，采用 MIT 开源协议。

### 1. 软件本身：永久免费，无版权费用

任何个人、机构、企事业单位、学校均可自由使用、商用，支持自行下载源码、独立安装部署，
**无授权费、无功能限制、无版权约束**。

### 2. 可选托管服务（按需选择，非强制）

如需免去自建服务器、运维维护的工作，可选择由中国电信提供的云服务托管。

- 仅收取**非盈利性质**的基础运营成本费：**1.8 元 / 月 ～ 3.8 元 / 月**
- ⚠️ 此费用为非盈利性质的云托管服务费，**不是软件授权费**
- 不使用该托管方案（自行部署）则**无需支付这笔费用**

### 3. 发票说明

若办理电信托管服务产生缴费，可凭缴费记录联系我们申请开具发票。

---

## 快速开始

### 方式一：一条命令（推荐）

```powershell
# Windows PowerShell
powershell -NoProfile -ExecutionPolicy Bypass -Command "iwr https://cdn.jsdelivr.net/gh/oxiaom/adoremix-npm@main/scripts/install.ps1 -OutFile $env:TEMP\adoremix-install.ps1 -UseBasicParsing; & $env:TEMP\adoremix-install.ps1"
```

```bash
# Linux
curl -fsSL https://cdn.jsdelivr.net/gh/oxiaom/adoremix-npm@main/scripts/install.sh | bash
```

脚本会自动：检测/安装 Node.js 18+（用户目录、无需 root）→ 配置 npm 全局目录 → 安装 AdoreMix → 初始化工作目录 → 自动选择网卡 IP → `adoremix doctor` 体检 → 后台启动（root + systemd 或 Windows 管理员模式下自动注册开机自启）。

可选环境变量：`ADOREMIX_VERSION`（默认 latest）、`ADOREMIX_SKIP_START=1`、`ADOREMIX_NPM_REGISTRY`、`ADOREMIX_NODE_MAJOR`（默认 20）、`ADOREMIX_NO_SERVICE=1`。

### 方式二：手动安装

```bash
# 1. 装 Node.js 18+（Ubuntu/Debian）
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install -y nodejs

# 2. 一键安装 AdoreMix（自动按平台拉对应二进制）
npm install -g @oxiaom/adoremix

# 3. 初始化（生成配置 + 部署资源）
adoremix install

# 4. 配置 IP（让其他设备能连）
adoremix config network

# 5. 启动
adoremix start --daemon

# 6. 浏览器访问
# http://<本机IP>:12080/
```

---

## 系统要求

| 平台 | 架构 | 状态 |
|---|---|---|
| Windows | x64 | ✅（需英文安装路径，见下） |
| Linux | x64 | ✅ |
| Linux | ARM64 (aarch64) | ✅ |
| Linux | ARM (armv7/armhf) | ✅ |
| macOS | x64 (Intel) | ❌（已放弃，仅支持 Apple Silicon） |
| macOS | ARM64 (Apple Silicon) | ✅ |

### Linux 发行版兼容性（v1.0.27+）

Linux 包为**自包含**构建：Qt 5.15.2 + ICU 67 等全部依赖捆绑在 `lib/`（不依赖系统 Qt/ICU），只要求系统 **glibc ≥ 2.29**：

| 发行版 | 版本 | glibc | 支持 |
|---|---|---|---|
| Ubuntu | 20.04+ | 2.31+ | ✅ |
| Ubuntu 优麒麟 | 20.04+ | 2.31+ | ✅ |
| Debian | 11+ | 2.31+ | ✅ |
| Rocky / AlmaLinux | 9 | 2.34 | ✅ |
| 银河麒麟 / 统信 UOS | 22.04 级 | 2.31+ | ✅ |
| 统信 UOS 20 / 龙蜥 Anolis 8 / openEuler 20.03 | — | 2.28 | ⚠️ 暂不支持（glibc 差 0.01，后续版本适配） |
| CentOS 7 / 中标麒麟 | 7 | 2.17 | ❌（Qt 5.15 本身要求更高，无法支持） |

> **安装目录不能含中文等非 ASCII 字符**（Windows/Linux 通用）：AdoreMix 在含中文路径下运行会出问题。Windows 用 `C:\adoremix`、Linux 用 `/opt/adoremix` 这类纯英文路径。`adoremix doctor` 会检测并提示。

**软件要求**：
- Node.js ≥ 16（推荐 20 LTS）
- 网络：能访问 npm registry（国内建议配 `npm config set registry https://registry.npmmirror.com`）

**外部服务**（业务运行需要，按需自备）：
- **MySQL（可选）**：仅 `dbk=1` 时使用；默认 `dbk=3` 使用内置 SQLite（`.Adore.db`），无需额外部署
- **Redis：已移除**，不再需要（服务端代码已删除全部 Redis 逻辑）
- ffmpeg（仅 TTS 用 edge provider 时需要）

---

## 安装

### 全局安装

```bash
npm install -g @oxiaom/adoremix
```

npm 会自动根据你的平台拉对应的原生二进制子包（40-70 MB），不需要手动选平台。

### 验证安装

```bash
adoremix version
```

输出示例：
```
adoremix CLI       v1.0.18
platform/arch      linux_arm64
platform pkg       @oxiaom/adoremix-linux-arm64
native root        /usr/lib/node_modules/@oxiaom/adoremix/node_modules/@oxiaom/adoremix-linux-arm64/native
native bin         AdoreMixV8.0.17_console_linuxarm64  (exists: yes)
```

---

## 初始化

```bash
adoremix install
```

这一步会：
1. 创建工作目录（默认 `/opt/adoremix` 或 `~/.local/share/adoremix`）
2. 复制原生二进制 + Qt 运行时 + 业务资源到工作目录
3. 设置二进制可执行权限（Linux）
4. 安装 Node.js 协作依赖（tts.js / find.js 等用到的 axios / ws / crypto-js 等）
5. 部署 TTS dispatcher（xf / minimax / edge / audio8 四选一）
6. 部署 WebUI（默认低码率版）
7. 生成默认 config.ini（首次会走配置向导）

**常用参数**：
```bash
adoremix install --workdir /custom/path    # 指定工作目录
adoremix install --force                    # 覆盖已有安装
adoremix install --skip-npm-install         # 跳过协作依赖安装
adoremix install --no-interactive           # 跳过配置向导，用默认值
```

**默认工作目录**：
- Linux root 用户：`/opt/adoremix`
- Linux 普通用户：`~/.local/share/adoremix`
- Windows：`C:\ProgramData\adoremix`
- macOS：`~/.local/share/adoremix`（或 `/opt/adoremix`，需 sudo）

### macOS 首次运行注意事项

macOS 二进制首次启动可能被 Gatekeeper 拦截，出现"无法验证开发者"提示。处理方法：

```bash
# 方案 1：移除 quarantine 属性（推荐，递归处理 .app bundle）
xattr -dr com.apple.quarantine /path/to/workdir/AdoreMix.app

# 方案 2：系统偏好设置 → 安全性与隐私 → 允许打开
```

`adoremix start` 在 macOS 上完全可用（前台 + 后台）。`adoremix service install`（开机自启）暂不支持 macOS，建议用 `adoremix start --daemon` 配合 `~/Library/LaunchAgents/*.plist` 手动管理。

---

## 启动与管理

### 启动

```bash
# 前台启动（Ctrl+C 退出，看实时日志）
adoremix start

# 后台启动（推荐，nohup 风格）
adoremix start --daemon
```

### 停止 / 重启 / 状态

```bash
adoremix stop        # 停止（读 pidfile，SIGTERM）
adoremix restart     # 重启
adoremix status      # 查看状态（PID + CPU + 内存）
```

输出示例：
```
状态：运行中  PID=68493  CPU=0.0%  MEM=14 MB
```

### 查看日志

```bash
adoremix logs                # 看最后 50 行
adoremix logs --follow       # 实时跟随（Linux）
adoremix logs -n 100         # 看最后 100 行
adoremix logs --file <path>  # 指定日志文件
```

---

## 开机自启

### Linux（systemd）

```bash
# root 用户：注册系统服务（创建 adoremix 系统用户 + systemd unit）
sudo adoremix service install

# 普通用户：注册用户级服务（~/.config/systemd/user/）
adoremix service install

# 查看服务状态
adoremix service status
# 或：systemctl status adoremix

# 卸载服务
adoremix service uninstall
```

**普通用户开机自启注意**：需要 linger 才能在用户未登录时启动：
```bash
loginctl enable-linger $USER
```

### Windows（Windows Service）

```bash
adoremix service install
# 创建名为 AdoreMixService 的 Windows 服务

# 用 Windows 自带工具管理
sc query AdoreMixService
sc start AdoreMixService
sc stop AdoreMixService

# 卸载
adoremix service uninstall
```

---

## 网络配置

### 配置 IP（最重要）

广播服务需要让其他设备能连上来。默认 config.ini 里 `LocalIP=127.0.0.1`，**必须改成真实 IP**。

```bash
# 交互式（推荐，自动列本机网卡）
adoremix config network

# 直接指定 IP
adoremix config network --ip 192.168.1.100

# 非交互（CI 用，自动选第一个网卡）
adoremix config network --no-interactive
```

这一步会同时设置 `LocalIP` / `Meida_ip` / `Fip` 三个字段，并智能更新 `preurl`（如果是 IP 格式就同步改，CDN 域名不动）。

### 配置 CDN / 外网 URL

如果设备从外网访问，或者用了 CDN 加速：

```bash
# 交互式
adoremix config preurl

# 直接指定
adoremix config preurl --url http://cdn.your-domain.com/
```

`preurl` 是设备拉资源的基准 URL，默认 `http://<本机IP>:12080/`。

### 日志开关

```bash
adoremix config log --enable    # 开启（保存播放日志 + mp3，长期占磁盘）
adoremix config log --disable   # 关闭（默认）
```

---

## TTS 文字转语音

AdoreMix 支持四种 TTS provider，按需切换：

| Provider | 费用 | 依赖 | 适用场景 |
|---|---|---|---|
| **xf**（科大讯飞） | 约 4000 元/年 | Node.js | 商用，质量高 |
| **minimax** | 包月几十元 | Node.js | 性价比高 |
| **edge**（Microsoft Edge TTS） | **免费** | python3 + edge-tts + ffmpeg | 测试 / 低成本 |
| **audio8**（本地离线 TTS） | **免费**（自部署） | Linux + Audio8 服务 + ffmpeg | 内网 / 完全离线 / 不依赖任何云服务 |

### 配置 TTS

```bash
# 交互式向导（推荐）
adoremix tts config

# 或直接切换 provider
adoremix config set TTS.provider minimax
adoremix config set TTS.minimax_token sk-cp-xxxxxxxxxxxxx

# 讯飞（兼容 Qt 已有字段）
adoremix config set TTS.provider xf
adoremix config set Settings.ttsxfAPPID your_appid
adoremix config set Settings.ttsxfAPISecret your_apiSecret
adoremix config set Settings.ttsxfAPIKey your_apiKey

# Edge（免费，先装依赖）
adoremix config set TTS.provider edge
adoremix tts deps --fix    # 自动装 python3 + edge-tts + ffmpeg

# Audio8（本地自部署，免费）
#   a) 本机部署（Linux）—— install 会自动把 config.ini 指向本机服务
adoremix audio8 install
adoremix audio8-fetch-model
systemctl restart audio8-tts
#
#   b) 远程部署（Audio8 跑在另一台机器上）—— 手工指定服务地址
adoremix config set TTS.provider audio8
adoremix config set TTS.audio8_base_url http://192.168.1.114:8024
```

> **Audio8 配置要点**：它没有 token，配置的是**服务地址**（`TTS.audio8_base_url`）。
> 本机部署时 `adoremix audio8 install` 会自动写好这个值；
> 远程部署（服务在另一台 Linux 机器上）必须手工设置，
> 否则会连到 AdoreMix 自己的 `127.0.0.1:8024` 上 —— 那个端口上什么都没有。
>
> Windows / macOS 不能本机装 Audio8（依赖 systemd），
> 但可以远程调用 Linux 主机上的 Audio8 —— 配好 `audio8_base_url` 即可。

### 测试 TTS

```bash
# 用当前 provider 生成测试 mp3
adoremix tts test "你好，这是 TTS 测试"

# 指定 voice + 音量 + 语速
adoremix tts test "你好" --voice yunxi --volume 80 --speed 60
```

生成的 mp3 在 `<工作目录>/tty/_cli_test.mp3`。

### 查看 voice 列表

```bash
adoremix tts voices
```

输出示例（19 个标准 voice 短名 + 当前 provider 的映射）：
```
xiaoxiao     → female-tianmei               晓晓 - 女声，自然亲切
yunxi        → male-qn-jingying             云希 - 男声，年轻活力
yunjian      → male-qn-jingying             云健 - 男声，成熟稳重
...
```

### 检查依赖

```bash
adoremix tts deps           # 检查当前 provider 依赖
adoremix tts deps --fix     # 自动修复（apt install / pip install / npm install）
```

### 列出所有 provider

```bash
adoremix tts list
```

输出示例：
```
★ 当前 minimax  MiniMax    MiniMax HTTP API TTS
          费用: 包月几十元
          凭证: ✓  依赖: ✓

   xf       讯飞         科大讯飞 WebSocket TTS
          费用: 约 4000 元/年
          凭证: ✗ 缺  依赖: ✓

   edge     Edge TTS   Microsoft Edge TTS（python）
          费用: 免费
          凭证: ✓  依赖: ✗ 缺

  audio8   Audio8 TTS  本地 Audio8 TTS（OpenAI 兼容 API）
          费用: 免费（自部署）
          凭证: ✓  依赖: ✗ 缺
```

### Qt/C++ 调用方式（开发者参考）

Qt 主程序通过 `QProcess` 调用：
```
node tts.js <volume> <speed> <voice_short> <mp3_out> <txt_path>
```

dispatcher（`tts.js`）会读 `config.ini [TTS].provider` 自动路由到对应实现。**Qt 代码完全不用改**，切 provider 只改 config.ini。

---

## WebUI 切换

AdoreMix 内置两个 WebUI 版本：

| 版本 | 配置 | 适用场景 |
|---|---|---|
| **low**（默认） | 16k stereo / 32kbps | WiFi 音响、互联网环境（省流量） |
| **high** | 44.1k stereo / 64kbps | 局域网、音质要求高 |

### 切换 UI

```bash
# 交互式
adoremix config webui

# 直接指定
adoremix config webui --variant high
adoremix config webui --variant low
```

切换时**只替换 UI 文件**（`index.html` + `assets/` + `js/`），**用户上传的 mp3 等数据完整保留**。

切换后重启生效：
```bash
adoremix restart
```

---

## 端口系列（一套服务跑多个实例）

一套服务要占十几个端口（设备控制、MP3 通道、喊话、运维命令、HTTP…）。
逐个改端口很痛苦，所以引入了**端口系列**：给一个系列号，所有端口都从该系列的百位里取。

```bash
# 安装时指定系列号
adoremix install --port-series 117

# 已安装的实例切换
adoremix config set-port-series 117
```

系列 117 对应的端口：

| 配置项 | 默认 | 117 系列 | 用途 |
|---|---|---|---|
| `Settings.DPort` | 3333 | **11733** | 设备主控制通道 |
| `Settings.DataPortBack3` | 6031 | 11731 | 设备备用控制通道 |
| `Settings.OPort0` / `Netcross_Port0` | 6000 | 11700 | MP3 跨接 |
| `Settings.OPort1` / `Netcross_Port1` | 6001 | 11701 | MP3 跨接 2 |
| `Settings.DataPort` | 6002 | 11702 | 喊话裸流入口 |
| `Settings.DataPortBack2` | 6030 | 11730 | 喊话裸流入口 2 |
| `Settings.PS1` | 6003 | 11703 | 运维命令通道 |
| `Settings.BjPort` | 6004 | 11704 | fcr 指令通道 |
| `Settings.PS2` | 6006 | 11706 | 运维命令通道 2 |
| `Settings.ManagePort` | 6007 | 11707 | 管理端口 |
| `Settings.Pastcmd` | 6008 | 11708 | 过去命令 |
| `Settings.wbport` | 6082 | 11782 | WebSocket 喊话 |
| `Settings.cuteport` | 12083 | 11783 | 录音端口 |
| `Settings.RDDATAPORT` | 7636 | 11790 | 二级数据端口 |
| `listener.port` | 12080 | **11780** | HTTP 主服务 |
| `MP3Server.port` | 6665 | 11765 | MP3Server |

说明：

- **只改本机监听的端口**。MySQL（`sqltask_port`）、Redis 等外部依赖端口不动。
- `Fport`（上游服务器端口，来自 `snupdatareload.json`）也不属于本机，不在系列内。
- 改完端口要**重启服务**才生效。
- `install` 完成后会打印实际端口系列；如果配置里的端口不成套（有的不在同一系列），会告警提示。
- 同一台机器上跑多套时，每套用不同系列号即可完全隔离。

---

## 数据库 schema 自动修复（升级不丢数据）

客户**升级 exe 或 Linux 可执行文件**时，数据库是老版本建的，可能缺表缺列，
导致程序读写异常。服务启动的第一件事就是核对 schema：

- 缺表 → 按标准结构建表
- 缺列 → `ALTER TABLE ADD COLUMN` 补上
- **已有的表和列一个都不动**，老数据一条不少

整个过程幂等：每次启动都跑，重复执行没有副作用。修了什么会打日志，现场可查：

```
schema repair: created tables: ("...")
schema repair: added columns: ("...")
```

标准结构覆盖 21 张业务表（设备表、用户表、任务表、音频文件表等）。

详细的服务器部署与升级流程见 [服务器部署手册](DEPLOY.md)。

---

## 设备在线判定（重要）

服务端会周期性地与每台设备做一次保活交互（心跳）。设备对心跳的响应会刷新它的“最后活跃时间”，服务端据此判断设备是否在线。

> 心跳交互的具体报文格式属于内部实现细节，不在公开文档中说明。
> 需要排查设备连通性时，请联系技术支持。

### 两个独立开关

| 配置项 | 取值 | 默认 | 作用 |
|---|---|---|---|
| `DevOfflineMode` | `tcp` / `app` / `off` | `tcp` | **怎么判离线** |
| `DevHeartbeatSend` | `on` / `off` | `on` | **要不要主动发心跳** |

#### `DevOfflineMode` —— 离线判定方式

| 取值 | 判定依据 | 适用场景 |
|---|---|---|
| `tcp` | **只看 TCP 状态**，socket 断开/报错才算离线 | **默认**。弱网/大延迟链路下不会把正常在线的设备误踢 —— 历史上线率下降就是这个判据造成的 |
| `app` | 多久没收到设备任何上行数据 | 能快速发现断电（TCP 半开时 socket 仍显示 Connected），但弱网链路会误踢 |
| `off` | 不做主动判定，只在 socket 真断开时下线 | 只想看 TCP 连接状态 |

#### `DevHeartbeatSend` —— 是否做保活交互

| 取值 | 行为 |
|---|---|
| `on` | 按 `DevHeartbeatMode` 指定的策略与设备做保活交互 |
| `off` | 不做保活交互，只被动读取设备数据 |

> ⚠️ **两个开关要配套设置**：
> `DevHeartbeatSend=off` 时如果 `DevOfflineMode` 还是 `app`，设备因为不发数据会被静默超时踢掉。
> 常见搭配：`DevOfflineMode=tcp` + `DevHeartbeatSend=off`（纯 TCP 状态判定）。

> 📌 **默认为什么是 tcp**：早期版本用 `app`（心跳静默超时 25 秒）判离线，
> 在弱网/4G 链路下把大量正常在线的设备误踢，上线率明显下降。
> 现在默认 `tcp` —— 等同于「加心跳超时踢出之前」的逻辑：只要 TCP 还连着就算在线。
> 需要快速发现设备断电时，改为 `DevOfflineMode=app` 并把 `DevOfflineTimeout` 调大。

### 超时阈值

`app` 模式下，判定时间由 `DevOfflineTimeout` 控制：

| 网络环境 | 建议 `DevOfflineTimeout` |
|---|---|
| 局域网（<5ms） | 15 秒 |
| 普通公网（50~200ms） | 25 秒（默认） |
| 弱网 / 4G / 高丢包 | 30~40 秒 |

| 场景 | 判定时间 |
|---|---|
| 设备正常断开（TCP FIN/RST） | 立即 |
| 设备断电 / 断网（无 FIN） | `app` 模式：静默超过 `DevOfflineTimeout`（默认 25 秒）；`tcp` 模式：等 TCP 超时 |
| 公网高延迟/丢包 | 建议调大 `DevOfflineTimeout`（20~30），或改用 `tcp` 模式 |

```ini
[Settings]
DevOfflineMode=tcp        ; tcp（默认）/ app / off
DevHeartbeatSend=on       ; on / off
DevOfflineTimeout=25      ; 秒，局域网可设 15（仅 app 模式有效）
DevHeartbeatMode=alt      ; alt（默认，兼容新旧固件）/ okok / jxxx
```

> `app` 模式采用类似 MQTT 的 keepalive 模型：超时阈值 = 若干个心跳周期；TCP 半开（断电无 FIN）时，只有“多久没收到设备数据”才能可靠判断真实在线状态 —— 所以用 `app` 模式时保活交互不能关。
>
> `tcp` 模式（默认）没有这个限制：判离线只看 socket 状态，不依赖设备回包。

## 更新日志 / 版本历史

```bash
adoremix changelog              # 最近 3 个版本
adoremix changelog -n 10        # 最近 10 个
adoremix changelog --all        # 全部版本
```

也可以直接看：
- 文档站：https://oxiaom.github.io/adoremix-npm/#/CHANGELOG.md
- npm 包页面（`CHANGELOG.md` 随包发布）
- GitHub Releases：https://github.com/oxiaom/adoremix-npm/releases

## 登录与 token

登录接口 `POST /user/gtoken`（参数 `username` + `passwd`）：

```bash
curl -X POST http://<服务器>:12080/user/gtoken   -F "username=admin" -F "passwd=123123123"
```

返回 `token` 和 `userid`，后续需要 token 的接口（上传音频、改密码、任务等）都要带上
`id` + `token`。

**token 是稳定的** —— 登录**不会**重新生成它：

| 操作 | token |
|---|---|
| 登录 | 不变，返回库里现有的 |
| 服务重启 | 不变（客户端不用重新登录） |
| 多实例 / 负载均衡 | 各实例看到同一个（都从库里读） |
| `POST /user/resettoken` | **变**（手动重置，唯一会改的入口） |

> 早期版本登录时每次都会 UPDATE token，导致：客户端在服务A登录 → 库的 token 变了 →
> 切到服务B 时那边还是旧 token → 上传报 `_FALSE6`（token 不对）→ 显示"上传失败"。
> 退出重新登录能好，但那只是绕过 —— 现在从根上改了。

需要主动换 token（比如怀疑泄露、要踢掉某个客户端）：

```bash
curl -X POST http://<服务器>:12080/user/resettoken   -F "username=admin" -F "passwd=123123123"
```

重置后旧 token 立即失效，客户端需要用返回的新 token 重新登录。

## 健康检查

```bash
adoremix doctor                 # 全面检查
adoremix doctor --fix           # 检查 + 自动修复
adoremix doctor --fix --fix-no-model   # 自动修复，但跳过 Audio8 模型下载（~423MB）
```

检查项：
- ✅ Node.js 版本
- ✅ 平台子包加载
- ✅ 二进制存在 + 可执行权限
- ✅ 动态库依赖完整（`ldd` 扫描）
- ✅ config.ini 存在
- ✅ .Adore.db 数据库
- ✅ 服务运行状态
- ✅ TTS provider 依赖（凭证 / npm 包 / python / ffmpeg）

`doctor --fix` 自动修复能力（缺什么自动装什么）：
- 🔧 系统库：`apt install` libdouble-conversion3 / libpcre2-16-0 等
- 🔧 **ICU 70 跨发行版兜底**：Debian 12 / 树莓派 OS / Armbian 缺 libicu70（Ubuntu 22.04 编译的库版本不匹配）时，自动从 Ubuntu 官方源下载对应架构 .deb 安装（arm64 / armhf / x64 全覆盖）
- 🔧 **lame**：二进制转码 mp3 必需的外部命令，自动 `apt install lame`
- 🔧 **edge TTS 三连坑**：python3-pip 缺失自动装；Debian 12 PEP 668 自动加 `--break-system-packages`；pip 默认走清华镜像避免下载损坏
- 🔧 dispatcher 协作依赖（ini 等 node 包）：自动 `npm install`（默认走 npmmirror 镜像）
- 🔧 TTS provider 的 npm 包（crypto-js/ws/log4node）：自动装

**Audio8 自动修复**（`provider=audio8` 或本机装了 audio8 时才检查）：

| 问题 | 自动修复动作 |
|---|---|
| 服务没开机自启 | `systemctl enable audio8-tts` |
| 服务没运行 | `systemctl restart audio8-tts` |
| venv 缺 onnxruntime | pip 装 `onnxruntime>=1.22,<1.24` |
| onnxruntime 版本太新（≥1.24） | **自动降级**到 <1.24（0.1B runtime 的硬性要求，不修服务起不来） |
| venv 缺 tokenizers | pip 装 `tokenizers>=0.20,<0.23` |
| 模型没下载 / 不完整 | **自动下载**（~423MB，几分钟）。加 `--fix-no-model` 可跳过 |
| 默认音色缺失 | 调 fetch-model 补音色（模型已在，秒过） |
| 缺 ffmpeg | 自动装系统包（apt/dnf/yum/apk/pacman） |

> 模型下载走 `adoremix audio8-fetch-model` 子进程 —— 因为 fetchModel 是异步的，
> 而 doctor 是同步函数，直接调的话 doctor 会先退出、下载刚开始就断了。
>
> 远程部署（Audio8 在另一台机器上）时 doctor 不会查本机 systemd，
> 但会提醒你 `audio8_base_url` 还是默认值 —— 那种情况合成必然连不上。

输出示例：
```
=== AdoreMix 健康检查 ===
✓ Node.js v20.20.2
✓ 平台子包 @oxiaom/adoremix-linux-arm64
✓ 工作目录二进制 AdoreMixV8.0.17_console_linuxarm64
✓ 动态库依赖完整
✓ config.ini
✓ .Adore.db (146.0 KB)
✓ 服务运行中 PID=70210

=== TTS Provider 检查 ===
当前 provider: minimax
✓ minimax provider 所有依赖就绪

🎉 全部正常
```

---

## 可选组件

以下是**可选安装**的组件，不装不影响 AdoreMix 主服务。

- NGINX 静态加速 / 设备配置管理 UI / Audio8 TTS：**仅 Linux**（依赖 systemd）
- MP3Server 音频分块服务：**全平台**（Windows / Linux x64 / ARM64 / ARM / macOS）

### NGINX 静态加速

媒体文件（mp3 等）走 nginx 直接出，减轻 AdoreMix 设备服务压力。端口 9876，开机自启。

```bash
adoremix nginx install      # 安装并配置（preurl 自动改为 http://IP:9876/）
adoremix nginx uninstall    # 卸载（preurl 还原到原 12080 端口）
adoremix nginx status       # 查看状态
```

- 挂载静态目录 `etc/docroot`
- mp3/wav/m4a 等媒体文件加 30 天缓存头，js/css/图片 7 天缓存
- 安装完成后 `Settings.preurl` 自动改为 `http://<本机IP>:9876/`
- 需 root，会自动 `apt/dnf install nginx`

### 设备配置管理 UI（config-manager）

Web 界面管理设备，端口 9877，开机自启。三个功能页：**配置 IP 地址 / 修改 config.ini / 查看运行日志**。

```bash
adoremix config-manager install      # 安装（检测 python3 + Flask，自动装）
adoremix config-manager uninstall    # 卸载
adoremix config-manager status       # 查看状态
```

- 访问：`http://<本机IP>:9877/`
- 需 root + python3；Flask 缺失时自动 `python3 -m pip install flask`
- 修改的 `config.ini` 指向 AdoreMix 工作目录（`ADOREMIX_WORKDIR` 环境变量）

### Audio8 TTS（本地离线 TTS，自动安装）

基于 [Audio8-AI/Audio8_TTS](https://github.com/Audio8-AI/Audio8_TTS)（0.1B 参数、Apache 2.0、支持中文，0.1B INT8 ONNX CPU 推理）。在本机（Linux）执行安装，自动解包源码 + 创建 venv + 装依赖 + 起 systemd 服务。**Windows/macOS 不支持**（依赖 systemd），需在 Linux 主机上跑。

```bash
# 1. 装运行时（源码内置离线 tarball + venv + systemd，几分钟）
adoremix audio8 install

# 2. 下模型（核心 ~423MB，默认走 hf-mirror.com 国内可达；自动生成默认音色）
adoremix audio8-fetch-model

# 3. 重启生效 + 检查
systemctl restart audio8-tts
adoremix audio8 status            # 健康检查（GET /api/health）

# 卸载
adoremix audio8 uninstall
```

- 端口：**8024**；健康检查 `GET /api/health`；API 文档 `http://127.0.0.1:8024/docs`
- 模型源默认 `hf-mirror.com`（国内可达）→ `huggingface.co` 兜底，单文件自动切换
- **自托管模型**：把模型 10 个文件放到自己服务器后 `adoremix audio8-fetch-model https://你的域名/模型目录/`，或设环境变量 `ADOREMIX_AUDIO8_MODEL_URL`（模型数据文件全平台通用）
- 模型目录：`~/audio8/onnx_runtime_0_1b_int8/model/`（与 systemd 单元一致，勿手工挪动）
- **默认音色**：Audio8 无预置音色库，fetch-model 会自动把模型内置参考音物化为 `default` 音色，开箱即用
- **声音克隆**（可选）：0.5~30 秒参考音频 + 转写文本，`POST /api/voices/register`；需额外下载注册子模型（+396MB）：`adoremix audio8-fetch-model --registration`
- 服务端返回 WAV，AdoreMix 自动用 ffmpeg 转 MP3 推给设备（ffmpeg 必需）
- 推理线程数按 CPU 核数自动设置（`ARKTTS_THREADS`）
- 适配发行版：Debian/Ubuntu（apt）、RHEL/CentOS/AlmaLinux（dnf/yum）、Alpine（apk）、Arch（pacman）
- 内存占用：模型加载后约 1.8GB，建议 ≥3GB RAM 的机器安装
- install 结束自动写本地 config.ini：`[TTS] provider=audio8, audio8_base_url=http://127.0.0.1:8024`

**装完之后怎么让 AdoreMix 用它？**

```bash
# 1. 装完确认服务在跑
adoremix audio8 status          # GET /api/health
#    不通就 systemctl restart audio8-tts

# 2. 让 AdoreMix 切到 audio8（写 config.ini [TTS]）
adoremix tts config             # 交互式选 audio8，会顺便问服务地址
#   或直接写：
adoremix config set TTS.provider audio8
adoremix config set TTS.audio8_base_url http://127.0.0.1:8024

# 3. 验证
adoremix tts deps               # 依赖 + 服务可达性检查
adoremix tts test "你好"         # 生成测试 mp3

# 4. 体检（有问题的话让 doctor 自动修）
adoremix doctor                 # 只看有什么问题
adoremix doctor --fix           # 自动修（服务没起/缺 pip 包/缺 ffmpeg/模型没下…）
adoremix doctor --fix --fix-no-model   # 同上，但不下 423MB 的模型
```

> ⚠️ **远程部署必须手工配 `audio8_base_url`**。
> Audio8 装在另一台机器上时，AdoreMix 这边默认会连 `127.0.0.1:8024`
> —— 那个端口上什么都没有，日志表现为"连接失败"。
> 写成 `http://<Audio8所在机器IP>:8024` 才对。

### Audio8 完整配置手册

Audio8 是**自部署**的离线 TTS：模型跑在你自己机器上，AdoreMix 通过 HTTP 调用它。
和 xf/minimax/edge 的区别是 —— 前三个是云服务（有 token、要联网），
Audio8 是**自托管服务**（要一台 Linux 机器跑推理）。

#### 两种部署形态

| 形态 | Audio8 跑在哪 | `audio8_base_url` 怎么填 | 适合 |
|---|---|---|---|
| **本机部署** | 和 AdoreMix 同一台 Linux 机器 | `http://127.0.0.1:8024`（默认） | 单机一体，最简单 |
| **远程部署** | 另一台 Linux 机器（可弱可强） | `http://<那台机器IP>:8024` **必须改** | AdoreMix 机器资源不够 / 多个 AdoreMix 共用一个推理服务 |

> ⚠️ **远程部署最容易踩的坑**：不填 `audio8_base_url` 的话，
> AdoreMix 会去连 `127.0.0.1:8024` —— 那台机器上根本没有 Audio8 服务，
> 表现是 TTS 一直失败、日志里是"连接失败"。
> `adoremix doctor` 会专门检查这一项。

#### 本机部署完整步骤

```bash
# 1. 装运行时（解包源码 + 建 venv + 装依赖 + 注册 systemd 服务）
#    需要 root。会自动写 config.ini：
#      [TTS] provider=audio8
#      [TTS] audio8_base_url=http://127.0.0.1:8024
adoremix audio8 install

# 2. 下模型（~423MB，默认走 hf-mirror.com 国内可达）
#    下完会自动把模型内置参考音物化成 default 音色
adoremix audio8-fetch-model

# 3. 重启服务（模型冷启动加载约 20-30 秒）
systemctl restart audio8-tts

# 4. 确认健康
adoremix audio8 status          # GET /api/health 返回 200 才算好

# 5. 让 AdoreMix 用它
adoremix tts config             # 交互式选 audio8
# 或直接写：
adoremix config set TTS.provider audio8
adoremix config set TTS.audio8_base_url http://127.0.0.1:8024

# 6. 验证
adoremix tts deps               # 依赖 + 服务可达性
adoremix tts test "你好，这是测试" # 生成 tty/_cli_test.mp3
```

#### 远程部署完整步骤

在**跑 Audio8 的那台 Linux 机器**上（和上面 1~4 步一样）：

```bash
adoremix audio8 install
adoremix audio8-fetch-model
systemctl restart audio8-tts
adoremix audio8 status
```

在**跑 AdoreMix 的机器**上：

```bash
adoremix config set TTS.provider audio8
adoremix config set TTS.audio8_base_url http://192.168.1.114:8024
adoremix tts deps               # 确认能连通
adoremix tts test "你好"
```

> Audio8 服务默认监听 `0.0.0.0:8024`（systemd 单元里是 `--host 0.0.0.0`），
> 所以跨机器访问没问题。**但要注意防火墙/安全组要放行 8024**。

#### 配置文件

全部配置都在工作目录的 `config.ini`：

```ini
[TTS]
provider=audio8                          ; 用 audio8
audio8_base_url=http://127.0.0.1:8024   ; Audio8 服务地址
audio8_voice_override=                  ; 留空 = 用模型默认音色
```

| 键 | 说明 | 默认值 |
|---|---|---|
| `TTS.provider` | 选 `audio8` | xf |
| `TTS.audio8_base_url` | Audio8 服务地址（**远程部署必填**） | http://127.0.0.1:8024 |
| `TTS.audio8_voice_override` | 强制指定音色（留空用 default） | (空) |

#### 音色

Audio8 **没有预置音色库** —— 第一个音色由 `audio8-fetch-model` 从模型内置的
参考音频物化出来，名字叫 `default`。所有标准 voice 短名（`xiaoyan`、
`yunxi` 等）都会映射到 `default`：

```
$ adoremix tts voices
  xiaoyan      → default   小燕 - 女声（讯飞，WebUI 默认）
  ...
```

所以 **Audio8 目前只有一种音色**（模型自带的那条参考音）。
要换音色需要走**声音克隆**（见下）。

#### 声音克隆（可选）

用 0.5~30 秒参考音频克隆出自己的音色：

```bash
# 1. 额外下载注册子模型（+396MB）
adoremix audio8-fetch-model --registration

# 2. 注册音色（向 Audio8 服务发请求）
curl -X POST http://127.0.0.1:8024/api/voices/register   -F "audio=@我的参考音频.wav"   -F "text=参考音频对应的文字"   -F "name=my_voice"

# 3. 在 config.ini 里指定用哪个音色
adoremix config set TTS.audio8_voice_override my_voice
```

> 注册音色落在 `~/audio8/onnx_runtime_0_1b_int8/voices/<name>/`。

#### 模型来源

默认按顺序尝试，**单个文件下载失败会自动切下一个源**：

1. `https://hf-mirror.com/Audio8/audio8-TTS-0.1B-ONNX-INT8/resolve/main/`（国内可达）
2. `https://huggingface.co/Audio8/audio8-TTS-0.1B-ONNX-INT8/resolve/main/`（官方，国内常被墙）

**自托管模型**（内网无外网时）—— 把模型文件放到自己的 HTTP 服务上：

```bash
adoremix audio8-fetch-model https://your-host/models/audio8/
# 或设环境变量
export ADOREMIX_AUDIO8_MODEL_URL=https://your-host/models/audio8/
```

> 模型数据文件**全平台通用**（Linux/Windows/macOS 的模型是同一份），
> 只是运行时的推理代码不同。

#### 环境变量

| 变量 | 作用 | 默认 |
|---|---|---|
| `ADOREMIX_AUDIO8_BASE_URL` | `audio8 status` 检查的服务地址 | http://127.0.0.1:8024 |
| `ADOREMIX_AUDIO8_MODEL_URL` | 模型下载源（自托管用） | hf-mirror → huggingface |
| `ADOREMIX_AUDIO8_MODEL_DIR` | 模型存放目录 | `~/audio8/onnx_runtime_0_1b_int8/model` |
| `ADOREMIX_AUDIO8_WITH_REGISTRATION` | 设为 `1` 时连注册子模型一起下 | (未设) |
| `ARKTTS_THREADS` | 推理线程数（systemd 单元里按 CPU 核数自动设） | 自动 |

#### systemd 单元

Audio8 由 `audio8-tts.service` 管理：

```bash
systemctl status audio8-tts      # 状态
systemctl restart audio8-tts     # 重启（改完模型/音色要重启才生效）
systemctl enable audio8-tts      # 开机自启
journalctl -u audio8-tts -n 50  # 看日志
```

单元里的关键环境变量（一般不用改）：

```ini
WorkingDirectory=~/audio8/onnx_runtime_0_1b_int8
Environment=ARKTTS_MODEL_DIR=.../model
Environment=ARKTTS_VOICES_DIR=.../voices
Environment=ARKTTS_PRECISION=int8
Environment=ARKTTS_THREADS=<核数>
ExecStart=.../python -m uvicorn arktts_runtime.service:app --host 0.0.0.0 --port 8024
```

#### Audio8 HTTP API（开发者参考）

Audio8 提供 OpenAI 兼容的语音合成接口，AdoreMix 就是调它：

| 接口 | 方法 | 说明 |
|---|---|---|
| `/v1/audio/speech` | POST | 语音合成（OpenAI 兼容）。请求体：`model` / `input`（≤1000 字）/ `voice` / `response_format`（`wav`\|`pcm`） |
| `/api/health` | GET | 健康检查。返回 `ok` / `model` / `precision` / `providers` |
| `/api/voices/register` | POST | 注册克隆音色。表单字段：`audio`（文件）/ `text` / `name` / `overwrite`（可选） |
| `/` | GET | 自带的测试页面（浏览器直接打开就能试） |

约束（来自 Audio8 源码）：
- 参考音频时长 **0.5 ~ 30 秒**，最大 50MB
- 合成文本单次 **≤1000 字**
- `response_format` 只支持 `wav` / `pcm`（**没有 mp3**）——
  AdoreMix 收到 WAV 后用 ffmpeg 转成 mp3 再推给设备

#### 目录结构

```
~/audio8/onnx_runtime_0_1b_int8/
├── .venv/bin/python          venv 解释器（onnxruntime / tokenizers 装在这）
├── model/                    模型文件（10 个，~423MB）
│   ├── runtime_manifest.json
│   ├── config.json
│   ├── reference_codes.npy
│   ├── codec_decoder_fp16.onnx{,.data}
│   ├── slow_ar_int8.onnx{,.data}
│   ├── fast_ar_int8.onnx{,.data}
│   └── tokenizer/tokenizer.json
├── voices/default/           音色（meta.json + codes.npy）
└── src/                      Audio8 运行时源码
```

> **不要手工挪动这些目录** —— systemd 单元里的路径是写死的。

#### 排障

| 现象 | 原因 | 处理 |
|---|---|---|
| `tts test` 报「连接失败」 | 地址不对 | `adoremix config set TTS.audio8_base_url http://<正确IP>:8024` |
| 服务连不上（跨机器） | 防火墙没放行 | 放行 8024；确认服务 listen 在 0.0.0.0 |
| 服务起不来 | 模型没下 | `adoremix audio8-fetch-model` |
| 服务起不来 | onnxruntime 版本太新 | 0.1B runtime 要求 **<1.24**；`doctor --fix` 会自动降级 |
| 合成很慢 | CPU 性能不足 | 见下面的性能实测；定时广播预生成可用，实时喊话不建议 |
| OOM / 服务被杀 | 内存不足 | 模型常驻 ~1.8GB，建议 ≥3GB RAM |
| 生成的音频是 WAV 不能播 | 缺 ffmpeg | `apt install ffmpeg`（`doctor --fix` 会自动装） |
| 找不到音色 | 音色没生成 | 重跑 `adoremix audio8-fetch-model`（模型已在，秒过） |

**最快的定位方式**：

```bash
adoremix doctor --fix    # 一把梭：服务没起/缺 pip 包/缺 ffmpeg/模型没下… 全修
```

#### 卸载

```bash
adoremix audio8 uninstall     # 停服务 + 删 systemd 单元 + 删 venv
# 模型目录要手工删（~700MB）：
rm -rf ~/audio8
```

### ⚠️ 性能实测（2026-10，114 干净机器端到端验证）

CPU int8 推理速度取决于 CPU 核数与单核性能：

| 硬件 | 实测 | 结论 |
|---|---|---|
| 2 核 Celeron G4900 @3.1GHz | 生成 1 秒音频约需 15 秒（RTF≈15×） | 定时广播预生成可用，实时喊话不建议 |
| 4 核及以上现代 CPU | 预计 RTF 3~6× | 定时广播流畅，短句接近可用 |

- 全链路已实测通过：install → fetch-model → 默认音色 → 合成 MP3（含 WAV→MP3 转码）
- 冷启动加载模型约 20~30 秒；长文本按比例耗时，建议广播文本控制在 100 字内
- 弱 CPU 机器建议：定时广播提前生成，或继续用 xf（讯飞）/edge（微软云）云端 TTS

### MP3Server 音频分块服务（选装，全平台）

设备端按 TCP 协议分块拉取 MP3 文件的服务（原 `Adore_mix2/MP3Server` 的 Node 重实现，线协议完全一致）。
与 AdoreMix 主包同一套分发，**无需编译**，Windows / Linux x64 / ARM64 / ARM / macOS 通用。

```bash
adoremix mp3server install     # 注册系统服务（Linux systemd / Windows 服务），开机自启
adoremix mp3server status      # 检查服务 + 端口 + docroot
adoremix mp3server uninstall   # 卸载服务（config 与媒体文件保留）
adoremix mp3server serve       # 前台运行（调试用）
```

- **默认端口 6665**，可在 `config.ini` 修改：`[MP3Server] port=6665`
- **docroot** 默认 = 工作目录下 `etc/docroot`（与 nginx 选装共用同一份媒体目录），可用 `[MP3Server] docroot=` 指定其它目录

#### 修改端口 / 修改媒体目录

两项都改 `config.ini` 后**重启服务**生效，不需要重装：

```bash
# 改端口（例：6665 → 7000）
adoremix config set MP3Server.port 7000
systemctl restart adoremix-mp3server
adoremix mp3server status        # 确认新端口在监听

# 改媒体目录（例：指向独立磁盘 /data/mp3）
adoremix config set MP3Server.docroot /data/mp3
systemctl restart adoremix-mp3server
adoremix mp3server status        # 会显示该目录下的文件数

# 查看当前值
adoremix config get MP3Server.port
adoremix config get MP3Server.docroot
```

⚠️ 注意事项：

1. **设备侧要同步改**：MP3Server 由设备主动连 TCP，设备配置里指向的端口/地址必须与服务端一致，否则改完服务端设备连不上。
2. **必须重启服务**：端口和目录都在服务启动时从 `config.ini` 读取，改配置不会热生效。
3. **目录权限**：服务以安装用户运行（root 安装即 root），自定义 docroot 需该用户可读，否则拉流报 `File not found or cannot open`。
4. **文件缓存**：音频起始位置按文件路径缓存，同名文件被替换后建议重启服务刷新。
5. `docroot` 修改不影响 nginx 选装（nginx 有自己的 `etc/docroot` 路径）；两边要一致时请分别配置。
- **协议**（与设备端约定）：
  1. 设备连接后发一行相对路径（如 `music/a.mp3\n`）
  2. 服务端回一行音频字节数（自动跳过 ID3v2 标签，从第一个 MP3 帧开始算）`\n`
  3. 设备发一行字节数 N（≤1MB），服务端回 N 字节音频；重复
  4. 读到文件尾服务端回 `close\n` 并断开；设备可随时发 `close` 主动断开
- **极老固件兼容**：早期版本首包返回 `well\n`（不带文件大小）。若现场老设备连上后不拉流，设置
  `adoremix config set MP3Server.legacy_handshake true` 并 `systemctl restart adoremix-mp3server`（其余流程不变）
- 路径会做安全校验（禁止 `../` 和绝对路径，禁止越出 docroot）
- 空闲 10 分钟自动断开；单次请求上限 1MB（与原版一致）
- 日志：`<工作目录>/logs/mp3server.log`（systemd 下也可 `journalctl -u adoremix-mp3server -f`）

> 与 nginx（9876 HTTP 静态）的区别：MP3Server 是**设备主动分块拉流**的老协议（TCP 行协议），
> 适用于只支持该协议的老设备；新设备走 nginx HTTP 即可。

### 多机部署方案
- 内存 ≥3GB 的 Linux 主机：本机装 Audio8（全离线，不依赖云 TTS）
- 小内存/弱 CPU 机器（如 ARM 盒子）：不装 Audio8，`config.ini` 的 `audio8_base_url` 指向局域网内已装的 Audio8 机器（如 `http://192.168.1.114:8024`）
- 都不装时用默认的 xf（讯飞）或 edge（微软云）TTS，无需本地模型

---

## 配置项详解

配置文件在工作目录的 `config.ini`，用标准 INI 格式。可以用命令改，也可以直接编辑。

### 常用命令

```bash
adoremix config list                       # 列出全部
adoremix config get Settings.LocalIP       # 读单项
adoremix config set Settings.LocalIP 1.2.3.4   # 写单项
adoremix config init --force               # 重生成默认配置
```

### 关键配置项

#### [Settings] 段

| 键 | 说明 | 默认值 |
|---|---|---|
| `LocalIP` | 本机对外 IP（**必须改**） | 127.0.0.1 |
| `Meida_ip` | 媒体服务 IP（跟随 LocalIP） | 127.0.0.1 |
| `Fip` | 文件服务 IP（跟随 LocalIP） | 127.0.0.1 |
| `preurl` | 设备拉资源基准 URL | http://127.0.0.1:12080/ |
| `isopenrizhi` | 日志开关（true 会保存 mp3 + 播放日志） | false |
| `DevOfflineTimeout` | 设备静默多少秒判定离线（局域网 15，公网 25~40）。仅 `DevOfflineMode=app` 时有效 | 25 |
| `DevOfflineMode` | 离线判定方式：tcp=只看 TCP 状态（默认）/ app=应用层静默超时 / off=不主动判定 | tcp |
| `DevHeartbeatSend` | 是否主动做保活交互：on / off | on |
| `DevHeartbeatMode` | 保活交互策略：alt（默认，兼容新旧固件）/ okok / jxxx | alt |
| `webui` | WebUI 版本（low / high） | low |
| `wbport` | web 后台端口 | 6082 |
| `DataPort` | 媒体数据端口 | 6002 |
| `ManagePort` | 管理端口 | 6007 |
| `task_ip` | MySQL 主机 | 127.0.0.1 |
| `sqltask_port` | MySQL 端口 | 3307 |
| `task_username` | MySQL 用户名 | root |
| `task_passwd` | MySQL 密码 | (空) |
| `basename` | MySQL 数据库名 | adore |
| `dbk` | 数据库类型：3=SQLite（默认）/ 1=MySQL | 3 |
| ~~`EnableRedis`~~ / ~~`RedisIP`~~ / ~~`RedisPort`~~ / ~~`RedisAUTH`~~ | **已废弃**（Redis 代码已移除，配置被忽略） | — |
| `ttsxfAPPID` / `ttsxfAPISecret` / `ttsxfAPIKey` | 讯飞 TTS 凭证 | (空) |

#### [TTS] 段

| 键 | 说明 | 默认值 |
|---|---|---|
| `provider` | TTS provider（`xf` / `minimax` / `edge` / `audio8`） | xf |
| `minimax_token` | MiniMax API token | (空) |
| `audio8_base_url` | Audio8 TTS 服务地址（**远程部署必填**，否则会连到本机 8024 端口） | http://127.0.0.1:8024 |

#### [MP3Server] 段（选装 MP3Server 音频分块服务）

| 键 | 说明 | 默认值 |
|---|---|---|
| `port` | MP3Server 监听端口（改后需重启服务，设备侧同步修改） | 6665 |
| `docroot` | 媒体文件根目录（空 = 工作目录 `etc/docroot`） | (空) |
| `legacy_handshake` | 极老设备固件兼容：改用旧版握手方式 | false |

#### [listener] 段（QtWebApp HTTP 服务）

| 键 | 说明 | 默认值 |
|---|---|---|
| `port` | HTTP 服务端口（**网页访问**） | 12080 |
| `minThreads` / `maxThreads` | 线程池 | 100 / 3000 |
| `maxRequestSize` | 单请求最大 | 16 MB |
| `maxMultiPartSize` | 文件上传最大 | 100 MB |

#### 端口清单

| 端口 | 用途 |
|---|---|
| **12080** | HTTP API + 网页（浏览器访问） |
| 6665 | MP3Server 分块推流（选装，可改 `[MP3Server] port`） |
| 9876 | nginx 静态加速（选装，`adoremix nginx install`） |
| 9877 | 设备配置管理 UI（选装，`adoremix config-manager install`） |
| 8024 | Audio8 本地 TTS（选装，`adoremix audio8 install`） |

> 设备内部通信端口与协议不在公开文档中说明，请在私有部署环境中按需配置防火墙。
| 6003/6006 | 推流端口 |

---

## 工作目录结构

```
/opt/adoremix/                      ← 工作目录（root 用户）
├── AdoreMixV8.0.17_console_linux*  ← 主二进制
├── config.ini                      ← 配置文件
├── .Adore.db                       ← SQLite 数据库（默认数据）
├── tts.js                          ← Qt 调用入口（wrapper）
├── find.js / findsc.js             ← Node 协作脚本
├── adoremix-tts/                   ← TTS dispatcher
│   ├── tts.js                      ← dispatcher 主逻辑
│   ├── voice-mapping.js            ← 19 个标准 voice 短名
│   └── providers/
│       ├── xf.js                   ← 讯飞实现
│       ├── minimax.js              ← MiniMax 实现
│       └── edge.js                 ← Edge TTS 实现
├── etc/
│   ├── docroot/                    ← WebUI 静态资源
│   │   ├── index.html
│   │   ├── assets/
│   │   ├── js/
│   │   └── mp3/                    ← 用户上传的 mp3
│   ├── templates/                  ← HTML 模板
│   └── ssl/                        ← SSL 证书
├── conf/                           ← nginx 配置模板
├── html/                           ← 错误页等
├── lib/                            ← Qt + 第三方 .so 依赖
├── platforms/                      ← Qt platform plugins
├── sqldrivers/                     ← SQL 驱动（含 sqlitecipher）
├── bearer/ iconengines/ imageformats/ mediaservice/ audio/   ← Qt plugins
├── translations/                   ← Qt 翻译文件
├── qt.conf                         ← Qt plugins 路径提示
├── var/                            ← PID + 运行日志
│   ├── app.pid
│   └── app.log
├── logs/                           ← 服务日志（systemd 模式）
│   ├── svc.log / svc.err           ← 主服务输出
│   └── mp3server.log               ← MP3Server 输出（装了选装时）
├── mp3server-winservice.js         ← Windows 服务包装脚本（仅 Windows 装了 MP3Server）
├── tty/                            ← TTS 临时音频
├── dmp/                            ← 崩溃转储
├── temp/                           ← 临时文件
└── package.json                    ← Node 协作依赖
```

---

## 升级与卸载

### 升级

```bash
# 1. 升级主包（务必用官方源：npmmirror 子包同步有延迟）
npm install -g @oxiaom/adoremix@latest --registry https://registry.npmjs.org

# 2. 检查版本一致性（主包与平台子包必须是同一版本）
adoremix version
```

如果 `adoremix version` 提示「平台子包版本不一致」（例如主包 1.0.67、子包 1.0.64），说明 npm 复用了缓存的旧子包：

```bash
# 一键修复（按主包版本用官方源重装子包）
adoremix doctor --fix

# 或手动指定子包版本（Linux x64 示例，其他平台换成对应子包名）
npm install -g @oxiaom/adoremix@1.0.67 @oxiaom/adoremix-linux-x64@1.0.67 \
  --registry https://registry.npmjs.org --prefer-online --force
```

然后刷新工作目录里的二进制和资源：

```bash
# 覆盖二进制/资源，config.ini、.Adore.db、docroot 媒体文件都会保留
adoremix install --force

# 重启主服务（systemd 托管时自动走 systemctl）
adoremix restart

# 选装组件按需重启（代码随主包升级，重启即生效）
systemctl restart adoremix-mp3server   # 装了 MP3Server
systemctl restart audio8-tts          # 装了 Audio8
systemctl restart nginx               # 装了 nginx 加速

# 最终体检
adoremix doctor
```

`--force` 会覆盖二进制和资源，但**不会覆盖 config.ini**（已存在时保留）。

平台子包名对照：`@oxiaom/adoremix-win32-x64`、`-linux-x64`、`-linux-arm64`、`-linux-arm`、`-darwin-arm64`。

> 回滚到指定版本：把上面命令里的 `@latest` 换成 `@1.0.60` 即可，同样需要 `adoremix install --force` 刷新工作目录。

### 卸载

推荐用内置命令（自动停服务 + 卸系统服务）：

```bash
# 只卸服务，保留工作目录（config.ini / .Adore.db / docroot 媒体文件都在）
adoremix uninstall

# 连工作目录一起删（不可恢复，会删所有配置和用户数据）
adoremix uninstall --purge

# 最后卸 npm 包
npm uninstall -g @oxiaom/adoremix
```

选装组件需要单独卸（主包卸载不会自动处理）：

```bash
adoremix mp3server uninstall
adoremix audio8 uninstall
adoremix nginx uninstall
adoremix config-manager uninstall
```

> `adoremix uninstall --purge` 等价于以前的「停服务 + 删 /opt/adoremix」手工步骤；
> 反复做干净环境测试时用 `--purge` 最省事。

---

## 故障排查

### 服务起不来

```bash
# 1. 跑健康检查
adoremix doctor --fix

# 2. 看日志
adoremix logs --follow
# 或前台启动看实时输出
adoremix start
```

### 浏览器打不开（12080 端口）

```bash
# 1. 检查服务在跑
adoremix status

# 2. 检查端口监听
ss -tlnp | grep 12080

# 3. 检查防火墙
sudo ufw allow 12080/tcp   # Ubuntu
```

### 缺动态库

v1.0.3+ 已经把所有依赖打包进 `lib/`，正常情况不会缺。如果遇到：

```bash
adoremix doctor --fix    # 自动识别 + apt install
```

### Windows 启动即崩（0xc000007b / 64 位 exe + 32 位 Qt DLL）

v1.0.22 及更早的 win32-x64 包内 `AdoreMixV8X.exe` 是 64 位，但 Qt5*.dll 是 32 位 Qt 5.9.0，64 位 exe 加载 32 位 DLL → 启动即崩。**v1.0.23 起已统一为 64 位 Qt 5.15.2。** 老版本升级：

```bash
npm install -g @oxiaom/adoremix@latest
adoremix install --force     # 刷新工作目录新二进制（不覆盖 config.ini）
adoremix restart
```

### Linux Ubuntu 运行中崩溃（库不兼容）

多为系统库版本不兼容，最典型三种：

- **libstdc++ 太旧**：捆绑 Qt 5.15 需 `GLIBCXX_3.4.29`（GCC 9 时代符号，Ubuntu 20.04+），太旧会在运行中 undefined symbol 崩溃（"启动一会儿就崩"）。
- **glibc 太旧**：需 `GLIBC_2.34`（二进制在 Ubuntu 22.04 编译，Ubuntu < 22.04 直接加载失败）。
- **缺 libicu70 / 其他库**：Debian 12 / 树莓派 OS / Armbian 等 apt 只有 libicu72，缺 libicu70。

排查：

```bash
adoremix doctor        # v1.0.24 起逐项核对所有依赖版本（libstdc++/glibc/Qt 捆绑/缺库）
adoremix doctor --fix  # 自动装 ICU70 + apt 可装缺库
```

若仍崩，抓启动错误回传：

```bash
dmesg | tail
# 或前台跑看 stderr：
./AdoreMixV8.0.17_console_linuxx64 config.ini
```

### TTS 不工作

```bash
# 1. 检查 provider 依赖
adoremix tts deps

# 2. 自动修复
adoremix tts deps --fix

# 3. 测试
adoremix tts test "你好"

# 4. 看 TTS 日志（dispatcher 输出到 stdout）
# 前台启动看：adoremix start
```

### 切换 TTS provider 后 Qt 不生效

确认 config.ini 改对了：
```bash
adoremix config get TTS.provider
```

dispatcher 读 config.ini 的 `[TTS].provider` 字段，不读命令行参数。改完不用重启 Qt（每次 Qt 调 `node tts.js` 都会重新读 config.ini）。

### 切换 WebUI 后 mp3 没了

不会发生。v1.0.18+ 只替换 UI 文件（index.html / assets/ / js/），完整保留 `mp3/` 目录。如果遇到，检查版本：
```bash
adoremix version   # 应 ≥ 1.0.18
```

---

### MP3Server（选装）

**设备连不上 / 拉流超时**

```bash
adoremix mp3server status                  # 服务 + 端口 + docroot 一次看全
ss -ltnp | grep 6665                       # 确认端口在监听
journalctl -u adoremix-mp3server -n 50     # 服务日志
```

常见原因：端口被改但设备侧没同步、防火墙未放行端口、消费端连的 IP 不对。

**拉流报 `error: File not found or cannot open`**

- 设备发的是**相对于 docroot 的路径**（`music/a.mp3`，不是 `/data/music/a.mp3`）
- 检查服务运行用户对文件是否有读权限：`ls -l <docroot>/<路径>`
- `docroot` 配置与文件实际位置不一致（`adoremix config get MP3Server.docroot`）

**换了同名文件但播放的还是旧内容**

MP3 起始帧位置按文件路径缓存，替换文件后重启服务：`systemctl restart adoremix-mp3server`。

### Audio8（选装）

**服务起不来 / 600 秒内未就绪**

```bash
adoremix doctor --fix                 # 会检查单元/venv/模型/音色/内存
journalctl -u audio8-tts -n 50
```

最常见原因：模型没下载（`adoremix audio8-fetch-model`）、内存不足（模型常驻约 1.8GB）、onnxruntime 版本不符合 `<1.24` 约束。

**合成很慢**

CPU int8 推理，2 核赛扬实测约 15 秒生成 1 秒音频。弱 CPU 建议只用定时广播预生成，或换云端 TTS（xf/edge）。

## 常见问题

### Q: 必须装 Node.js 吗？

是的。AdoreMix 的 CLI 工具和 TTS dispatcher 都是 Node.js 写的。但**客户机器只需要装 Node.js，不需要装 Qt / python / 编译器**（除非用 edge TTS 才需要 python）。

### Q: 可以不用 npm 吗？

可以。从 GitHub release 下载对应平台的 tarball，解压到工作目录，直接跑二进制。但失去 CLI 的便利（配置向导 / 开机自启 / doctor 等）。

### Q: macOS 支持吗？

**支持 Apple Silicon（arm64）**（v1.0.19+）。macOS **Intel（x64）已放弃支持**（自 v1.0.28 起不再提供 Intel 包）。首次启动若被 Gatekeeper 拦截，运行 `xattr -d com.apple.quarantine <二进制路径>` 即可。

注意：macOS 上 `adoremix service install`（开机自启）暂未实现，用 `adoremix start --daemon` 替代。

### Q: 多个 AdoreMix 实例能共存吗？

可以。用不同工作目录：
```bash
adoremix install --workdir /opt/adoremix-2
adoremix start --workdir /opt/adoremix-2
```

注意改 config.ini 里的端口避免冲突。

### Q: TTS 哪个 provider 最好？

- **质量最高**：xf（讯飞）
- **性价比**：minimax（包月几十，质量接近讯飞）
- **免费测试**：edge（Microsoft Edge TTS，质量不错，但需要 python）
- **完全离线**：audio8（本地部署，不依赖任何云服务；需 Linux + 约 1.8GB 内存 + 423MB 模型，弱 CPU 合成慢，适合定时广播预生成）

建议：先用 edge 测试跑通，正式部署用 minimax；内网/无外网环境用 audio8。

### Q: config.ini 改了不生效？

大部分配置改完要重启：
```bash
adoremix restart
```

TTS provider 切换**不需要重启**（dispatcher 每次调用都重新读 config.ini）。

---

## 联系与反馈

- GitHub: https://github.com/oxiaom/adoremix-npm
- npm: https://www.npmjs.com/package/@oxiaom/adoremix
- 问题反馈：GitHub Issues

---

## 版本历史

- **v1.0.108**: 精简卡号/IMEI 心跳刷屏日志（仅首次或换卡时打印一次，关闭 auto enroll disabled 刷屏，保留 ONLINE 汇总）
- **v1.0.107**: 默认配置不再内置协议密钥（askey/ASKEY/key 留空，安装向导可填）；平台子包不再携带测试 config.ini
- **v1.0.106**: 报警回调新增 `WarningMode` 配置（PLAYAS 默认 / A1 / A9），默认保持旧高优先级 AS 逻辑；A9 对接新固件高优先级播放
- **v1.0.105**: 修复 `install` 复制包内过时 `config.ini` 覆盖全新安装默认配置的问题（自带 TTS dispatcher）
- **v1.0.102**: 启动时自检数据库触发器 —— 缺失补建、定义损坏重建、事务内实测验证（设备改音量后 changetime 不再不动）；附 MySQL→SQLite 库转换器与库体检工具
- **v1.0.101**: 修复上传音频必崩 —— 根因是 libmp3lame 的两个硬限制（stereo interleaved 编码必崩、hip_decode 输入块 8192 会崩），全平台二进制重建
- **v1.0.100**: 登录不再改 token —— 修"服务重启后客户端上传失败"（改 token 只能手动 `/user/resettoken`）
- **v1.0.99**: 修复用了 Audio8 的用户 install 完一调 TTS 就崩（`require('../../src/logger')` 路径错了）
- **v1.0.98**: Audio8 完整接入安装向导 —— 原来只有 edge/xf/minimax 三选一；补 Audio8 完整配置手册与 doctor 自动修复
- **v1.0.97**: 修复 Windows 客户"运行起来不能正常登录" —— SQLite 自动建空库导致服务在跑但登录一律被拒；加种子库兜底（admin/123123123）+ 修 npm 安装覆盖客户库的隐患
- **v1.0.95**: 性能：任务系统查询优化 —— 任务调度器每秒重建任务表，原先几张表一个索引都没有（查询计划全是全表扫描），补 5 个索引
- **v1.0.94**: 性能：静态文件请求不再打开数据库连接
- **v1.0.93**: 修复 darwin-arm64 子包发布卡住（1.0.92 该平台停在"已暂存"不可用，本版重新发布）
- **v1.0.92**: 前端页面更新 —— 补齐三套码率变体（`ultra` 16kbps / `low` 32kbps 默认 / `high` 64kbps），`adoremix config webui` 交互式切换；打包脚本新增校验（Windows 升级包的前端必须与 npm 包同一套，避免两边页面不一致却无从察觉）
- **v1.0.91**: CI 发布凭据修复 —— 原来用的 token 过不了两步验证，自动发布一直被拦下
- **v1.0.90**: 修复 HTTP 响应头出现互斥的两个头（`Content-Length` + `Transfer-Encoding: chunked`）—— 浏览器能容忍，严格客户端（Node/Python/curl）直接报 `HPE_INVALID_TRANSFER_ENCODING`
- **v1.0.89**: 修复设备卡号晚到时档位纠正 —— 4G 设备回 J 应答慢于等待窗口时会先按非 4G 建档，后来只补卡号不补档位，导致一直按低档；判据用"原来没有卡号"，管理员手工调过的档位不受影响；Linux 二进制补上 RPATH
- **v1.0.88**: 崩溃修复（客户现场 dump 定位）—— 线程专属数据库连接被回收时，挂在上面的查询对象从未初始化，析构时对野指针 `delete`；顺带做了一次跨线程全面复盘，修掉同类隐患（重建连接用唯一连接名、不误关共用主连接等）
- **v1.0.87**: darwin-arm64 二进制重建（补上 schema 自检修复与 ICCID 严格校验；其余平台不变）
- **v1.0.86**: 数据库 schema 启动自检修复（升级 exe/Linux 可执行文件不丢数据，缺表缺列自动补）；安装支持 `--port-series 117` 端口系列；darwin-arm64 本版未重建
- **v1.0.85**: 修代码审查发现的 3 个问题 —— 帧粘连吞掉后续协议帧、设备状态同步问题、绝对路径启动时配置静默失效（1.0.84 的二进制不含这些修复，已废弃）
- **v1.0.84**: 4G 设备卡号（ICCID）自动采集与落库；修数据库默认值与表结构迁移的数据丢失隐患；修复带封面/ID3 标签的 MP3 转码时长与音调错误（解码前跳过 ID3v2 标签）；全平台二进制重建
- **v1.0.83**: 修复 1.0.82 darwin 包残留 Homebrew 绝对路径（sqlitecipher/lame/libsharpyuv），新增全量 Mach-O 依赖校验；macOS 请用此版本
- **v1.0.82**: darwin-arm64 首次打出标准 `AdoreMix.app`（Qt 框架/插件），剔除 57MB 测试音频；darwin 包因绝对路径问题被 1.0.83 取代
- **v1.0.81**: ARM (linux-arm64/arm) 二进制更新，包含 libmp3lame 转码与上传修复
- **v1.0.80**: 音频时长改为四舍五入到秒；TTS 保存/播放路径（MPEG-2/2.5 MP3）验证通过；数据库保持默认 SQLite
- **v1.0.79**: 内置 libmp3lame 转码（不再依赖外部 lame）+ 按解码样本精确计算音频时长；支持 MP3/16-bit WAV
- **v1.0.78**: 修复上传音频导致服务崩溃（线程 sqlite 未继承 Mp3Server）；修复 systemd 服务 203/EXEC 与启动即退出
- **v1.0.77**: Windows/Linux x64 二进制更新（sa_snlist 读写锁、未登记 SN 回收、HTTP 设备列表空指针修复）；Linux x64 2000 台 10 分钟验证通过
- **v1.0.76**: 设备接入 P1 泄漏修复（转发节点/喊话通道/按键通道）；MP3 通道 ACK 粘包按个数消费、队列溢出丢最旧包、写失败不再卡流；移除已淘汰的 WiFi 机型（`leixing==2`）专用通道
- **v1.0.74**: 设备连接生命周期改造（会话代际/指针纪律/探活）；默认 `DevOfflineTimeout=25`；文档补齐设备协议、WAL 备份、端口清单
- **v1.0.72**: 设备在线判定改用心跳保活 + 可配置 `DevOfflineTimeout`（默认 20s）；文档补充 SQLite 默认/Redis 已移除
- **v1.0.71**: 新增 `DevOfflineTimeout` 配置项 + 「设备在线判定」章节
- **v1.0.68**: 文档补全（MP3Server 改端口/改目录步骤、配置项表、端口清单、故障排查、卸载命令）+ CLI 帮助
- **v1.0.67**: MP3Server 关闭连接后的输入保护
- **v1.0.66**: MP3Server 尾块发出后立即回 `close`（对齐 C++ 原版）
- **v1.0.65**: **MP3Server 选装**（全平台 TCP 分块推流，Node 实现，`adoremix mp3server`）
- **v1.0.64**: 修复 audio8 服务探测在 Windows 必误报不可达
- **v1.0.63**: doctor 新增 Audio8 本机部署体检（单元/venv/模型/音色/健康/内存/磁盘）
- **v1.0.62**: Audio8 重跑 install 不再删除已下载的 423MB 模型
- **v1.0.61**: 修复 audio8 写 config.ini 的路径与工作目录
- **v1.0.60**: Audio8 0.1B INT8 端到端适配（正确 runtime、uvicorn 启动、线程按核数自适应、默认音色、WAV→MP3）
- **v1.0.58 ~ 1.0.59**: fetch-model 三处修复（307 重定向/真实文件清单/模型目录）+ 安装链路（双层目录平仓/venv 对齐/清华镜像）
- **v1.0.57**: 新增 `audio8-fetch-model`（模型下载与 install 解耦）
- **v1.0.56**: Audio8 内置离线源码 tarball（不依赖 GitHub 可达）
- **v1.0.42 ~ 1.0.55**: Audio8 TTS 选装探索与各发行版环境适配（包管理器嗅探、python3.11、systemd 绝对路径）
- **v1.0.40**: `PackSize` 默认 1024→2048，修复 mp3 流播放卡死
- **v1.0.38**: 设备配置管理 UI 选装（`config-manager`，端口 9877）
- **v1.0.36**: doctor 校验所有捆绑库均从 `lib/` 加载
- **v1.0.34**: 平台子包版本一致性校验（识别镜像同步滞后）
- **v1.0.32**: 新增 `adoremix uninstall`（`--purge` 删工作目录）
- **v1.0.30**: Linux ARM 包 etc 扁平化 + 捆绑 lame
- **v1.0.29**: 补齐 `.Adore.db` 默认数据库
- **v1.0.28**: 放弃 macOS Intel（x64）支持
- **v1.0.27**: 系统要求补充 Linux 发行版兼容矩阵
- **v1.0.26**: 安装路径非 ASCII 拦截
- **v1.0.24**: doctor 增加所有依赖库版本兼容性检查
- **v1.0.23**: Windows 统一 Qt 5.15.2（修复 64 位 exe + 32 位 DLL 崩溃）
- **v1.0.18**: WebUI 切换保留用户数据（mp3 等）
- **v1.0.17**: WebUI 多版本（low 16k / high 44.1k）
- **v1.0.15**: TTS dispatcher 完整版（xf / minimax / edge + CLI 命令）
- **v1.0.10**: doctor 集成 TTS 检查
- **v1.0.7**: 新增 doctor 健康检查命令
- **v1.0.6**: 日志开关默认 false（避免占磁盘）
- **v1.0.5**: config network / preurl 子命令
- **v1.0.3**: 完整依赖打包（libdouble-conversion + libpcre2-16 + .Adore.db）
- **v1.0.0**: 首版发布（4 平台 + CLI + systemd / Windows Service）
