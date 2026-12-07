"""独立作品数据读取模块。

负责从本地数据源加载最近 10 条账号作品数据。
默认优先读取真实账号数据文件（data/works_real.json），若不存在或未采集则回退至示例数据（data/works_sample.json）。
后续切换真实账号数据时，只需更新数据文件或修改此模块的加载来源即可，无需改动上层分析与界面代码。
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
REAL_WORKS_FILE = DATA_DIR / "works_real.json"
SAMPLE_WORKS_FILE = DATA_DIR / "works_sample.json"


def _normalize_work_item(item: dict[str, Any], index: int) -> dict[str, Any]:
    """标准化单条作品字段并确保数值类型合法。"""
    raw_dur = item.get("duration_sec")
    if raw_dur is None or raw_dur == "":
        duration_sec = None
        duration_text = str(item.get("duration_text") or "未取到")
    else:
        duration_sec = int(raw_dur)
        minutes, seconds = divmod(max(duration_sec, 0), 60)
        duration_text = str(item.get("duration_text") or f"{minutes:02d}:{seconds:02d}")

    return {
        "id": str(item.get("id") or f"work-{index + 1:02d}"),
        "title": str(item.get("title") or f"未命名作品 {index + 1}"),
        "duration_sec": duration_sec,
        "duration_text": duration_text,
        "plays": int(item.get("plays", 0)),
        "bounce_2s_rate": float(item.get("bounce_2s_rate", 0.0)),
        "completion_rate": float(item.get("completion_rate", 0.0)),
        "likes": int(item.get("likes", 0)),
        "favorites": int(item.get("favorites", 0)),
        "comments": int(item.get("comments", 0)),
        "followers_gained": int(item.get("followers_gained", 0)),
        "opening_line": str(item.get("opening_line") or "未取到").strip(),
        "published_at": str(item.get("published_at") or ""),
        "has_takeaway_benefit": bool(item.get("has_takeaway_benefit", False)),
        "suggested_openings": list(item.get("suggested_openings") or []),
    }


def load_works_dataset(force_mode: str | None = None) -> dict[str, Any]:
    """加载最近 10 条作品数据。

    Args:
        force_mode: 可选 'real' 或 'sample'，默认从环境变量 WORKBENCH_DATA_MODE 或自动探测读取。
    """
    mode = (force_mode or os.environ.get("WORKBENCH_DATA_MODE", "auto")).strip().lower()

    target_file = SAMPLE_WORKS_FILE
    if mode == "real" and REAL_WORKS_FILE.exists():
        target_file = REAL_WORKS_FILE
    elif mode == "auto" and REAL_WORKS_FILE.exists():
        try:
            probe = json.loads(REAL_WORKS_FILE.read_text(encoding="utf-8"))
            if isinstance(probe.get("works"), list) and len(probe["works"]) > 0:
                target_file = REAL_WORKS_FILE
        except Exception:
            target_file = SAMPLE_WORKS_FILE

    raw = json.loads(target_file.read_text(encoding="utf-8"))
    works = [_normalize_work_item(item, idx) for idx, item in enumerate(raw.get("works", [])[:10])]

    return {
        "account_label": str(raw.get("account_label") or "创作者账号"),
        "source_type": str(raw.get("source_type") or ("real" if target_file == REAL_WORKS_FILE else "sample")),
        "source_file": target_file.name,
        "updated_at": str(raw.get("updated_at") or ""),
        "works": works,
    }


def save_real_works_dataset(payload: dict[str, Any]) -> Path:
    """持久化真实账号采集后的作品数据，便于重启后保留。"""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp_file = REAL_WORKS_FILE.with_suffix(".tmp")
    tmp_file.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp_file.replace(REAL_WORKS_FILE)
    return REAL_WORKS_FILE
