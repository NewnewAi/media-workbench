/* Studio Desk 前端
   有本地服务（./start.sh）→ 走 /api 读你自己的数据；
   直接双击 index.html（file://）或服务没开 → 用 static/demo-data.js 的示例数据，计划只存在本页内存里。 */
const S = { demo: false, checkup: null, meta: null, plans: [] };
const $ = (id) => document.getElementById(id);
const esc = (t) => { const d = document.createElement("div"); d.textContent = t == null ? "" : String(t); return d.innerHTML; };
const fmt = (n) => Number(n || 0).toLocaleString("zh-CN");
const ic = (name) => `<svg><use href="#i-${name}"/></svg>`;

function toast(msg) {
  const el = $("toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

async function api(path, opts) {
  if (S.demo) return demoApi(path, opts);
  const r = await fetch(path, opts);
  const j = await r.json();
  if (!r.ok || j.ok === false) throw new Error(j.error || "请求失败");
  return j;
}

/* ---------- 体检 ---------- */
function mark(pass, eligible = true) {
  if (!eligible) return { cls: "na", icon: "minus" };
  return pass ? { cls: "ok", icon: "check" } : { cls: "bad", icon: "x" };
}
function metric(val, pass, sub, eligible = true) {
  const m = mark(pass, eligible);
  return `<div class="m ${m.cls}"><i>${ic(m.icon)}</i>${val}</div><div class="ts">${sub}</div>`;
}

function renderCheckup(d) {
  S.checkup = d;
  const works = d.works || [];
  $("count").textContent = d.count;
  $("chip-source").innerHTML = `${ic("db")}<span>${d.source_type === "real" ? "真实账号 · 最近 " + d.count + " 条" : "示例数据 · " + d.count + " 条"}</span>`;
  $("chip-source").className = "chip " + (d.source_type === "real" ? "ok" : "warn");
  $("chip-updated").innerHTML = `${ic("clock")}<span>更新于 ${esc(d.updated_at || "刚刚")}</span>`;

  // KPI
  const avgB = works.reduce((s, w) => s + w.bounce_2s_rate, 0) / Math.max(1, works.length);
  const plays = works.reduce((s, w) => s + (w.plays || 0), 0);
  const bestFans = works.reduce((b, w) => (w.metrics_per_1k.followers > (b ? b.metrics_per_1k.followers : -1) ? w : b), null);
  const allPass = works.filter((w) => w.pass_count === w.total_checks).length;
  const over = works.filter((w) => w.bounce_2s_rate >= d.baseline_thresholds.bounce_2s_max).length;
  $("k-bounce").innerHTML = `${avgB.toFixed(1)}<small>%</small>`;
  $("k-bounce-s").textContent = `过线 < ${d.baseline_thresholds.bounce_2s_max}% · ${over} 条超线`;
  $("k-plays").textContent = fmt(plays);
  $("k-plays-s").textContent = `最近 ${works.length} 条合计`;
  $("k-fans").textContent = bestFans ? bestFans.metrics_per_1k.followers.toFixed(1) : "—";
  $("k-fans-s").textContent = bestFans ? `「${bestFans.title.slice(0, 14)}…」` : "";
  $("k-pass").innerHTML = `${allPass}<small> / ${works.length}</small>`;

  // 柱状图：2 秒跳出（按发布时间从早到晚）
  const lim = d.baseline_thresholds.bounce_2s_max;
  const max = Math.max(70, ...works.map((w) => w.bounce_2s_rate)) * 1.08;
  const order = [...works].reverse();
  $("bars").innerHTML =
    `<div class="line" style="bottom:${28 + (lim / max) * 196}px"></div>` +
    order.map((w, i) => {
      const ok = w.bounce_2s_rate < lim;
      return `<div class="bar ${ok ? "ok" : "bad"}" title="${esc(w.title)}"><div class="v num">${w.bounce_2s_rate.toFixed(1)}</div><div class="fill" style="height:${(w.bounce_2s_rate / max) * 100}%;animation-delay:${i * 60}ms"></div><div class="k">${esc((w.published_at || "").slice(5, 10))}</div></div>`;
    }).join("");

  // 规则
  const b = d.baseline_thresholds;
  $("rules").innerHTML = [
    ["2 秒跳出", `< ${b.bounce_2s_max}%`], [`完播（≤${b.completion_max_sec || 20}s）`, `> ${b.completion_min}%`], ["千播赞", `> ${b.likes_per_1k_min}`],
    ["千播藏", `> ${b.favs_per_1k_min}`], ["千播评", `> ${b.comments_per_1k_min}`], ["千播涨粉", `> ${b.fans_per_1k_min}`],
  ].map(([k, v]) => `<div class="rule">${k}<b class="num">${v}</b></div>`).join("");
  const s = d.self_top25_thresholds;
  $("self-note").textContent = s ? "样本 ≥ 8 条自动测算" : "样本不足 8 条";
  $("rules-self").innerHTML = s ? [
    ["2 秒跳出", `< ${s.bounce_2s_max}%`], ["完播（≤20s）", `> ${s.completion_min ?? "—"}%`], ["千播赞", `> ${s.likes_per_1k_min}`],
    ["千播藏", `> ${s.favs_per_1k_min}`], ["千播评", `> ${s.comments_per_1k_min}`], ["千播涨粉", `> ${s.fans_per_1k_min}`],
  ].map(([k, v]) => `<div class="rule">${k}<b class="num">${v}</b></div>`).join("") : "";

  // Top3
  $("top3-grid").innerHTML = (d.bounce_top3 || []).map((t) => {
    const miss = !t.opening_line || t.opening_line.startsWith("未取到");
    return `<article class="glass t3">
      <div class="t3-head">
        <div class="ring" style="--p:${t.bounce_2s_rate.toFixed(1)}"><span class="num">${t.bounce_2s_rate.toFixed(1)}%<small>2 秒跳出</small></span></div>
        <div style="min-width:0">
          <span class="rank">${ic("flame")}劝退第 ${t.rank} 名</span>
          <div class="t3-title">${esc(t.title)}</div>
          <div class="t3-meta"><span>${ic("clock")}${esc(t.duration_text)}</span><span>${ic("eye")}${fmt(t.plays)} 播放</span></div>
        </div>
      </div>
      <div class="quote ${miss ? "miss" : ""}"><div class="l">原开头</div><div class="q">${miss ? "没取到口播第一句" : "“" + esc(t.opening_line) + "”"}</div></div>
      <ul class="diag">${t.diagnosis.issues.slice(0, 2).map((x) => `<li>${ic("alert")}<span>${esc(x)}</span></li>`).join("")}</ul>
      <div class="rw"><div class="rw-h">${ic("spark")}换成这 3 个开头</div>
        ${t.rewritten_openings.map((r, i) => `<div class="rw-i"><b class="num">${i + 1}</b><span class="t">${esc(r)}</span><span class="n num">${r.length} 字</span><button class="cp" data-copy="${esc(r)}" title="复制">${ic("copy")}</button></div>`).join("")}
      </div>
    </article>`;
  }).join("");

  // 表格
  $("tbody").innerHTML = works.map((w) => {
    const c = w.checks, m = w.metrics_per_1k;
    const sc = w.pass_count === w.total_checks ? "all" : w.pass_count === 0 ? "zero" : "mid";
    const miss = !w.opening_line || w.opening_line.startsWith("未取到");
    return `<tr class="${w.is_top3_bounce ? "alert" : ""}">
      <td><div class="tt">${esc(w.title)}${w.is_top3_bounce ? '<span class="tag-hot">2 秒劝退</span>' : ""}</div><div class="ts">${esc(w.published_at || "")}</div></td>
      <td class="num">${esc(w.duration_text)}<div class="ts">${w.duration_sec != null ? w.duration_sec + "s" : "图文"}</div></td>
      <td class="num" style="font-weight:700">${fmt(w.plays)}</td>
      <td class="num">${metric(w.bounce_2s_rate.toFixed(1) + "%", c.bounce_2s.pass, "过线 <42%")}</td>
      <td class="num">${metric(w.completion_rate.toFixed(1) + "%", c.completion.pass, c.completion.eligible ? "≤20s 考核" : (w.duration_sec == null ? "不计" : ">20s 不计"), c.completion.eligible)}</td>
      <td class="num">${metric(m.likes.toFixed(1), c.likes_per_1k.pass, fmt(w.likes) + " 赞")}</td>
      <td class="num">${metric(m.favorites.toFixed(1), c.favs_per_1k.pass, fmt(w.favorites) + " 藏")}</td>
      <td class="num">${metric(m.comments.toFixed(1), c.comments_per_1k.pass, fmt(w.comments) + " 评")}</td>
      <td class="num">${metric(m.followers.toFixed(1), c.fans_per_1k.pass, "+" + fmt(w.followers_gained) + " 粉")}</td>
      <td><div class="op">${miss ? '<span class="muted">没取到</span>' : "“" + esc(w.opening_line) + "”"}</div></td>
      <td><span class="score ${sc} num">${w.pass_count}/${w.total_checks}</span></td>
    </tr>`;
  }).join("");

  const ft = (d.fans_top3 || []).map((x) => `「${x.title.slice(0, 16)}…」千播涨粉 ${x.fans_per_1k.toFixed(1)}`).join("；");
  $("ins-fans").textContent = `${ft}。${d.fans_summary ? d.fans_summary.pattern_note : ""}`;
  $("ins-next").textContent = d.next_video_suggestion || "";
}

/* ---------- 发布 ---------- */
function renderMeta(meta) {
  S.meta = meta;
  const sau = meta.sau || {};
  $("side-engine").textContent = sau.installed ? `v${sau.version} · ${sau.commit}` : "未安装";
  $("side-engine-sub").textContent = `${sau.repo || "dreammis/social-auto-upload"} · ${sau.license || "MIT"}`;
  $("repo-line").textContent = `${sau.repo || "dreammis/social-auto-upload"} · ${sau.license || "MIT"} · v${sau.version || "—"} (${sau.commit || "—"})`;
  $("video-select").innerHTML = (meta.videos || []).map((v) => `<option value="${esc(v.rel_path)}">${esc(v.rel_path)} · ${esc(v.size_label)}</option>`).join("") + `<option value="__custom__">其他本地视频…</option>`;
  $("plats").innerHTML = (meta.platforms || []).map((p) => `
    <label class="plat ${p.id === "douyin" ? "on" : ""}"><input type="checkbox" name="platforms" value="${esc(p.id)}" ${p.id === "douyin" ? "checked" : ""}/>
      <span class="box">${ic("check")}</span><span><b>${esc(p.label)}</b><small>${esc(p.id === "douyin" ? "已接入发布引擎" : "预留位置")}</small></span></label>`).join("");
  renderPlans(meta.plans || []);
  const last = (meta.plans || []).find((p) => p.last_dry_run);
  if (last) renderDry(last, last.last_dry_run);
}

function renderPlans(plans) {
  S.plans = plans;
  $("plan-count").textContent = plans.length;
  $("plans").innerHTML = plans.length ? plans.map((p) => {
    const queued = p.status === "queued_pending_confirm";
    return `<div class="plan">
      <div class="plan-ic">${ic("film")}</div>
      <div class="plan-m">
        <div class="plan-t">${esc(p.title)}</div>
        <div class="plan-s"><span>${ic("cal")}${esc(p.schedule_time || "立即发布")}</span><span>${ic("tag")}${esc(p.tags || "无话题")}</span><span>${ic("film")}${esc(p.video_path)}</span></div>
        <div class="plan-b">${(p.platform_labels || ["抖音"]).map((l) => `<span class="b ${l === "抖音" ? "dy" : ""}">${esc(l)}</span>`).join("")}<span class="b ${queued ? "q" : "d"}">${esc(p.status_label)}</span></div>
      </div>
      <div class="plan-a">
        <button class="btn primary sm" data-act="run" data-id="${esc(p.id)}">${ic("send")}一键发布</button>
        <button class="btn danger sm" data-act="del" data-id="${esc(p.id)}" title="删除">${ic("trash")}</button>
      </div>
    </div>`;
  }).join("") : `<div class="empty">还没有计划，在左边新建一条</div>`;
}

function renderDry(plan, r) {
  $("dry-time").textContent = `预演时间 ${r.executed_at}`;
  const steps = r.checks.map((c) => {
    const warn = c.ok && /未检测到|需执行/.test(c.detail);
    const cls = !c.ok ? "bad" : warn ? "warn" : "ok";
    return `<div class="step ${cls}"><span class="s">${ic(!c.ok ? "x" : warn ? "alert" : "check")}</span><span class="n">${esc(c.name)}</span><span class="d">${esc(c.detail)}</span></div>`;
  }).join("");
  $("dry-body").innerHTML = `
    <div class="dry-ok ${r.passed ? "" : "fail"}"><div class="ic">${ic(r.passed ? "check" : "x")}</div>
      <div><b>${esc(r.status_label)}</b><p>「${esc(plan.title)}」· ${esc(r.safety_notice)}</p></div></div>
    <div class="steps">${steps}</div>
    <div class="cmd"><div class="h">${ic("term")}真发布时会执行的命令（现在没有执行）</div>${esc((r.commands_preview || []).join("\n"))}</div>`;
}

function payload() {
  const sel = $("video-select").value;
  return {
    video_path: sel === "__custom__" ? $("video-custom-path").value.trim() : sel,
    title: $("plan-title").value.trim(),
    tags: $("plan-tags").value.trim(),
    schedule_time: $("plan-schedule").value.trim().replace("T", " "),
    platforms: [...document.querySelectorAll('input[name="platforms"]:checked')].map((e) => e.value),
  };
}

async function createPlan(run) {
  try {
    const r = await api("/api/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
    $("plan-title").value = ""; $("title-count").textContent = "0 字";
    if (run) return dryRun(r.plan.id);
    renderPlans((await api("/api/plans")).plans); toast("已加入发布队列");
  } catch (e) { toast(e.message); }
}
async function dryRun(id) {
  try {
    const r = await api(`/api/plans/${encodeURIComponent(id)}/dry-run`, { method: "POST" });
    renderPlans((await api("/api/plans")).plans); renderDry(r.plan, r.dry_run);
    toast("预演完成：已排队待确认，没有真的发出去");
    $("dryrun").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) { toast(e.message); }
}
async function delPlan(id) {
  try { await api(`/api/plans/${encodeURIComponent(id)}`, { method: "DELETE" }); renderPlans((await api("/api/plans")).plans); toast("已删除"); }
  catch (e) { toast(e.message); }
}

/* ---------- 示例模式（无服务时） ---------- */
function demoApi(path, opts = {}) {
  const m = opts.method || "GET";
  if (path === "/api/plans" && m === "GET") return { plans: S.plans };
  if (path === "/api/plans" && m === "POST") {
    const b = JSON.parse(opts.body);
    if (!b.title) throw new Error("请填写标题");
    if (!b.platforms.length) throw new Error("至少勾选一个平台");
    const labels = b.platforms.map((id) => (S.meta.platforms.find((p) => p.id === id) || {}).label || id);
    const plan = { ...b, id: "demo-" + Date.now(), platform_labels: labels, status: "draft", status_label: "草稿 · 待预演", last_dry_run: null };
    S.plans = [plan, ...S.plans]; return { ok: true, plan };
  }
  const del = path.match(/^\/api\/plans\/(.+)$/);
  if (del && m === "DELETE") { S.plans = S.plans.filter((p) => p.id !== decodeURIComponent(del[1])); return { ok: true }; }
  const run = path.match(/^\/api\/plans\/(.+)\/dry-run$/);
  if (run) {
    const p = S.plans.find((x) => x.id === decodeURIComponent(run[1]));
    const now = new Date().toLocaleString("zh-CN", { hour12: false });
    const r = { passed: true, executed_at: now, status_label: "已排队 · 待确认（预演通过）", safety_notice: "示例模式：只在本页模拟，没有连接任何发布接口。", platform_labels: p.platform_labels,
      checks: [{ name: "发布引擎", ok: true, detail: "示例模式下跳过" }, { name: "视频文件", ok: true, detail: p.video_path }, { name: "标题与排期", ok: true, detail: `标题 ${p.title.length} 字 · ${p.schedule_time || "立即"}` }, { name: "账号登录状态", ok: true, detail: "未检测到登录信息（真发布前需执行 sau douyin login）" }, { name: "安全锁", ok: true, detail: "已拦截真实投稿" }],
      commands_preview: [`sau douyin upload-video --file ${p.video_path} --title "${p.title}"${p.tags ? ` --tags "${p.tags}"` : ""}${p.schedule_time ? ` --schedule "${p.schedule_time}"` : ""}`] };
    Object.assign(p, { status: "queued_pending_confirm", status_label: r.status_label, last_dry_run: r });
    return { ok: true, plan: p, dry_run: r };
  }
  throw new Error("示例模式不支持该操作");
}

/* ---------- 事件 ---------- */
function bind() {
  $("video-select").addEventListener("change", (e) => $("video-custom-path").classList.toggle("hidden", e.target.value !== "__custom__"));
  $("plan-title").addEventListener("input", (e) => ($("title-count").textContent = `${e.target.value.length} 字`));
  $("btn-clear-schedule").addEventListener("click", (e) => { e.preventDefault(); $("plan-schedule").value = ""; });
  $("plan-form").addEventListener("submit", (e) => { e.preventDefault(); createPlan(false); });
  $("btn-save-run").addEventListener("click", () => createPlan(true));
  $("plats").addEventListener("change", (e) => { const l = e.target.closest(".plat"); if (l) l.classList.toggle("on", e.target.checked); });
  $("plans").addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (!b) return; b.dataset.act === "run" ? dryRun(b.dataset.id) : delPlan(b.dataset.id); });
  $("btn-refresh").addEventListener("click", () => load().then(() => toast("已刷新")));
  document.body.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("已复制：" + b.dataset.copy); } catch { toast("复制失败，请手动选中"); }
  });
  // 侧栏高亮跟随滚动
  if (new URLSearchParams(location.search).get("shot")) return;
  const items = [...document.querySelectorAll(".nav-item")];
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) items.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  ["overview", "top3", "table", "publish", "dryrun"].forEach((id) => io.observe($(id)));
}

