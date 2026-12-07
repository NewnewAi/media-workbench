---
name: media-workbench-setup
description: 从零在本地搭建深色大字版「自媒体工作台」网页应用（上半区作品体检诊断 + 下半区基于 dreammis/social-auto-upload 的发布计划与 Dry-Run 安全预演）。当用户要求“搭自媒体工作台”、“平替抖音 CLI 体检与发布”、“用 social-auto-upload 搭发布台”、“复刻作品体检看板”或提供本地账号创作数据分析需求时触发。
---

# 自媒体工作台搭建 Skill

本 Skill 指导 AI Agent 从零在用户本地环境搭建一套可一条命令启动、自带持久化存储与安全预演护栏的「自媒体创作工作台」。

## 触发词参考
- `搭自媒体工作台` / `自媒体本地工作台`
- `平替作品体检和自动发布`
- `用 social-auto-upload 搭发布面板`
- `复刻作品体检看板`

## 安全与合规红线（必须严格遵守）
1. **账号边界**：仅在用户确认的已登录创作者中心中只读查看用户**自己账号**的作品数据，**严禁采集他人账号数据**。
2. **绝不真实发布**：点击「一键发布」仅执行本地参数校验、文件检验与命令预览，最终落入「已排队 · 待确认（Dry-Run）」状态，严禁在后台调用真实投稿或点击发表按钮。
3. **禁止绕过校验**：遇到扫码登录、短信二次验证或安全验证码时，立即暂停并写入 `进度.md` 通知用户人工处理。
4. **平台命名隔离**：工作台 UI 界面、源码和截图中除「抖音」外，不出现任何其他平台名称；多平台复选框统一展示为「抖音」「平台 2」「平台 3」「平台 4」。
5. **增量落盘**：每完成一个阶段立刻更新 `进度.md`，中断后从断点继续，不推倒重来。

## 执行步骤

### 步骤 1：核对环境与创作者中心账号
1. 检查本地基础设施：`git`、`uv`、`python3`、Google Chrome 路径及空闲端口（默认 `8765`）。
2. 在内置浏览器打开 `https://creator.douyin.com/`：
   - 若用户指定了预期昵称或账号 ID，先核对是否匹配；
   - 若未登录、出现二维码/验证码或账号不一致，暂停并在 `进度.md` 登记等待人工切换；可以先搭建不依赖真实数据的模块与示例数据框架。

### 步骤 2：安装配置 `dreammis/social-auto-upload`
1. 克隆开源仓库到 `workbench/vendor/social-auto-upload`，记录当前版本号与 Git commit。
2. **使用 `uv` 创建 Python 3.11 隔离环境**（不要直接用 macOS 默认 3.9，否则不满足 `>=3.10,<3.13`）：
   ```bash
   uv venv --python 3.11 workbench/.venv
   uv pip install --python workbench/.venv/bin/python -e "./workbench/vendor/social-auto-upload[web]"
   ```
3. 复制 `conf.example.py` 为 `conf.py`，配置 `LOCAL_CHROME_PATH` 指向本机已安装的 Google Chrome（如 macOS `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`），并验证 `sau douyin --help` 和 `patchright` 无头启动通过。
4. 实测遇到的任何报错原文及解法立即记入 `踩坑.md`。

### 步骤 3：开发「作品体检」独立数据模块与分析引擎
1. 在 `services/works_provider.py` 实现独立数据源加载：优先读 `data/works_real.json`，不存在时回退至 `data/works_sample.json`（含 10 条字段齐全的示例作品），保证切换真实账号数据时只改一处。
2. 若已完成目标账号核对，只读提取自己最近 10 条作品的：标题、时长、播放量、2 秒跳出率、完播率、点赞、收藏、评论、涨粉、开头第一句。
3. 在 `services/analyzer.py` 实现固定规则打标：
   - 计算千播赞、千播藏、千播评、千播涨粉（`指标 ÷ 播放 × 1000`）。
   - 对照阈值逐项打 `✅` / `❌`：`2秒跳出 < 42%`、`完播 > 10%`（仅考核 ≤20 秒视频，>20 秒标为不计）、`千播赞 > 30`、`千播藏 > 15`、`千播评 > 5`、`千播涨粉 > 3`。
   - 样本 ≥ 8 条时，补充计算本号前 25% 水平参考。
   - 提取 2 秒跳出最高的 3 条进行开头诊断，并生成 **3 个不超过 15 字且带具体数字或结果的新开头**（各条之间去重）。

### 步骤 4：开发「发布计划」持久化与深色大字 UI
1. 在 `services/publisher.py` 实现发布计划的本地 JSON 持久化（`data/publish_plans.json`），平台列表严格锁定为 `抖音`、`平台 2`、`平台 3`、`平台 4`。
2. 提供 `POST /api/plans/<id>/dry-run`：仅核验 `social-auto-upload` 安装、视频存在且非空、标题与排期格式、本地凭证状态，并生成 `sau douyin upload-video ...` 预览命令，置为「已排队 · 待确认」。
3. 前端采用深色高对比主题（深蓝灰背景 + 大字号 + 等宽数字），提供 `./start.sh` 一条命令启动。

### 步骤 5：8 项验收与 1920×1080 截图归档
按以下 8 项逐一自测，将过程、截图文件名与结果写入 `验收报告.md`：
1. `./start.sh` 一条命令启动，浏览器打开即见上下两区。
2. 体检区 10 条数据抽样 3 条与原后台数字一致。
3. 逐条手算千播指标与 `✅`/`❌` 判定，100% 吻合阈值规则。
4. 2 秒劝退 Top 3 确为跳出率最高前 3 名，改写开头符合长度和数字/结果约束。
5. `social-auto-upload` 安装成功（写出 version 与 commit），计划可保存与列出。
6. 点击「一键发布」止步于 Dry-Run 待确认，去创作者中心确认无任何新作品发出。
7. 全局搜索界面渲染文本与工作台源码，确认无除「抖音」外的其他平台名称。
8. 关闭服务后用 `./start.sh` 重启，原有数据、计划和 Dry-Run 状态依然存在。

## 常见踩坑速查
- **系统 Python 3.9 报错**：macOS 自带 Python 3.9 不满足 `>=3.10,<3.13`，务必通过 `uv venv --python 3.11` 隔离安装。
- **缺 `conf.py` 报错**：克隆后必须执行 `cp conf.example.py conf.py`，否则 `sau` 启动会报 `ModuleNotFoundError: No module named 'conf'`。
- **浏览器驱动下载慢或缺失**：若未装独立 `ms-playwright` 缓存，建议直接在 `conf.py` 设置 `LOCAL_CHROME_PATH` 复用本机 Chrome，避免漫长下载。
