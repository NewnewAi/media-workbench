"""作品体检分析引擎。

严格遵循 体检prompt.md 中的阈值规则与诊断逻辑：
1. 计算千播赞、千播藏、千播评、千播涨粉；
2. 对照过线参考逐项打 ✅ / ❌：
   - 2秒跳出 < 42%
   - 完播 > 10%（只看 20 秒以内的视频）
   - 千播赞 > 30
   - 千播藏 > 15
   - 千播评 > 5
   - 每千播涨粉 > 3
3. 若作品 >= 8 条，额外计算本号数据的前 25% 水平参考；
4. 找出 2 秒跳出最高的 3 条进行开头第一句诊断，并给出 ≤15 字带具体数字或结果的新开头。
"""

from __future__ import annotations

import math
import re
from typing import Any

BASELINE_THRESHOLDS = {
    "bounce_2s_max": 42.0,       # 2秒跳出 < 42%
    "completion_min": 10.0,     # 完播 > 10% (<=20s)
    "completion_max_sec": 20,   # 仅考核 20 秒以内
    "likes_per_1k_min": 30.0,   # 千播赞 > 30
    "favs_per_1k_min": 15.0,    # 千播藏 > 15
    "comments_per_1k_min": 5.0, # 千播评 > 5
    "fans_per_1k_min": 3.0,     # 千播涨粉 > 3
}

FLUFF_PATTERNS = [
    r"^今天给大家",
    r"^大家好",
    r"^哈喽",
    r"^hello",
    r"^hi\b",
    r"^欢迎来到",
    r"^这期视频",
    r"^本期视频",
    r"^我们来聊聊",
    r"^我们来看看",
]


def _safe_per_1k(numerator: int, plays: int) -> float:
    if plays <= 0:
        return 0.0
    return (numerator / plays) * 1000.0


def _percentile(values: list[float], pct: float) -> float:
    """线性插值计算百分位，用于计算至少 8 条时的前 25% 水平参考。"""
    if not values:
        return 0.0
    ordered = sorted(values)
    if len(ordered) == 1:
        return ordered[0]
    k = (len(ordered) - 1) * pct
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return ordered[int(k)]
    return ordered[f] * (c - k) + ordered[c] * (k - f)


def _diagnose_opening(opening_line: str, bounce_rate: float) -> dict[str, Any]:
    text = opening_line.strip()
    if not text or text == "未取到" or text.startswith("未取到"):
        return {
            "opening_missing": True,
            "has_number_or_result": False,
            "is_fluff_opening": False,
            "fluff_hit": None,
            "char_count": 0,
            "est_first_3s_chars": None,
            "issues": [
                "没有取到口播第一句（图文或无字幕），当前记为「未取到」",
                f"当前 2 秒跳出率达 {bounce_rate:.2f}%，前 2 秒流失显著高于 42% 过线标准",
                "建议补充口播第一句并按下方 ≤15 字数字/结果公式直接替换开头",
            ],
        }

    has_digit_or_result = bool(
        re.search(r"\d+", text)
        or any(kw in text for kw in ("省掉", "翻倍", "平替", "开源", "报错", "全废", "白干", "解决", "搞定", "下降", "提升"))
    )
    matched_fluff = [pat.lstrip("^") for pat in FLUFF_PATTERNS if re.search(pat, text, re.IGNORECASE)]
    is_fluff_opening = len(matched_fluff) > 0

    # 估算前 3 秒语速（中文普通口播约 4.5 字/秒，3 秒约前 13-14 字）
    clean_chars = re.sub(r"\s+", "", text)
    char_count = len(clean_chars)
    first_3s_words = min(char_count, 14)

    issues: list[str] = []
    if is_fluff_opening:
        issues.append(f"命中慢热寒暄句式（「{matched_fluff[0]}」开头），前 2 秒没有信息增量")
    if not has_digit_or_result:
        issues.append("缺少具体数字、可量化结果或明确冲突点")
    if char_count > 18:
        issues.append(f"首句共 {char_count} 字过长，前 3 秒约说完 {first_3s_words} 字，重点尚未抛完")
    if not issues:
        issues.append("2 秒跳出偏高，建议把最终结果与受众痛点前置到前 10 个字")

    return {
        "opening_missing": False,
        "has_number_or_result": has_digit_or_result,
        "is_fluff_opening": is_fluff_opening,
        "fluff_hit": matched_fluff[0] if matched_fluff else None,
        "char_count": char_count,
        "est_first_3s_chars": first_3s_words,
        "issues": issues,
    }


