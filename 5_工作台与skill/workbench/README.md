# 最小启动入口

作品体检和本地计划只需要 `python -m pip install -r requirements.txt`，然后 `python app.py`。无需先安装下文的可选发布引擎。Windows 使用 `.venv/Scripts/python.exe`，macOS/Linux 使用 `.venv/bin/python`。当前所有发布按钮均为 Dry-Run。

# 自媒体本地创作工作台

这是一个可本地一键启动的「自媒体工作台」网页应用（默认运行在 `http://127.0.0.1:8765`），采用深色大字排版设计，面向日常复盘与录屏展示。

## 功能概览

1. **上半区 · 作品体检**：
   - 基于独立数据读取模块（`services/works_provider.py`），加载最近 10 条作品数据（支持切换本地示例数据与账号真实数据）。
   - 自动计算每条作品的**千播赞、千播藏、千播评、千播涨粉**。
   - 对照通用过线参考线逐项打 `✅` / `❌`：
     - `2 秒跳出 < 42%`
     - `完播 > 10%`（仅考核 20 秒以内视频，超过 20 秒标注为不计入）
     - `千播赞 > 30`、`千播藏 > 15`、`千播评 > 5`、`千播涨粉 > 3`
   - 当样本 ≥ 8 条时，自动计算并列出本号数据的**前 25% 水平参考**。
   - 自动提取**2 秒跳出率最高的 3 条作品**，分析开头第一句是否存在慢热寒暄或缺少数字/结果的问题，并给出**不超过 15 字、带具体数字或具体结果**的 3 个新开头。
   - 总结千播涨粉 Top 3 的共同点，并给出下一条拍摄与开头建议。
2. **下半区 · 发布计划**：
   - 集成开源工具 `dreammis/social-auto-upload`（MIT 协议）。
   - 支持本地挑选视频、填写标题与标签、设置定时发布时间、勾选发布平台（默认展示「抖音」「平台 2」「平台 3」「平台 4」），并将计划持久化至 `data/publish_plans.json`。
   - **安全预演（Dry-Run）模式**：点击「一键发布」时，仅校验引擎状态、视频文件、标题排期、本地凭证状态并拼装待执行命令行预览，最终落入「已排队 · 待确认」状态，绝不向平台发起真实发表操作。

## 目录结构

```text
workbench/
├── app.py                   # Flask Web 服务与 API 入口
├── start.sh                 # 一条命令启动脚本
├── services/
│   ├── works_provider.py    # 独立数据读取模块（切换真实数据时只需更新此模块或数据文件）
│   ├── analyzer.py          # 作品体检计算与开头诊断引擎
│   └── publisher.py         # 发布计划持久化与 social-auto-upload Dry-Run 校验
├── data/
│   ├── works_sample.json    # 默认 10 条示例作品数据
│   └── publish_plans.json   # 发布计划本地持久化队列
├── videos/                  # 本地待发布视频目录
├── index.html               # 前端页面（液态玻璃风格；直接双击打开 = 示例数据预览）
├── static/                 # style.css / app.js / logo.svg / demo-data.js（示例数据）
│   ├── style.css
│   └── app.js
└── vendor/social-auto-upload/ # 开源发布引擎源码
```

## 安装与依赖

### 前置依赖
- **操作系统**：macOS / Linux
- **包管理器**：`uv`（会自动管理所需的 Python 3.11 环境，无需改动系统自带 Python）
- **浏览器**：本机已安装 Google Chrome（macOS 默认路径 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`），或安装 `patchright` Chromium 驱动

### 从零安装步骤

```bash
# 1. 进入工作台目录
cd workbench

# 2. 如尚未克隆发布引擎，克隆到 vendor/social-auto-upload
mkdir -p vendor
git clone --depth 1 https://github.com/dreammis/social-auto-upload.git vendor/social-auto-upload

# 3. 复制发布引擎配置文件（可在 conf.py 中指定 LOCAL_CHROME_PATH 复用本机 Chrome）
cp vendor/social-auto-upload/conf.example.py vendor/social-auto-upload/conf.py

# 4. 使用 uv 创建 Python 3.11 隔离环境并安装依赖与 Web 组件
uv venv --python 3.11 .venv
uv pip install --python .venv/bin/python -e "./vendor/social-auto-upload[web]"

# 5. 如需独立下载浏览器驱动（可选；若 conf.py 已配本机 Chrome 可跳过）
PLAYWRIGHT_DOWNLOAD_HOST="https://npmmirror.com/mirrors/playwright" .venv/bin/patchright install chromium
```

## 一条命令启动

```bash
./start.sh
```

启动后在浏览器访问：`http://127.0.0.1:8765`。
如需更换端口，可运行：

```bash
WORKBENCH_PORT=8899 ./start.sh
```

## 切换为自己账号的真实数据

数据读取已抽离为独立模块 `services/works_provider.py`：
1. 将采集到的最近 10 条自己账号作品数据保存为 `data/works_real.json`（字段格式与 `data/works_sample.json` 一致）。
2. 重启或刷新页面，工作台会自动优先加载 `data/works_real.json`，无需修改任何计算与界面代码。

## 常见问题

1. **执行 `uv pip install` 提示系统 Python 版本过低（如 macOS 默认 3.9.6）**
   - 原因：`social-auto-upload` 要求 `Python >=3.10,<3.13`。
   - 解决：使用 `uv venv --python 3.11 .venv` 由 `uv` 自动获取独立的 Python 3.11 环境即可。
2. **运行 `sau` 报错 `ModuleNotFoundError: No module named 'conf'`**
   - 原因：未从模板复制 `conf.py`。
   - 解决：在 `vendor/social-auto-upload` 目录执行 `cp conf.example.py conf.py`。
3. **`patchright install chromium` 提示找不到可执行文件或下载缓慢**
   - 解决：直接编辑 `vendor/social-auto-upload/conf.py`，把 `LOCAL_CHROME_PATH` 指向本机已安装的 Google Chrome 可执行文件即可秒开；或加上镜像环境变量 `PLAYWRIGHT_DOWNLOAD_HOST="https://npmmirror.com/mirrors/playwright"` 下载独立驱动。
4. **重启工作台后，之前保存的发布计划还在吗？**
   - 在的。所有计划与预演记录均持久化保存在 `data/publish_plans.json` 中，关闭服务后重新执行 `./start.sh` 即可恢复原状。