async function load() {
  let ck, meta;
  try {
    if (location.protocol === "file:") throw new Error("file");
    [ck, meta] = await Promise.all([fetch("/api/checkup").then((r) => r.json()), fetch("/api/publish/meta").then((r) => r.json())]);
    S.demo = false;
  } catch {
    if (!window.WB_DEMO) { toast("读不到数据：请先运行 ./start.sh"); return; }
    S.demo = true; ck = window.WB_DEMO.checkup; meta = window.WB_DEMO.meta;
  }
  $("demo-banner").classList.toggle("hidden", !S.demo);
  renderCheckup(ck); renderMeta(meta);
  shotMode();
}

/* 截图/录屏模式：?shot=top3|table|publish|dryrun 把该区块顶到首屏（录进视频用） */
function shotMode() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  const order = ["overview", "top3", "table", "publish"];
  const target = shot === "dryrun" ? "publish" : shot;
  const idx = order.indexOf(target);
  order.forEach((id, i) => { if (i < idx) $(id).classList.add("hidden"); });
  $("demo-banner").classList.add("hidden");
  if (shot === "dryrun") document.querySelector(".queue").classList.add("hidden");
  document.querySelectorAll(".nav-item").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + shot || (shot === "overview" && a.getAttribute("href") === "#overview")));
}

bind(); load();
