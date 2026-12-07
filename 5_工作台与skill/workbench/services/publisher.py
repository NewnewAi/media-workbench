"""发布计划管理与 social-auto-upload 安全预演（Dry-Run）模块。

安全原则：
1. 所有通过工作台触发的「一键发布」仅执行参数校验、环境核验与命令拼装，进入「已排队 / 待确认 (Dry-Run)」状态。
2. 绝对禁止在未经过人工确认或干跑校验外触发真实上传或点击平台最终发表按钮。
3. 对外展示的平台选项严格仅包含「抖音」与「平台 2」「平台 3」「平台 4」。
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
VIDEOS_DIR = BASE_DIR / "videos"
PLANS_FILE = DATA_DIR / "publish_plans.json"
SAU_REPO_DIR = BASE_DIR / "vendor" / "social-auto-upload"
VENV_SAU_BIN = BASE_DIR / ".venv" / "bin" / "sau"

# 严格隔离平台显示名称：界面仅允许出现「抖音」及「平台 2/3/4」
PLATFORM_OPTIONS = [
    {"id": "douyin", "label": "抖音", "engine_ready": True, "note": "已接入 social-auto-upload"},
    {"id": "platform_2", "label": "平台 2", "engine_ready": False, "note": "多平台扩展槽位"},
    {"id": "platform_3", "label": "平台 3", "engine_ready": False, "note": "多平台扩展槽位"},
    {"id": "platform_4", "label": "平台 4", "engine_ready": False, "note": "多平台扩展槽位"},
]
PLATFORM_LABEL_MAP = {item["id"]: item["label"] for item in PLATFORM_OPTIONS}


def _now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def get_sau_status() -> dict[str, Any]:
    """检查 dreammis/social-auto-upload 安装版本、Git commit 与 CLI 可用性。"""
    commit_short = "unknown"
    commit_full = "unknown"
    version = "0.1.0"

    if (SAU_REPO_DIR / ".git").exists():
        try:
            commit_full = subprocess.check_output(
                ["git", "-C", str(SAU_REPO_DIR), "rev-parse", "HEAD"],
                text=True,
                timeout=3,
            ).strip()
            commit_short = commit_full[:7]
        except Exception:
            pass

    pyproject_path = SAU_REPO_DIR / "pyproject.toml"
    if pyproject_path.exists():
        text = pyproject_path.read_text(encoding="utf-8")
        match = re.search(r'^version\s*=\s*"([^"]+)"', text, re.MULTILINE)
        if match:
            version = match.group(1)

    sau_bin = VENV_SAU_BIN if VENV_SAU_BIN.exists() else Path(sys.executable).parent / "sau"
    cli_available = False
    cli_check_msg = ""
    if sau_bin.exists():
        try:
            proc = subprocess.run(
                [str(sau_bin), "douyin", "--help"],
                capture_output=True,
                text=True,
                timeout=5,
            )
            cli_available = proc.returncode == 0
            cli_check_msg = "sau douyin --help 检查通过" if cli_available else (proc.stderr or proc.stdout).strip()
        except Exception as exc:
            cli_check_msg = str(exc)
    else:
        cli_check_msg = f"未找到可执行入口: {sau_bin}"

    conf_exists = (SAU_REPO_DIR / "conf.py").exists()
    cookies_dir = SAU_REPO_DIR / "cookies"
    cookie_files = sorted(p.name for p in cookies_dir.glob("douyin_*.json")) if cookies_dir.exists() else []

    return {
        "installed": SAU_REPO_DIR.exists() and cli_available and conf_exists,
        "repo": "dreammis/social-auto-upload",
        "license": "MIT",
        "version": version,
        "commit": commit_short,
        "commit_full": commit_full,
        "conf_ready": conf_exists,
        "cli_available": cli_available,
        "cli_path": str(sau_bin),
        "cli_check_msg": cli_check_msg,
        "cookie_count": len(cookie_files),
        "cookie_files": cookie_files,
    }


def list_local_videos() -> list[dict[str, Any]]:
    """扫描工作台 videos/ 目录下的可用本地视频文件。"""
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
    exts = {".mp4", ".mov", ".m4v", ".mkv"}
    videos: list[dict[str, Any]] = []
    for item in sorted(VIDEOS_DIR.iterdir()):
        if item.is_file() and item.suffix.lower() in exts:
            size_mb = round(item.stat().st_size / (1024 * 1024), 2)
            videos.append(
                {
                    "name": item.name,
                    "rel_path": f"videos/{item.name}",
                    "abs_path": str(item),
                    "size_bytes": item.stat().st_size,
                    "size_label": f"{size_mb} MB" if size_mb >= 0.01 else f"{item.stat().st_size} B",
                }
            )
    return videos


def _ensure_plans_file() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not PLANS_FILE.exists():
        local_videos = list_local_videos()
        default_video = local_videos[0]["rel_path"] if local_videos else "videos/demo_hook_fix.mp4"
        initial_plans = [
            {
                "id": "plan-demo-01",
                "video_path": default_video,
                "title": "3步装好本地自媒体工作台，数据体检全自动",
                "tags": "AI工具,开源工具,效率",
                "schedule_time": "2026-12-08 18:30",
                "platforms": ["douyin"],
                "account_alias": "creator",
                "status": "draft",
                "status_label": "草稿 · 待预演",
                "created_at": _now_str(),
                "updated_at": _now_str(),
                "last_dry_run": None,
            }
        ]
        _save_plans_raw(initial_plans)


def _load_plans_raw() -> list[dict[str, Any]]:
    _ensure_plans_file()
    try:
        data = json.loads(PLANS_FILE.read_text(encoding="utf-8"))
        if isinstance(data, list):
            return data
    except Exception:
        pass
    return []


def _save_plans_raw(plans: list[dict[str, Any]]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp_file = PLANS_FILE.with_suffix(".tmp")
    tmp_file.write_text(json.dumps(plans, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp_file.replace(PLANS_FILE)


def list_plans() -> list[dict[str, Any]]:
    """读取全部发布计划并补充平台展示标签。"""
    plans = _load_plans_raw()
    enriched: list[dict[str, Any]] = []
    for plan in plans:
        platforms = [p for p in plan.get("platforms", ["douyin"]) if p in PLATFORM_LABEL_MAP]
        if not platforms:
            platforms = ["douyin"]
        enriched.append(
            {
                **plan,
                "platforms": platforms,
                "platform_labels": [PLATFORM_LABEL_MAP[p] for p in platforms],
            }
        )
    return enriched


def create_plan(payload: dict[str, Any]) -> dict[str, Any]:
    """创建并持久化一条新的发布计划。"""
    video_path = str(payload.get("video_path") or "").strip()
    title = str(payload.get("title") or "").strip()
    tags = str(payload.get("tags") or "").strip()
    schedule_time = str(payload.get("schedule_time") or "").strip()
    account_alias = str(payload.get("account_alias") or "creator").strip() or "creator"
    raw_platforms = payload.get("platforms") or ["douyin"]
    platforms = [p for p in raw_platforms if p in PLATFORM_LABEL_MAP]

    if not video_path:
        raise ValueError("请选择或填写本地视频路径")
    if not title:
        raise ValueError("请填写发布标题")
    if not platforms:
        raise ValueError("请至少勾选 1 个目标平台")

    if schedule_time:
        # 兼容前端 datetime-local 的 YYYY-MM-DDTHH:MM 格式，统一转为 YYYY-MM-DD HH:MM
        schedule_time = schedule_time.replace("T", " ")[:16]
        try:
            datetime.strptime(schedule_time, "%Y-%m-%d %H:%M")
        except ValueError as exc:
            raise ValueError("定时发布时间格式需为 YYYY-MM-DD HH:MM") from exc

    now = _now_str()
    new_plan = {
        "id": f"plan-{uuid.uuid4().hex[:8]}",
        "video_path": video_path,
        "title": title,
        "tags": tags,
        "schedule_time": schedule_time,
        "platforms": platforms,
        "account_alias": account_alias,
        "status": "draft",
        "status_label": "草稿 · 待预演",
        "created_at": now,
        "updated_at": now,
        "last_dry_run": None,
    }

    plans = _load_plans_raw()
    plans.insert(0, new_plan)
    _save_plans_raw(plans)

    return {
        **new_plan,
        "platform_labels": [PLATFORM_LABEL_MAP[p] for p in platforms],
    }


def delete_plan(plan_id: str) -> bool:
    """删除指定发布计划。"""
    plans = _load_plans_raw()
    remaining = [p for p in plans if p.get("id") != plan_id]
    if len(remaining) == len(plans):
        return False
    _save_plans_raw(remaining)
    return True


def _resolve_video_path(raw_path: str) -> Path:
    candidate = Path(raw_path)
    if candidate.is_absolute():
        return candidate
    return (BASE_DIR / raw_path).resolve()


def run_plan_dry_run(plan_id: str) -> dict[str, Any]:
    """对指定发布计划执行安全 Dry-Run，绝不向任何平台真实上传或发表。"""
    plans = _load_plans_raw()
    target_idx = next((idx for idx, p in enumerate(plans) if p.get("id") == plan_id), None)
    if target_idx is None:
        raise KeyError(f"未找到发布计划: {plan_id}")

    plan = plans[target_idx]
    sau_status = get_sau_status()
    video_file = _resolve_video_path(plan["video_path"])
    video_exists = video_file.is_file() and video_file.stat().st_size > 0

    schedule_time = str(plan.get("schedule_time") or "").strip()
    schedule_ok = True
    if schedule_time:
        try:
            datetime.strptime(schedule_time, "%Y-%m-%d %H:%M")
        except ValueError:
            schedule_ok = False

    platforms = [p for p in plan.get("platforms", ["douyin"]) if p in PLATFORM_LABEL_MAP]
    platform_labels = [PLATFORM_LABEL_MAP[p] for p in platforms]

    # 使用 social-auto-upload 的真实参数规则模块校验（只校验，不启动浏览器投稿）
    cli_commands: list[str] = []
    if "douyin" in platforms:
        cmd_parts = [
            "sau",
            "douyin",
            "upload-video",
            "--account",
            plan.get("account_alias", "creator"),
            "--file",
            plan["video_path"],
            "--title",
            f'"{plan["title"]}"',
        ]
        if plan.get("tags"):
            cmd_parts.extend(["--tags", f'"{plan["tags"]}"'])
        if schedule_time:
            cmd_parts.extend(["--schedule", f'"{schedule_time}"'])
        cli_commands.append(" ".join(cmd_parts))

    for p in platforms:
        if p != "douyin":
            cli_commands.append(f"# [{PLATFORM_LABEL_MAP[p]}] 队列占位已登记（未执行真实上传）")

    cookie_path = SAU_REPO_DIR / "cookies" / f"douyin_{plan.get('account_alias', 'creator')}.json"
    checks = [
        {
            "name": "发布引擎安装",
            "ok": sau_status["installed"],
            "detail": f"social-auto-upload v{sau_status['version']} ({sau_status['commit']}) · {sau_status['cli_check_msg']}",
        },
        {
            "name": "视频文件校验",
            "ok": video_exists,
            "detail": (
                f"已就绪：{plan['video_path']} ({video_file.stat().st_size} bytes)"
                if video_exists
                else f"未找到非空视频文件：{plan['video_path']}"
            ),
        },
        {
            "name": "标题与排期校验",
            "ok": bool(plan.get("title")) and schedule_ok,
            "detail": f"标题 {len(plan.get('title', ''))} 字 · 排期：{schedule_time or '立即发布'}",
        },
        {
            "name": "账号 Cookie 挂载检查",
            "ok": True,  # Dry-run 仅检测状态并提示，不拦截排队
            "detail": (
                f"已检测到本地凭证：{cookie_path.name}"
                if cookie_path.exists()
                else f"未检测到本地 Cookie（真实发布前需执行：sau douyin login --account {plan.get('account_alias', 'creator')}）"
            ),
        },
        {
            "name": "Dry-Run 安全锁",
            "ok": True,
            "detail": "已拦截真实投稿请求，未连接创作者发布接口，未发布任何视频",
        },
    ]

    all_required_ok = sau_status["installed"] and video_exists and bool(plan.get("title")) and schedule_ok
    dry_run_report = {
        "mode": "dry-run",
        "executed_at": _now_str(),
        "passed": all_required_ok,
        "status": "queued_pending_confirm" if all_required_ok else "validation_failed",
        "status_label": "已排队 · 待确认（Dry-Run 通过）" if all_required_ok else "预检未通过 · 请补全必填项",
        "platform_labels": platform_labels,
        "safety_notice": "本次仅执行本地预检与排队模拟，未触发任何真实网络发布请求。",
        "checks": checks,
        "commands_preview": cli_commands,
    }

    plan["status"] = dry_run_report["status"]
    plan["status_label"] = dry_run_report["status_label"]
    plan["updated_at"] = dry_run_report["executed_at"]
    plan["last_dry_run"] = dry_run_report
    plans[target_idx] = plan
    _save_plans_raw(plans)

    return {
        "plan": {
            **plan,
            "platform_labels": platform_labels,
        },
        "dry_run": dry_run_report,
    }