def _rewrite_three_openings(work: dict[str, Any], rank: int) -> list[str]:
    """为高跳出作品生成 3 个 ≤15 字且带具体数字或具体结果的新开头。"""
    custom = [s.strip() for s in work.get("suggested_openings", []) if s.strip()]
    valid_custom = [s for s in custom if len(s) <= 15]
    if len(valid_custom) >= 3:
        return valid_custom[:3]

    # 没有人工/agent 给出的改写时，只给带【】占位的句式，不编造任何数字
    candidates = [
        "【结果数字】，只用了【时间】",
        "同样做【主题】，差了【倍数】倍",
        "先看结果：【最终效果】",
    ]

    # 若预设不足 3 条则与自动候选合并并确保严格 <= 15 字
    merged = valid_custom + [c for c in candidates if c not in valid_custom]
    result = []
    for item in merged:
        trimmed = item.strip()[:15]
        if trimmed:
            result.append(trimmed)
        if len(result) == 3:
            break
    return result


def analyze_works(dataset: dict[str, Any]) -> dict[str, Any]:
    """对作品列表执行完整体检计算与诊断。"""
    raw_works = dataset.get("works", [])
    analyzed_rows: list[dict[str, Any]] = []

    for work in raw_works:
        plays = max(int(work["plays"]), 0)
        likes_1k = _safe_per_1k(work["likes"], plays)
        favs_1k = _safe_per_1k(work["favorites"], plays)
        comments_1k = _safe_per_1k(work["comments"], plays)
        fans_1k = _safe_per_1k(work["followers_gained"], plays)

        bounce = float(work["bounce_2s_rate"])
        completion = float(work["completion_rate"])
        dur = work["duration_sec"]

        bounce_pass = bounce < BASELINE_THRESHOLDS["bounce_2s_max"]
        completion_eligible = dur is not None and int(dur) <= BASELINE_THRESHOLDS["completion_max_sec"]
        completion_pass = (completion > BASELINE_THRESHOLDS["completion_min"]) if completion_eligible else None
        likes_pass = likes_1k > BASELINE_THRESHOLDS["likes_per_1k_min"]
        favs_pass = favs_1k > BASELINE_THRESHOLDS["favs_per_1k_min"]
        comments_pass = comments_1k > BASELINE_THRESHOLDS["comments_per_1k_min"]
        fans_pass = fans_1k > BASELINE_THRESHOLDS["fans_per_1k_min"]

        completion_sub = (
            "≤20s 考核"
            if completion_eligible
            else ("时长未取到/不计" if dur is None else ">20s 不计")
        )

        checks = {
            "bounce_2s": {
                "pass": bounce_pass,
                "mark": "✅" if bounce_pass else "❌",
                "rule": "< 42%",
            },
            "completion": {
                "eligible": completion_eligible,
                "pass": completion_pass,
                "mark": ("✅" if completion_pass else "❌") if completion_eligible else "—",
                "rule": "> 10% (≤20s)",
                "note": completion_sub,
            },
            "likes_per_1k": {
                "pass": likes_pass,
                "mark": "✅" if likes_pass else "❌",
                "rule": "> 30",
            },
            "favs_per_1k": {
                "pass": favs_pass,
                "mark": "✅" if favs_pass else "❌",
                "rule": "> 15",
            },
            "comments_per_1k": {
                "pass": comments_pass,
                "mark": "✅" if comments_pass else "❌",
                "rule": "> 5",
            },
            "fans_per_1k": {
                "pass": fans_pass,
                "mark": "✅" if fans_pass else "❌",
                "rule": "> 3",
            },
        }

        applicable_results = [
            bounce_pass,
            *([] if completion_pass is None else [completion_pass]),
            likes_pass,
            favs_pass,
            comments_pass,
            fans_pass,
        ]
        pass_count = sum(1 for v in applicable_results if v)
        total_count = len(applicable_results)

        analyzed_rows.append(
            {
                **work,
                "metrics_per_1k": {
                    "likes": round(likes_1k, 1),
                    "favorites": round(favs_1k, 1),
                    "comments": round(comments_1k, 1),
                    "followers": round(fans_1k, 1),
                },
                "checks": checks,
                "pass_count": pass_count,
                "total_checks": total_count,
            }
        )

    # 2秒跳出率最高 Top 3
    bounce_sorted = sorted(analyzed_rows, key=lambda r: r["bounce_2s_rate"], reverse=True)
    top3_bounce_ids = {r["id"] for r in bounce_sorted[:3]}
    bounce_top3: list[dict[str, Any]] = []
    for idx, item in enumerate(bounce_sorted[:3], start=1):
        diag = _diagnose_opening(item["opening_line"], item["bounce_2s_rate"])
        rewrites = _rewrite_three_openings(item, idx)
        bounce_top3.append(
            {
                "rank": idx,
                "id": item["id"],
                "title": item["title"],
                "duration_text": item["duration_text"],
                "plays": item["plays"],
                "bounce_2s_rate": item["bounce_2s_rate"],
                "opening_line": item["opening_line"],
                "diagnosis": diag,
                "rewritten_openings": rewrites,
            }
        )

    # 标记原始列表中的 Top3 劝退标记
    for row in analyzed_rows:
        row["is_top3_bounce"] = row["id"] in top3_bounce_ids

    # 千播涨粉最高 Top 3
    fans_sorted = sorted(analyzed_rows, key=lambda r: r["metrics_per_1k"]["followers"], reverse=True)
    fans_top3 = [
        {
            "rank": idx,
            "id": item["id"],
            "title": item["title"],
            "duration_sec": item["duration_sec"],
            "duration_text": item["duration_text"],
            "fans_per_1k": item["metrics_per_1k"]["followers"],
            "opening_line": item["opening_line"],
            "has_takeaway_benefit": item["has_takeaway_benefit"],
        }
        for idx, item in enumerate(fans_sorted[:3], start=1)
    ]

    # 如果 >= 8 条，计算本号前 25% 参考水平
    self_top25_ref = None
    if len(analyzed_rows) >= 8:
        short_completions = [
            r["completion_rate"]
            for r in analyzed_rows
            if r["duration_sec"] is not None and r["duration_sec"] <= 20
        ]
        self_top25_ref = {
            "sample_count": len(analyzed_rows),
            "bounce_2s_max": round(_percentile([r["bounce_2s_rate"] for r in analyzed_rows], 0.25), 2),
            "completion_min": round(_percentile(short_completions, 0.75), 2) if short_completions else None,
            "likes_per_1k_min": round(_percentile([r["metrics_per_1k"]["likes"] for r in analyzed_rows], 0.75), 1),
            "favs_per_1k_min": round(_percentile([r["metrics_per_1k"]["favorites"] for r in analyzed_rows], 0.75), 1),
            "comments_per_1k_min": round(_percentile([r["metrics_per_1k"]["comments"] for r in analyzed_rows], 0.75), 1),
            "fans_per_1k_min": round(_percentile([r["metrics_per_1k"]["followers"] for r in analyzed_rows], 0.75), 1),
        }

    # 总结建议
    worst = bounce_top3[0] if bounce_top3 else None
    best_fan = fans_top3[0] if fans_top3 else None
    valid_durs = [x["duration_sec"] for x in fans_top3 if x["duration_sec"] is not None]
    avg_dur = round(sum(valid_durs) / len(valid_durs), 1) if valid_durs else None
    dur_note = f"视频时长集中在 {avg_dur} 秒左右（短平快）" if avg_dur is not None else "短平快结构"
    next_suggestion = (
        f"下一条继续拍「20 秒以内 + 可直接领取资料/Skill」的实操短片，"
        f"开头直接说：「{worst['rewritten_openings'][0]}」"
        if worst and worst["rewritten_openings"]
        else "保持 20 秒内直给结果与具体数字，避免寒暄开场。"
    )

    return {
        "account_label": dataset.get("account_label", ""),
        "source_type": dataset.get("source_type", "sample"),
        "source_file": dataset.get("source_file", ""),
        "updated_at": dataset.get("updated_at", ""),
        "count": len(analyzed_rows),
        "baseline_thresholds": BASELINE_THRESHOLDS,
        "self_top25_thresholds": self_top25_ref,
        "works": analyzed_rows,
        "bounce_top3": bounce_top3,
        "fans_top3": fans_top3,
        "fans_summary": {
            "avg_duration_sec": avg_dur,
            "takeaway_count": sum(1 for x in fans_top3 if x["has_takeaway_benefit"]),
            "pattern_note": (
                f"涨粉前 3 条{dur_note}，标题与内容直给明确福利/对比，"
                f"且 {sum(1 for x in fans_top3 if x['has_takeaway_benefit'])}/{len(fans_top3)} 条明确提供可领取资料或开源 Skill。"
                if fans_top3
                else ""
            ),
            "top_work_title": best_fan["title"] if best_fan else "",
        },
        "next_video_suggestion": next_suggestion,
    }
