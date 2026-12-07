"""自媒体创作工作台 Flask 主入口。"""

from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from services.analyzer import analyze_works
from services.publisher import (
    PLATFORM_OPTIONS,
    create_plan,
    delete_plan,
    get_sau_status,
    list_local_videos,
    list_plans,
    run_plan_dry_run,
)
from services.works_provider import load_works_dataset

BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static"),
)
CORS(app)


@app.get("/")
def index():
    return send_from_directory(str(BASE_DIR), "index.html")


@app.get("/api/health")
def api_health():
    return jsonify({"ok": True, "sau": get_sau_status()})


@app.get("/api/checkup")
def api_checkup():
    mode = request.args.get("mode")
    dataset = load_works_dataset(force_mode=mode)
    result = analyze_works(dataset)
    return jsonify(result)


@app.get("/api/publish/meta")
def api_publish_meta():
    return jsonify(
        {
            "sau": get_sau_status(),
            "platforms": PLATFORM_OPTIONS,
            "videos": list_local_videos(),
            "plans": list_plans(),
        }
    )


@app.get("/api/plans")
def api_list_plans():
    return jsonify({"plans": list_plans()})


@app.post("/api/plans")
def api_create_plan():
    payload = request.get_json(silent=True) or {}
    try:
        created = create_plan(payload)
        return jsonify({"ok": True, "plan": created}), 201
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400


@app.delete("/api/plans/<plan_id>")
def api_delete_plan(plan_id: str):
    removed = delete_plan(plan_id)
    if not removed:
        return jsonify({"ok": False, "error": "计划不存在"}), 404
    return jsonify({"ok": True})


@app.post("/api/plans/<plan_id>/dry-run")
def api_dry_run_plan(plan_id: str):
    try:
        result = run_plan_dry_run(plan_id)
        return jsonify({"ok": True, **result})
    except KeyError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 404
    except Exception as exc:
        return jsonify({"ok": False, "error": str(exc)}), 500


if __name__ == "__main__":
    host = os.environ.get("WORKBENCH_HOST", "127.0.0.1")
    port = int(os.environ.get("WORKBENCH_PORT", "8765"))
    print(f"自媒体工作台已启动: http://{host}:{port}")
    app.run(host=host, port=port, debug=False)
