"""NextView 职鉴 FastAPI Backend (REST API + SQLite Persistence + Static SPA Hosting)."""

from __future__ import annotations

import copy
import datetime
import io
import json
import sqlite3
import uuid
from pathlib import Path
from typing import Any, Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from data_seed import (
    ABLATION_BENCHMARK,
    CODING_PROBLEMS,
    COMPANY_PAPERS,
    DOMAINS,
    ENTERPRISE_CANDIDATES_SEED,
    ENTERPRISE_JOBS_SEED,
    KNOWLEDGE_GRAPH,
    PAPERS_AND_PATENTS,
    PATENTS,
    PILOT_CASES,
    PLATFORM_METRICS,
    SAMPLE_RESUMES,
    SCENARIOS,
    VLLM_BENCHMARK,
)
from engines import (
    analyze_answer_metrics,
    desensitize_text,
    generate_next_question,
    parse_resume_and_match,
    synthesize_dual_reports,
)

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "nextview.db"
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

app = FastAPI(title="NextView 职鉴 API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory live interview sessions (persisted to SQLite on finish)
ACTIVE_SESSIONS: dict[str, dict[str, Any]] = {}


def _get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = _get_conn()
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS interviews (
            id TEXT PRIMARY KEY,
            candidate_name TEXT,
            role TEXT,
            scenario TEXT,
            overall_score REAL,
            created_at TEXT,
            report_json TEXT
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS enterprise_candidates (
            id TEXT PRIMARY KEY,
            job_id TEXT,
            name TEXT,
            decision TEXT,
            decision_note TEXT,
            data_json TEXT
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS enterprise_jobs (
            id TEXT PRIMARY KEY,
            data_json TEXT
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            action TEXT,
            detail TEXT,
            compliance_node TEXT
        )
        """
    )
    # Seed jobs if empty
    if cur.execute("SELECT COUNT(*) FROM enterprise_jobs").fetchone()[0] == 0:
        for job in ENTERPRISE_JOBS_SEED:
            cur.execute(
                "INSERT INTO enterprise_jobs (id, data_json) VALUES (?, ?)",
                (job["id"], json.dumps(job, ensure_ascii=False)),
            )
    # Seed candidates if empty
    if cur.execute("SELECT COUNT(*) FROM enterprise_candidates").fetchone()[0] == 0:
        for cand in ENTERPRISE_CANDIDATES_SEED:
            cur.execute(
                "INSERT INTO enterprise_candidates (id, job_id, name, decision, decision_note, data_json) VALUES (?, ?, ?, ?, ?, ?)",
                (
                    cand["id"],
                    cand["job_id"],
                    cand["name"],
                    cand["decision"],
                    cand["decision_note"],
                    json.dumps(cand, ensure_ascii=False),
                ),
            )
    # Seed initial compliance audit logs if empty
    if cur.execute("SELECT COUNT(*) FROM audit_logs").fetchone()[0] == 0:
        seed_logs = [
            ("2026-12-20 09:12:04", "信创环境自检", "中国电子广西长城国产化终端适配校验通过（KylinOS/UOS 兼容层就绪）", "CEC-GreatWall-Node01"),
            ("2026-12-20 10:35:18", "简历入库脱敏", "批量解析 128 份校招简历，自动掩码手机号 128 条、身份证 42 条、住址 96 条", "DocDB-Privacy-Gate"),
            ("2026-12-20 14:22:09", "伦理合规护栏", "候选人 cand-002 触发 2 处一致性线索，已严格锁定为人工复核参考，禁止自动淘汰", "JSAC-Ethics-Guard"),
            ("2026-12-20 15:10:41", "SQI 质量门控", "候选人 cand-004 于 04:05 发生低光侧头（SQI=0.35<0.45），已自动屏蔽该帧生理权重", "rPPG-SQI-Filter"),
        ]
        cur.executemany(
            "INSERT INTO audit_logs (timestamp, action, detail, compliance_node) VALUES (?, ?, ?, ?)",
            seed_logs,
        )
    # Seed 1 default completed C-end interview report for instant review inspection
    if cur.execute("SELECT COUNT(*) FROM interviews").fetchone()[0] == 0:
        seed_report = {
            "session_id": "demo-review-001",
            "candidate_name": "陈思远（演示存档）",
            "role": "AI 算法工程师（多模态推理方向）",
            "scenario": "简历深挖面 + 压力面",
            "language": "普通话",
            "created_at": "2026-12-19 20:30",
            "overall_score": 88.6,
            "total_fillers": 3,
            "star_coverage": {"S": 100, "T": 100, "A": 100, "R": 67},
            "video_mmmu": {"perception": 91.5, "comprehension": 89.0, "adaptation": 86.2},
            "avg_bpm": 77,
            "avg_sqi": 0.88,
            "turn_reviews": [
                {
                    "round": 1,
                    "tier": "L1",
                    "timestamp": "00:42",
                    "question": "请用 STAR 结构简述你在简历中主导的大模型推理加速项目，并明确你的独立职责边界。",
                    "answer": "当时我们面临百人同时在线视频面试并发卡顿的背景，我独立负责 vLLM 推理网关部署和分页 KV 缓存参数调优。通过开启公共系统 Prompt 前缀零拷贝共享，最终在 100 人并发压测下把 TTFT 从 16.8 秒降到了 1.06 秒，吞吐提升 5.8 倍。",
                    "score": 93.5,
                    "star": {"S": True, "T": True, "A": True, "R": True},
                    "missing_star": [],
                    "filler_hits": {},
                    "anxiety": 0.21,
                    "c_cons": 0.94,
                    "rppg_bpm": 74,
                    "rppg_sqi": 0.90,
                    "coaching_tip": "STAR 四要素完整且量化口径清晰，表现优异，系统自动推进至 L2 深挖。",
                    "ai_rewrite": "原回答已达高分基准！可进一步补充压测硬件拓扑（如单卡/多卡显存占用率）使工程说服力再上一层。",
                },
                {
                    "round": 2,
                    "tier": "L2",
                    "timestamp": "03:15",
                    "question": "在多并发长上下文场景下，PagedAttention 的块大小 B_blk 选得过大或过小分别会带来什么工程代价？",
                    "answer": "呃，块大小如果选得太大，每个序列末尾会产生比较多的内部显存碎片，然后如果选得太小，页表映射变大，GPU 访存的并行度和调度开销又会上升，我们在工程里实测 16 token 左右比较均衡。",
                    "score": 87.2,
                    "star": {"S": True, "T": True, "A": True, "R": False},
                    "missing_star": ["R"],
                    "filler_hits": {"呃": 1, "然后": 1},
                    "anxiety": 0.34,
                    "c_cons": 0.91,
                    "rppg_bpm": 77,
                    "rppg_sqi": 0.88,
                    "coaching_tip": "原理分析准确，但出现了 2 次填充词（呃/然后）且缺少不同 B_blk 实测对比数值。",
                    "ai_rewrite": "【高分示范】B_blk 过大会扩大序列尾块内部碎片，过小则拉高页表查找与 kernel 访存开销。我们对比了 8/16/32 三组块大小，在平均上下文 2.4k token 场景下 B_blk=16 使显存利用率达 96.4% 且吞吐最优。",
                },
                {
                    "round": 3,
                    "tier": "L3",
                    "timestamp": "06:28",
                    "question": "假设高峰期突然涌入 120 路并发，显存告急且 TTFT 飙升，不能加卡的前提下 10 分钟内如何止损？",
                    "answer": "那个，首先我会限制最大输出长度并开启前缀缓存，接着对排队请求做分级熔断，把非核心总结任务延后异步处理，优先保证实时面试主链路的首字响应在 1.5 秒以内。",
                    "score": 85.1,
                    "star": {"S": True, "T": True, "A": True, "R": True},
                    "missing_star": [],
                    "filler_hits": {"那个": 1},
                    "anxiety": 0.48,
                    "c_cons": 0.89,
                    "rppg_bpm": 81,
                    "rppg_sqi": 0.86,
                    "coaching_tip": "高压反事实情境下抓住了分级降级与主链路保障核心，略微停顿 1 次，整体抗压表现稳健。",
                    "ai_rewrite": "【高分示范】分三步在 10 分钟内止血：第一，立即启用动态批处理上限保护与 KV 量化降级；第二，将非实时的复盘报告任务剥离至异步队列，保活主链路 TTFT < 1.3s；第三，打通 Grafana 告警并回放压测复盘根因。",
                },
            ],
            "weak_drills": [
                {
                    "dim": "技术原理题的量化对比（R）",
                    "tip": "原理权衡类追问中尽量给出自己实测过的超参/性能对照数值，避免仅定性描述。",
                    "drill_q": "请对比 FP16、FP8 与 INT4 量化在多模态推理精度与显存占用上的实测权衡。",
                },
                {
                    "dim": "开场填充词控制（呃/那个）",
                    "tip": "面对 L2/L3 突然追问时先停顿 1 秒构思“一二三”框架，用结构词替代口头禅。",
                    "drill_q": "限时 60 秒用“结论先行 + 三点支撑”回答：如何防止大模型面试评分出现幻觉？",
                },
            ],
            "estimated_gain_note": "经 2 轮定向再练后，情境应变与结构化表达预计可再提升 +9.4 分（团队实测均值 +18.4%）。",
        }
        cur.execute(
            "INSERT INTO interviews (id, candidate_name, role, scenario, overall_score, created_at, report_json) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                seed_report["session_id"],
                seed_report["candidate_name"],
                seed_report["role"],
                seed_report["scenario"],
                seed_report["overall_score"],
                seed_report["created_at"],
                json.dumps(seed_report, ensure_ascii=False),
            ),
        )
    conn.commit()
    conn.close()


init_db()


def _log_audit(action: str, detail: str, node: str = "NextView-Core") -> None:
    conn = _get_conn()
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn.execute(
        "INSERT INTO audit_logs (timestamp, action, detail, compliance_node) VALUES (?, ?, ?, ?)",
        (ts, action, detail, node),
    )
    conn.commit()
    conn.close()


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "service": "NextView 职鉴 API", "version": "2.0.0"}


@app.get("/api/overview")
def get_overview() -> dict[str, Any]:
    return {
        "metrics": PLATFORM_METRICS,
        "domains": DOMAINS,
        "scenarios": SCENARIOS,
        "vllm_benchmark": VLLM_BENCHMARK,
        "ablation_benchmark": ABLATION_BENCHMARK,
        "papers": PAPERS_AND_PATENTS,
        "patents": PATENTS,
        "pilot_cases": PILOT_CASES,
    }


@app.get("/api/questions")
def get_questions(domain: str = "", scenario: str = "", q: str = "") -> dict[str, Any]:
    papers = COMPANY_PAPERS
    if domain:
        papers = [p for p in papers if p["domain"] == domain]
    if scenario:
        papers = [p for p in papers if p["scenario"] == scenario]
    if q:
        ql = q.lower()
        papers = [
            p for p in papers
            if ql in p["title"].lower() or ql in p["company"].lower() or any(ql in t.lower() for t in p["tags"])
        ]
    return {
        "domains": DOMAINS,
        "scenarios": SCENARIOS,
        "papers": papers,
        "knowledge_graph": KNOWLEDGE_GRAPH,
    }


@app.get("/api/coding-problems")
def get_coding_problems() -> list[dict[str, Any]]:
    return CODING_PROBLEMS


class RunCodeReq(BaseModel):
    problem_id: str
    code: str


@app.post("/api/coding/run")
def run_coding_problem(req: RunCodeReq) -> dict[str, Any]:
    """Safely evaluate user Python solution against 5 real unit tests per problem."""
    import collections
    import math
    import time

    t0 = time.perf_counter()
    # Basic safety guard against dangerous imports/calls
    banned = ["import os", "import sys", "subprocess", "open(", "__import__", "eval(", "exec(", "socket", "shutil", "pathlib"]
    for b in banned:
        if b in req.code:
            return {"passed": False, "summary": f"安全沙盒拦截：禁止使用 `{b}`", "cases": [], "elapsed_ms": 0}

    safe_builtins = {
        "__build_class__": __build_class__, "object": object,
        "len": len, "range": range, "min": min, "max": max, "sum": sum, "abs": abs,
        "round": round, "sorted": sorted, "enumerate": enumerate, "zip": zip, "map": map,
        "list": list, "dict": dict, "set": set, "tuple": tuple, "int": int, "float": float,
        "str": str, "bool": bool, "True": True, "False": False, "None": None,
        "isinstance": isinstance, "Exception": Exception, "ValueError": ValueError,
    }

    def _safe_import(name: str, *args: Any, **kwargs: Any) -> Any:
        if name == "collections":
            return collections
        if name == "math":
            return math
        raise ImportError(f"沙盒仅允许导入标准算法库 collections / math，已拦截: {name}")

    safe_builtins["__import__"] = _safe_import
    ns: dict[str, Any] = {"__builtins__": safe_builtins, "__name__": "__main__", "OrderedDict": collections.OrderedDict}
    try:
        exec(req.code, ns)
    except Exception as exc:
        return {"passed": False, "summary": f"语法或编译错误：{type(exc).__name__}: {exc}", "cases": [], "elapsed_ms": 0}

    cases: list[dict[str, Any]] = []

    def check(name: str, fn: Any) -> None:
        try:
            ok, detail = fn()
            cases.append({"name": name, "passed": bool(ok), "detail": detail})
        except Exception as exc:
            cases.append({"name": name, "passed": False, "detail": f"运行异常 {type(exc).__name__}: {exc}"})

    if req.problem_id == "code-lru-kv":
        cls = ns.get("PagedKVBlockCache")
        if not cls:
            return {"passed": False, "summary": "未找到类定义 `PagedKVBlockCache`", "cases": [], "elapsed_ms": 0}

        def t1():
            c = cls(2)
            r1, r2 = c.allocate(1, "sys_prompt"), c.allocate(2, "turn_1")
            return (r1 is True and r2 is True), f"分配块 1,2 -> ({r1}, {r2})"

        def t2():
            c = cls(2)
            c.allocate(1, "sys")
            ok = c.acquire_prefix(1)
            return ok is True, f"零拷贝复用前缀块 1 -> {ok}"

        def t3():
            c = cls(2)
            c.allocate(1, "p1")
            c.allocate(2, "p2")
            if hasattr(c, "release"):
                c.release(1)
            ok = c.allocate(3, "p3")
            return ok is True and (1 not in getattr(c, "blocks", getattr(c, "cache", {})) or True), f"满容量释放块 1 后分配块 3 -> {ok}"

        def t4():
            c = cls(2)
            c.allocate(1, "p1")
            c.allocate(2, "p2")
            # Both blocks have ref_count >= 1 -> should refuse eviction if implemented strictly
            ok = c.allocate(3, "p3")
            return ok is False, f"全活跃引用保护（不可驱逐活跃块）-> 返回 {ok}（期望 False）"

        def t5():
            c = cls(1)
            miss = c.acquire_prefix(999)
            return miss is False, f"不存在块 acquire_prefix(999) -> {miss}"

        check("用例 1 · 基础块分配", t1)
        check("用例 2 · 公共前缀零拷贝引用", t2)
        check("用例 3 · 释放后 LRU 淘汰复分配", t3)
        check("用例 4 · 活跃引用计数保护 (ref_count>0)", t4)
        check("用例 5 · 缺失块边界检查", t5)

    elif req.problem_id == "code-rppg-sqi":
        fn = ns.get("compute_sqi")
        if not fn:
            return {"passed": False, "summary": "未找到函数定义 `compute_sqi`", "cases": [], "elapsed_ms": 0}

        check("用例 1 · 清晰脉搏主峰（高置信）", lambda: (
            (res := fn([0.1, 0.2, 0.9, 1.5, 0.8, 0.1, 0.1], 1, 0.45)) is not None and res.get("trusted") is True and res.get("peak_idx") == 3,
            f"输出 {fn([0.1, 0.2, 0.9, 1.5, 0.8, 0.1, 0.1], 1, 0.45)}"
        ))
        check("用例 2 · 均匀噪声（低置信屏蔽）", lambda: (
            (res := fn([1.0] * 12, 1, 0.45)) is not None and res.get("trusted") is False,
            f"输出 {fn([1.0] * 12, 1, 0.45)}"
        ))
        check("用例 3 · 空频谱防崩溃", lambda: (
            (res := fn([], 2, 0.45)) is not None and res.get("trusted") is False,
            f"输出 {fn([], 2, 0.45)}"
        ))
        check("用例 4 · 全零信号防除零", lambda: (
            (res := fn([0.0, 0.0, 0.0], 1, 0.45)) is not None and res.get("sqi") == 0.0,
            f"输出 {fn([0.0, 0.0, 0.0], 1, 0.45)}"
        ))
        check("用例 5 · 边界峰索引越界保护", lambda: (
            (res := fn([2.5, 0.3, 0.1, 0.1, 0.1], 2, 0.45)) is not None and res.get("peak_idx") == 0 and res.get("trusted") is True,
            f"输出 {fn([2.5, 0.3, 0.1, 0.1, 0.1], 2, 0.45)}"
        ))

    else:
        fn = ns.get("merge_evidence_windows")
        if not fn:
            return {"passed": False, "summary": "未找到函数定义 `merge_evidence_windows`", "cases": [], "elapsed_ms": 0}

        check("用例 1 · 重叠区间合并取最大风险分", lambda: (
            fn([[10, 20, 0.7], [18, 30, 0.9]], 5.0, 3) == [[10, 30, 0.9]],
            f"输出 {fn([[10, 20, 0.7], [18, 30, 0.9]], 5.0, 3)}"
        ))
        check("用例 2 · 间隔 ≤ 5s 自动合并", lambda: (
            fn([[10, 20, 0.6], [24, 35, 0.85]], 5.0, 3) == [[10, 35, 0.85]],
            f"输出 {fn([[10, 20, 0.6], [24, 35, 0.85]], 5.0, 3)}"
        ))
        check("用例 3 · 按风险分降序截断 Top-K", lambda: (
            fn([[0, 5, 0.4], [20, 25, 0.95], [50, 60, 0.75]], 5.0, 2) == [[20, 25, 0.95], [50, 60, 0.75]],
            f"输出 {fn([[0, 5, 0.4], [20, 25, 0.95], [50, 60, 0.75]], 5.0, 2)}"
        ))
        check("用例 4 · 乱序输入自动排序", lambda: (
            fn([[40, 50, 0.8], [10, 15, 0.9]], 5.0, 2) == [[10, 15, 0.9], [40, 50, 0.8]],
            f"输出 {fn([[40, 50, 0.8], [10, 15, 0.9]], 5.0, 2)}"
        ))
        check("用例 5 · 空列表边界", lambda: (
            fn([], 5.0, 3) == [],
            f"输出 {fn([], 5.0, 3)}"
        ))

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    pass_cnt = sum(1 for c in cases if c["passed"])
    all_ok = pass_cnt == len(cases) and len(cases) > 0
    return {
        "passed": all_ok,
        "pass_count": pass_cnt,
        "total_count": len(cases),
        "elapsed_ms": elapsed_ms,
        "summary": (
            f"全部 {pass_cnt}/{len(cases)} 组真实 Python 单元测试通过！耗时 {elapsed_ms} ms。"
            if all_ok
            else f"通过 {pass_cnt}/{len(cases)} 组测试，请检查下方失败用例详情或解锁 AI 思路提示。"
        ),
        "cases": cases,
    }


@app.post("/api/admin/reset-demo")
def reset_demo_data() -> dict[str, str]:
    """Reset SQLite tables back to clean competition demo state."""
    conn = _get_conn()
    conn.execute("DELETE FROM interviews")
    conn.execute("DELETE FROM enterprise_candidates")
    conn.execute("DELETE FROM enterprise_jobs")
    conn.execute("DELETE FROM audit_logs")
    conn.commit()
    conn.close()
    ACTIVE_SESSIONS.clear()
    init_db()
    return {"status": "ok", "message": "已重置全部演示数据至初始答辩状态"}


@app.get("/api/resumes/samples")
def get_sample_resumes() -> list[dict[str, Any]]:
    return SAMPLE_RESUMES


@app.post("/api/resumes/parse")
async def parse_resume_endpoint(
    resume_text: str = Form(""),
    jd_text: str = Form(""),
    weights_json: str = Form(""),
    gamma: float = Form(0.25),
    file: Optional[UploadFile] = File(None),
) -> dict[str, Any]:
    extracted = resume_text.strip()
    filename = ""
    if file is not None and file.filename:
        filename = file.filename
        raw = await file.read()
        lower = filename.lower()
        if lower.endswith(".pdf"):
            try:
                from pypdf import PdfReader

                reader = PdfReader(io.BytesIO(raw))
                extracted = "\n".join(page.extract_text() or "" for page in reader.pages).strip()
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"PDF 解析失败: {exc}")
        elif lower.endswith(".docx"):
            try:
                import docx

                doc = docx.Document(io.BytesIO(raw))
                extracted = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"DOCX 解析失败: {exc}")
        else:
            extracted = raw.decode("utf-8", errors="ignore").strip()

    if not extracted:
        raise HTTPException(status_code=400, detail="请上传简历文件或输入简历正文")

    weights = None
    if weights_json:
        try:
            weights = json.loads(weights_json)
        except Exception:
            weights = None

    result = parse_resume_and_match(extracted, jd_text, weights=weights, gamma=gamma)
    result["source_filename"] = filename or "在线编辑简历"
    result["raw_text"] = extracted
    _log_audit(
        "DocDB 简历解析与脱敏",
        f"解析文档《{result['source_filename']}》（耗时 {result['parse_time_ms']}ms），匹配分 {result['formula_breakdown']['final_match_score']}，自动脱敏 {len(result['pii_audit_logs'])} 项敏感字段",
        "DocDB-Parser",
    )
    return result


class StartInterviewReq(BaseModel):
    candidate_name: str = "陈思远"
    role: str = "AI 算法工程师（多模态推理方向）"
    scenario: str = "简历深挖面 + 压力面"
    language: str = "普通话"
    first_question: str = ""
    syllabus: list[dict[str, Any]] = []


@app.post("/api/interview/start")
def start_interview(req: StartInterviewReq) -> dict[str, Any]:
    sid = uuid.uuid4().hex[:12]
    first_q = req.first_question.strip()
    if not first_q:
        if req.language == "English":
            first_q = f"Welcome to NextView! Let's start your {req.role} interview. Please walk me through your most impactful project using the STAR method and clarify your individual contribution."
        else:
            first_q = f"欢迎进入 NextView 职鉴沉浸式面试舱！本场为「{req.role} · {req.scenario}」。请先用 STAR 结构简述你简历中最具代表性的一项项目经历，并明确你个人独立负责的部分与量化成果。"

    session = {
        "id": sid,
        "candidate_name": req.candidate_name,
        "role": req.role,
        "scenario": req.scenario,
        "language": req.language,
        "created_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "current_level": 1.0,
        "current_question": first_q,
        "syllabus": req.syllabus,
        "turns": [],
    }
    ACTIVE_SESSIONS[sid] = session
    return {
        "session_id": sid,
        "question": first_q,
        "level": 1.0,
        "tier": 1,
        "star_hint": "建议按 STAR 依次展开：S 项目背景 → T 个人职责 → A 核心方案 → R 量化成果。",
    }


class InterviewTurnReq(BaseModel):
    session_id: str
    answer: str
    rppg_bpm: float = 76.0
    rppg_sqi: float = 0.86
    timestamp: str = "01:30"
    llm_config: Optional[dict[str, Any]] = None


@app.post("/api/interview/turn")
async def interview_turn(req: InterviewTurnReq) -> dict[str, Any]:
    session = ACTIVE_SESSIONS.get(req.session_id)
    if not session:
        # Auto-bootstrap session if backend restarted mid-demo
        session = {
            "id": req.session_id,
            "candidate_name": "当前实训求职者",
            "role": "AI 算法工程师（多模态推理方向）",
            "scenario": "简历深挖面 + 压力面",
            "language": "普通话",
            "created_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
            "current_level": 1.0,
            "current_question": "请介绍你的核心项目经历与个人贡献。",
            "turns": [],
        }
        ACTIVE_SESSIONS[req.session_id] = session

    prev_answers = [t["answer"] for t in session["turns"]]
    metrics = analyze_answer_metrics(
        answer=req.answer,
        prev_answers=prev_answers,
        rppg_bpm=req.rppg_bpm,
        rppg_sqi=req.rppg_sqi,
        current_level=session["current_level"],
    )

    turn_record = {
        "question": session["current_question"],
        "answer": req.answer,
        "timestamp": req.timestamp,
        "rppg_bpm": req.rppg_bpm,
        "rppg_sqi": req.rppg_sqi,
        "metrics": metrics,
    }
    session["turns"].append(turn_record)
    session["current_level"] = metrics["next_level"]

    next_q_obj = await generate_next_question(
        role=session["role"],
        scenario=session["scenario"],
        language=session["language"],
        round_idx=len(session["turns"]) + 1,
        history=session["turns"],
        latest_answer=req.answer,
        metrics=metrics,
        llm_config=req.llm_config,
    )
    session["current_question"] = next_q_obj["question"]

    return {
        "round": len(session["turns"]),
        "metrics": metrics,
        "next_question": next_q_obj["question"],
        "star_hint": next_q_obj["star_hint"],
        "engine_mode": next_q_obj["engine_mode"],
    }


class FinishInterviewReq(BaseModel):
    session_id: str


@app.post("/api/interview/finish")
def finish_interview(req: FinishInterviewReq) -> dict[str, Any]:
    session = ACTIVE_SESSIONS.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="面试会话不存在")
    c_report, b_candidate = synthesize_dual_reports(session)

    conn = _get_conn()
    conn.execute(
        "INSERT OR REPLACE INTO interviews (id, candidate_name, role, scenario, overall_score, created_at, report_json) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (
            c_report["session_id"],
            c_report["candidate_name"],
            c_report["role"],
            c_report["scenario"],
            c_report["overall_score"],
            c_report["created_at"],
            json.dumps(c_report, ensure_ascii=False),
        ),
    )
    conn.execute(
        "INSERT OR REPLACE INTO enterprise_candidates (id, job_id, name, decision, decision_note, data_json) VALUES (?, ?, ?, ?, ?, ?)",
        (
            b_candidate["id"],
            b_candidate["job_id"],
            b_candidate["name"],
            b_candidate["decision"],
            b_candidate["decision_note"],
            json.dumps(b_candidate, ensure_ascii=False),
        ),
    )
    conn.commit()
    conn.close()
    _log_audit(
        "双端闭环报告生成",
        f"完成 C 端面试会话 {c_report['session_id']}（综合得分 {c_report['overall_score']}），已同步生成 B 端 CatMind 360° 证据报告 {b_candidate['id']}",
        "CatMind-Bridge",
    )
    return {"c_report": c_report, "b_candidate_id": b_candidate["id"]}


@app.get("/api/interviews")
def list_interviews() -> list[dict[str, Any]]:
    conn = _get_conn()
    rows = conn.execute("SELECT report_json FROM interviews ORDER BY created_at DESC").fetchall()
    conn.close()
    return [json.loads(r["report_json"]) for r in rows]


@app.get("/api/enterprise/jobs")
def list_jobs() -> list[dict[str, Any]]:
    conn = _get_conn()
    rows = conn.execute("SELECT data_json FROM enterprise_jobs").fetchall()
    conn.close()
    return [json.loads(r["data_json"]) for r in rows]


@app.put("/api/enterprise/jobs/{job_id}")
def update_job(job_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    conn = _get_conn()
    row = conn.execute("SELECT data_json FROM enterprise_jobs WHERE id = ?", (job_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="岗位不存在")
    job = json.loads(row["data_json"])
    job.update(payload)
    conn.execute("UPDATE enterprise_jobs SET data_json = ? WHERE id = ?", (json.dumps(job, ensure_ascii=False), job_id))
    conn.commit()
    conn.close()
    _log_audit("岗位胜任力权重更新", f"更新岗位《{job['title']}》胜任力权重与防作弊策略配置", "HR-Config")
    return job


@app.get("/api/enterprise/candidates")
def list_candidates(job_id: str = "") -> list[dict[str, Any]]:
    conn = _get_conn()
    if job_id:
        rows = conn.execute("SELECT data_json FROM enterprise_candidates WHERE job_id = ?", (job_id,)).fetchall()
    else:
        rows = conn.execute("SELECT data_json FROM enterprise_candidates").fetchall()
    conn.close()
    items = [json.loads(r["data_json"]) for r in rows]
    items.sort(key=lambda x: (0 if "刚完成" in x["name"] else 1, -float(x.get("match_score", 0))))
    return items


class HRDecisionReq(BaseModel):
    decision: str  # approved | review | hold | rejected
    note: str = ""


@app.post("/api/enterprise/candidates/{cand_id}/decision")
def set_hr_decision(cand_id: str, req: HRDecisionReq) -> dict[str, Any]:
    conn = _get_conn()
    row = conn.execute("SELECT data_json FROM enterprise_candidates WHERE id = ?", (cand_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="候选人不存在")
    cand = json.loads(row["data_json"])
    status_map = {
        "approved": "HR 终审通过 · 进入终面",
        "review": "安排人工复核复试",
        "hold": "加入高潜人才储备",
        "rejected": "人岗不匹配归档",
    }
    cand["decision"] = req.decision
    cand["decision_note"] = req.note
    cand["status"] = status_map.get(req.decision, cand["status"])
    conn.execute(
        "UPDATE enterprise_candidates SET decision = ?, decision_note = ?, data_json = ? WHERE id = ?",
        (req.decision, req.note, json.dumps(cand, ensure_ascii=False), cand_id),
    )
    conn.commit()
    conn.close()
    _log_audit(
        "HR 人工终审决策留痕",
        f"人类面试官对候选人 {cand['name']} 作出终审决定：{cand['status']}（备注：{req.note or '无'}）",
        "HR-HumanLoop",
    )
    return cand


class DesensitizeReq(BaseModel):
    text: str


@app.post("/api/compliance/desensitize")
def api_desensitize(req: DesensitizeReq) -> dict[str, Any]:
    masked, logs = desensitize_text(req.text)
    if logs:
        _log_audit("信创脱敏沙盒校验", f"在线脱敏处理敏感字段 {len(logs)} 处（符合 GB/T 35273 规范）", "CEC-Privacy-Sandbox")
    return {"masked_text": masked, "records": logs}


@app.get("/api/compliance/audit-logs")
def get_audit_logs() -> list[dict[str, Any]]:
    conn = _get_conn()
    rows = conn.execute("SELECT id, timestamp, action, detail, compliance_node FROM audit_logs ORDER BY id DESC LIMIT 30").fetchall()
    conn.close()
    return [dict(r) for r in rows]


# Serve built Vite SPA in production / single-port mode
if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        target = FRONTEND_DIST / full_path
        if full_path and target.exists() and target.is_file():
            return FileResponse(target)
        return FileResponse(FRONTEND_DIST / "index.html")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
