/* 示例数据：直接双击 index.html 时用。真实数据请运行 ./start.sh */
window.WB_DEMO = {
 "checkup": {
  "account_label": "示例账号",
  "baseline_thresholds": {
   "bounce_2s_max": 42.0,
   "comments_per_1k_min": 5.0,
   "completion_max_sec": 20,
   "completion_min": 10.0,
   "fans_per_1k_min": 3.0,
   "favs_per_1k_min": 15.0,
   "likes_per_1k_min": 30.0
  },
  "bounce_top3": [
   {
    "bounce_2s_rate": 61.5,
    "diagnosis": {
     "char_count": 32,
     "est_first_3s_chars": 14,
     "fluff_hit": "今天给大家",
     "has_number_or_result": true,
     "is_fluff_opening": true,
     "issues": [
      "命中慢热寒暄句式（「今天给大家」开头），前 2 秒没有信息增量",
      "首句共 32 字过长，前 3 秒约说完 14 字，重点尚未抛完"
     ],
     "opening_missing": false
    },
    "duration_text": "00:48",
    "id": "sample-02",
    "opening_line": "今天给大家分享一个最近挺火的开源自动化工具，我们先来看安装步骤。",
    "plays": 12800,
    "rank": 1,
    "rewritten_openings": [
     "【结果数字】，只用了【时间】",
     "同样做【主题】，差了【倍数】倍",
     "先看结果：【最终效果】"
    ],
    "title": "示例作品 2"
   },
   {
    "bounce_2s_rate": 57.8,
    "diagnosis": {
     "char_count": 29,
     "est_first_3s_chars": 14,
     "fluff_hit": "大家好",
     "has_number_or_result": false,
     "is_fluff_opening": true,
     "issues": [
      "命中慢热寒暄句式（「大家好」开头），前 2 秒没有信息增量",
      "缺少具体数字、可量化结果或明确冲突点",
      "首句共 29 字过长，前 3 秒约说完 14 字，重点尚未抛完"
     ],
     "opening_missing": false
    },
    "duration_text": "00:35",
    "id": "sample-04",
    "opening_line": "大家好，欢迎来到我的频道，这一期我们聊一下自媒体工具搭建。",
    "plays": 9600,
    "rank": 2,
    "rewritten_openings": [
     "【结果数字】，只用了【时间】",
     "同样做【主题】，差了【倍数】倍",
     "先看结果：【最终效果】"
    ],
    "title": "示例作品 4"
   },
   {
    "bounce_2s_rate": 53.4,
    "diagnosis": {
     "char_count": 27,
     "est_first_3s_chars": 14,
     "fluff_hit": "哈喽",
     "has_number_or_result": false,
     "is_fluff_opening": true,
     "issues": [
      "命中慢热寒暄句式（「哈喽」开头），前 2 秒没有信息增量",
      "缺少具体数字、可量化结果或明确冲突点",
      "首句共 27 字过长，前 3 秒约说完 14 字，重点尚未抛完"
     ],
     "opening_missing": false
    },
    "duration_text": "00:20",
    "id": "sample-06",
    "opening_line": "哈喽朋友们，今天来测试一下新的工作流是不是真的好用啊。",
    "plays": 8200,
    "rank": 3,
    "rewritten_openings": [
     "【结果数字】，只用了【时间】",
     "同样做【主题】，差了【倍数】倍",
     "先看结果：【最终效果】"
    ],
    "title": "示例作品 6"
   }
  ],
  "count": 10,
  "fans_summary": {
   "avg_duration_sec": 20.7,
   "pattern_note": "涨粉前 3 条视频时长集中在 20.7 秒左右（短平快），标题与内容直给明确福利/对比，且 3/3 条明确提供可领取资料或开源 Skill。",
   "takeaway_count": 3,
   "top_work_title": "示例作品 1"
  },
  "fans_top3": [
   {
    "duration_sec": 18,
    "duration_text": "00:18",
    "fans_per_1k": 4.3,
    "has_takeaway_benefit": true,
    "id": "sample-01",
    "opening_line": "3 行代码让 AI 自动体检你的抖音数据",
    "rank": 1,
    "title": "示例作品 1"
   },
   {
    "duration_sec": 25,
    "duration_text": "00:25",
    "fans_per_1k": 4.2,
    "has_takeaway_benefit": true,
    "id": "sample-07",
    "opening_line": "这套免费开源工具，直接替你省掉 2 个小时剪辑排版",
    "rank": 2,
    "title": "示例作品 7"
   },
   {
    "duration_sec": 19,
    "duration_text": "00:19",
    "fans_per_1k": 4.1,
    "has_takeaway_benefit": true,
    "id": "sample-03",
    "opening_line": "花了 2 小时把被砍的 AI 体检功能平替回来了",
    "rank": 3,
    "title": "示例作品 3"
   }
  ],
  "next_video_suggestion": "下一条继续拍「20 秒以内 + 可直接领取资料/Skill」的实操短片，开头直接说：「【结果数字】，只用了【时间】」",
  "self_top25_thresholds": {
   "bounce_2s_max": 39.38,
   "comments_per_1k_min": 6.1,
   "completion_min": 14.0,
   "fans_per_1k_min": 3.9,
   "favs_per_1k_min": 17.8,
   "likes_per_1k_min": 33.7,
   "sample_count": 10
  },
  "source_type": "sample",
  "updated_at": "2026-12-07 12:30",
  "works": [
   {
    "bounce_2s_rate": 34.2,
    "checks": {
     "bounce_2s": {
      "mark": "✅",
      "pass": true,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "✅",
      "note": "≤20s 考核",
      "pass": true,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 30"
     }
    },
    "comments": 290,
    "completion_rate": 18.6,
    "duration_sec": 18,
    "duration_text": "00:18",
    "favorites": 820,
    "followers_gained": 195,
    "has_takeaway_benefit": true,
    "id": "sample-01",
    "is_top3_bounce": false,
    "likes": 1680,
    "metrics_per_1k": {
     "comments": 6.4,
     "favorites": 18.1,
     "followers": 4.3,
     "likes": 37.2
    },
    "opening_line": "3 行代码让 AI 自动体检你的抖音数据",
    "pass_count": 6,
    "plays": 45200,
    "published_at": "2026-12-05 18:00",
    "suggested_openings": [],
    "title": "示例作品 1",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 61.5,
    "checks": {
     "bounce_2s": {
      "mark": "❌",
      "pass": false,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 5"
     },
     "completion": {
      "eligible": false,
      "mark": "—",
      "note": ">20s 不计",
      "pass": null,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 30"
     }
    },
    "comments": 28,
    "completion_rate": 6.2,
    "duration_sec": 48,
    "duration_text": "00:48",
    "favorites": 95,
    "followers_gained": 14,
    "has_takeaway_benefit": false,
    "id": "sample-02",
    "is_top3_bounce": true,
    "likes": 210,
    "metrics_per_1k": {
     "comments": 2.2,
     "favorites": 7.4,
     "followers": 1.1,
     "likes": 16.4
    },
    "opening_line": "今天给大家分享一个最近挺火的开源自动化工具，我们先来看安装步骤。",
    "pass_count": 0,
    "plays": 12800,
    "published_at": "2026-12-04 19:30",
    "suggested_openings": [],
    "title": "示例作品 2",
    "total_checks": 5
   },
   {
    "bounce_2s_rate": 38.5,
    "checks": {
     "bounce_2s": {
      "mark": "✅",
      "pass": true,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "✅",
      "note": "≤20s 考核",
      "pass": true,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 30"
     }
    },
    "comments": 175,
    "completion_rate": 14.2,
    "duration_sec": 19,
    "duration_text": "00:19",
    "favorites": 510,
    "followers_gained": 118,
    "has_takeaway_benefit": true,
    "id": "sample-03",
    "is_top3_bounce": false,
    "likes": 1020,
    "metrics_per_1k": {
     "comments": 6.1,
     "favorites": 17.9,
     "followers": 4.1,
     "likes": 35.8
    },
    "opening_line": "花了 2 小时把被砍的 AI 体检功能平替回来了",
    "pass_count": 6,
    "plays": 28500,
    "published_at": "2026-12-03 20:00",
    "suggested_openings": [],
    "title": "示例作品 3",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 57.8,
    "checks": {
     "bounce_2s": {
      "mark": "❌",
      "pass": false,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 5"
     },
     "completion": {
      "eligible": false,
      "mark": "—",
      "note": ">20s 不计",
      "pass": null,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 30"
     }
    },
    "comments": 35,
    "completion_rate": 7.8,
    "duration_sec": 35,
    "duration_text": "00:35",
    "favorites": 110,
    "followers_gained": 18,
    "has_takeaway_benefit": false,
    "id": "sample-04",
    "is_top3_bounce": true,
    "likes": 192,
    "metrics_per_1k": {
     "comments": 3.6,
     "favorites": 11.5,
     "followers": 1.9,
     "likes": 20.0
    },
    "opening_line": "大家好，欢迎来到我的频道，这一期我们聊一下自媒体工具搭建。",
    "pass_count": 0,
    "plays": 9600,
    "published_at": "2026-12-02 18:15",
    "suggested_openings": [],
    "title": "示例作品 4",
    "total_checks": 5
   },
   {
    "bounce_2s_rate": 41.2,
    "checks": {
     "bounce_2s": {
      "mark": "✅",
      "pass": true,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "✅",
      "note": "≤20s 考核",
      "pass": true,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 30"
     }
    },
    "comments": 82,
    "completion_rate": 11.8,
    "duration_sec": 16,
    "duration_text": "00:16",
    "favorites": 310,
    "followers_gained": 62,
    "has_takeaway_benefit": true,
    "id": "sample-05",
    "is_top3_bounce": false,
    "likes": 620,
    "metrics_per_1k": {
     "comments": 4.2,
     "favorites": 16.0,
     "followers": 3.2,
     "likes": 32.0
    },
    "opening_line": "别再用 Excel 手抄数据了，这套看板 5 分钟搭好",
    "pass_count": 5,
    "plays": 19400,
    "published_at": "2026-12-01 19:00",
    "suggested_openings": [],
    "title": "示例作品 5",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 53.4,
    "checks": {
     "bounce_2s": {
      "mark": "❌",
      "pass": false,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "❌",
      "note": "≤20s 考核",
      "pass": false,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 30"
     }
    },
    "comments": 24,
    "completion_rate": 8.4,
    "duration_sec": 20,
    "duration_text": "00:20",
    "favorites": 88,
    "followers_gained": 16,
    "has_takeaway_benefit": false,
    "id": "sample-06",
    "is_top3_bounce": true,
    "likes": 180,
    "metrics_per_1k": {
     "comments": 2.9,
     "favorites": 10.7,
     "followers": 2.0,
     "likes": 22.0
    },
    "opening_line": "哈喽朋友们，今天来测试一下新的工作流是不是真的好用啊。",
    "pass_count": 0,
    "plays": 8200,
    "published_at": "2026-11-30 20:10",
    "suggested_openings": [],
    "title": "示例作品 6",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 39.0,
    "checks": {
     "bounce_2s": {
      "mark": "✅",
      "pass": true,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 5"
     },
     "completion": {
      "eligible": false,
      "mark": "—",
      "note": ">20s 不计",
      "pass": null,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 30"
     }
    },
    "comments": 210,
    "completion_rate": 12.5,
    "duration_sec": 25,
    "duration_text": "00:25",
    "favorites": 640,
    "followers_gained": 142,
    "has_takeaway_benefit": true,
    "id": "sample-07",
    "is_top3_bounce": false,
    "likes": 1150,
    "metrics_per_1k": {
     "comments": 6.2,
     "favorites": 19.0,
     "followers": 4.2,
     "likes": 34.2
    },
    "opening_line": "这套免费开源工具，直接替你省掉 2 个小时剪辑排版",
    "pass_count": 5,
    "plays": 33600,
    "published_at": "2026-11-29 18:30",
    "suggested_openings": [],
    "title": "示例作品 7",
    "total_checks": 5
   },
   {
    "bounce_2s_rate": 44.6,
    "checks": {
     "bounce_2s": {
      "mark": "❌",
      "pass": false,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "❌",
      "note": "≤20s 考核",
      "pass": false,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 30"
     }
    },
    "comments": 92,
    "completion_rate": 9.5,
    "duration_sec": 15,
    "duration_text": "00:15",
    "favorites": 205,
    "followers_gained": 48,
    "has_takeaway_benefit": false,
    "id": "sample-08",
    "is_top3_bounce": false,
    "likes": 480,
    "metrics_per_1k": {
     "comments": 6.1,
     "favorites": 13.6,
     "followers": 3.2,
     "likes": 31.8
    },
    "opening_line": "为什么你发了十条视频还是没人看，可能是这步错了",
    "pass_count": 3,
    "plays": 15100,
    "published_at": "2026-11-28 19:20",
    "suggested_openings": [],
    "title": "示例作品 8",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 40.5,
    "checks": {
     "bounce_2s": {
      "mark": "✅",
      "pass": true,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 5"
     },
     "completion": {
      "eligible": true,
      "mark": "✅",
      "note": "≤20s 考核",
      "pass": true,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 30"
     }
    },
    "comments": 120,
    "completion_rate": 13.4,
    "duration_sec": 17,
    "duration_text": "00:17",
    "favorites": 380,
    "followers_gained": 75,
    "has_takeaway_benefit": true,
    "id": "sample-09",
    "is_top3_bounce": false,
    "likes": 650,
    "metrics_per_1k": {
     "comments": 5.4,
     "favorites": 17.0,
     "followers": 3.4,
     "likes": 29.1
    },
    "opening_line": "评论区要的本地工作台源码，今天打包直接开源",
    "pass_count": 5,
    "plays": 22300,
    "published_at": "2026-11-27 18:45",
    "suggested_openings": [],
    "title": "示例作品 9",
    "total_checks": 6
   },
   {
    "bounce_2s_rate": 47.9,
    "checks": {
     "bounce_2s": {
      "mark": "❌",
      "pass": false,
      "rule": "< 42%"
     },
     "comments_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 5"
     },
     "completion": {
      "eligible": false,
      "mark": "—",
      "note": ">20s 不计",
      "pass": null,
      "rule": "> 10% (≤20s)"
     },
     "fans_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 3"
     },
     "favs_per_1k": {
      "mark": "✅",
      "pass": true,
      "rule": "> 15"
     },
     "likes_per_1k": {
      "mark": "❌",
      "pass": false,
      "rule": "> 30"
     }
    },
    "comments": 48,
    "completion_rate": 6.9,
    "duration_sec": 42,
    "duration_text": "00:42",
    "favorites": 195,
    "followers_gained": 29,
    "has_takeaway_benefit": false,
    "id": "sample-10",
    "is_top3_bounce": false,
    "likes": 290,
    "metrics_per_1k": {
     "comments": 4.3,
     "favorites": 17.4,
     "followers": 2.6,
     "likes": 25.9
    },
    "opening_line": "我们来看看本地部署多平台发布脚本需要注意什么问题",
    "pass_count": 1,
    "plays": 11200,
    "published_at": "2026-11-26 20:00",
    "suggested_openings": [],
    "title": "示例作品 10",
    "total_checks": 5
   }
  ]
 },
 "meta": {
  "plans": [
   {
    "account_alias": "creator",
    "created_at": "2026-12-07 12:32:36",
    "id": "plan-062bc1e2",
    "last_dry_run": {
     "checks": [
      {
       "detail": "social-auto-upload v0.1.0 (ea11309) · sau douyin --help 检查通过",
       "name": "发布引擎安装",
       "ok": true
      },
      {
       "detail": "已就绪：videos/demo_hook_fix.mp4 (131528 bytes)",
       "name": "视频文件校验",
       "ok": true
      },
      {
       "detail": "标题 21 字 · 排期：2026-12-09 20:00",
       "name": "标题与排期校验",
       "ok": true
      },
      {
       "detail": "未检测到本地 Cookie（真实发布前需执行：sau douyin login --account creator）",
       "name": "账号 Cookie 挂载检查",
       "ok": true
      },
      {
       "detail": "已拦截真实投稿请求，未连接创作者发布接口，未发布任何视频",
       "name": "Dry-Run 安全锁",
       "ok": true
      }
     ],
     "commands_preview": [
      "sau douyin upload-video --file videos/demo_hook_fix.mp4 --title \"3秒止损：改掉这个开头，2秒跳出直接降下来\" --tags \"AI工具,作品体检,效率\" --schedule \"2026-12-09 20:00\"",
      "# [平台 2] 队列占位已登记（未执行真实上传）"
     ],
     "executed_at": "2026-12-07 14:06:04",
     "mode": "dry-run",
     "passed": true,
     "platform_labels": [
      "抖音",
      "平台 2"
     ],
     "safety_notice": "本次仅执行本地预检与排队模拟，未触发任何真实网络发布请求。",
     "status": "queued_pending_confirm",
     "status_label": "已排队 · 待确认（Dry-Run 通过）"
    },
    "platform_labels": [
     "抖音",
     "平台 2"
    ],
    "platforms": [
     "douyin",
     "platform_2"
    ],
    "schedule_time": "2026-12-09 20:00",
    "status": "queued_pending_confirm",
    "status_label": "已排队 · 待确认（Dry-Run 通过）",
    "tags": "AI工具,作品体检,效率",
    "title": "3秒止损：改掉这个开头，2秒跳出直接降下来",
    "updated_at": "2026-12-07 14:06:04",
    "video_path": "videos/demo_hook_fix.mp4"
   },
   {
    "account_alias": "creator",
    "created_at": "2026-12-07 12:32:33",
    "id": "plan-demo-01",
    "last_dry_run": null,
    "platform_labels": [
     "抖音"
    ],
    "platforms": [
     "douyin"
    ],
    "schedule_time": "2026-12-08 18:30",
    "status": "draft",
    "status_label": "草稿 · 待预演",
    "tags": "AI工具,开源工具,效率",
    "title": "3步装好本地自媒体工作台，数据体检全自动",
    "updated_at": "2026-12-07 12:32:33",
    "video_path": "videos/demo_hook_fix.mp4"
   }
  ],
  "platforms": [
   {
    "engine_ready": true,
    "id": "douyin",
    "label": "抖音",
    "note": "已接入 social-auto-upload"
   },
   {
    "engine_ready": false,
    "id": "platform_2",
    "label": "平台 2",
    "note": "多平台扩展槽位"
   },
   {
    "engine_ready": false,
    "id": "platform_3",
    "label": "平台 3",
    "note": "多平台扩展槽位"
   },
   {
    "engine_ready": false,
    "id": "platform_4",
    "label": "平台 4",
    "note": "多平台扩展槽位"
   }
  ],
  "sau": {
   "cli_available": true,
   "cli_check_msg": "sau douyin --help 检查通过",
   "cli_path": "./.venv/bin/sau",
   "commit": "ea11309",
   "commit_full": "ea113097bd14956975129f0008ecccd221d02218",
   "conf_ready": true,
   "cookie_count": 0,
   "cookie_files": [],
   "installed": true,
   "license": "MIT",
   "repo": "dreammis/social-auto-upload",
   "version": "0.1.0"
  },
  "videos": [
   {
    "abs_path": "./videos/demo_hook_fix.mp4",
    "name": "demo_hook_fix.mp4",
    "rel_path": "videos/demo_hook_fix.mp4",
    "size_bytes": 131528,
    "size_label": "0.13 MB"
   },
   {
    "abs_path": "./videos/demo_open_source.mp4",
    "name": "demo_open_source.mp4",
    "rel_path": "videos/demo_open_source.mp4",
    "size_bytes": 141220,
    "size_label": "0.13 MB"
   }
  ]
 }
};
