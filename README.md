# 自媒体工作台 · 抖音 CLI 平替资料包

把最近 10 条作品放到同一个本地看板里，检查跳出、完播、千播互动和涨粉，再整理下一条视频的发布计划。

包含工作台源码、示例数据、可交给 AI 使用的 Prompt / Skill，以及抖音 CLI 版本对照资料。

## 直接运行

需要 Python 3.11 或更高版本。在仓库根目录运行：

```sh
cd "5_工作台与skill/workbench"
python -m venv .venv
```

Windows PowerShell：

```powershell
.venv/Scripts/python.exe -m pip install -r requirements.txt
.venv/Scripts/python.exe app.py
```

macOS / Linux：

```sh
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

打开本机地址 `http://127.0.0.1:8765`。默认展示示例数据，无需登录平台或安装发布引擎。也可双击工作台的 `index.html` 查看静态演示。

## 当前能做什么

- 分析本地作品 JSON：千播赞、藏、评、涨粉，跳出 Top 3，以及开头改写模板。
- 保存和删除本地发布计划，重启后保留。
- 执行 Dry-Run：检查文件、排期、引擎状态，并展示命令预览。

**工作台当前不执行真实投稿，也没有后台定时发布任务。** 平台 2 / 3 / 4 是占位项。可选的 social-auto-upload 需另行安装；缺少它时，作品体检可用，发布预检会提示引擎未就绪。

## 文件导航

- `1_抖音CLI全景包.md`：CLI 命令与替代方案。
- `2_作品体检Prompt.md`：作品复盘提示词。
- `3_每日盯同行热点Prompt.md`：自动任务提示词。
- `4_抖音CLI_49到9.html`：版本对照展示页。
- `5_工作台与skill/workbench/`：网页和 Python 服务。
- `5_工作台与skill/skill/SKILL.md`、总 prompt、分步 prompt：搭建参考。
- `证据/`：原作者整理的版本研究记录。

## 数据与来源

真实作品数据放在工作台 `data/works_real.json`，格式参考 `works_sample.json`。真实数据、Cookie、视频、发布计划和本地环境均已加入 `.gitignore`；不要强制加入提交。服务默认仅监听本机。

分析阈值是这份工作流的参考规则，可在 `services/analyzer.py` 修改；示例数据不代表账号实际成绩。历史版本、产品价格和回归时间推测保留在原始资料中，外部来源未在此次代码发布中逐条复核。

## 许可

自有代码与文档采用 MIT，见 `LICENSE`。第三方命令摘录、引用资料和外部项目仍归原作者，其许可不因本仓库而改变；本仓库没有打包 social-auto-upload 源码或账号凭证。
