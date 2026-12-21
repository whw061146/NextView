import { useEffect, useState } from 'react';
import { CheckCircle2, Code2, Lightbulb, Play, Sparkles, XCircle } from 'lucide-react';
import { api } from '../../api';
import type { CodingProblem } from '../../types';

interface RunResult {
  passed: boolean;
  pass_count: number;
  total_count: number;
  elapsed_ms: number;
  summary: string;
  cases: { name: string; passed: boolean; detail: string }[];
}

export function CodingAssistant() {
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [active, setActive] = useState<CodingProblem | null>(null);
  const [code, setCode] = useState('');
  const [revealedHints, setRevealedHints] = useState(1);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);

  useEffect(() => {
    api.getCodingProblems().then((list) => {
      setProblems(list);
      if (list.length > 0) {
        setActive(list[0]);
        setCode(list[0].starter_code);
      }
    });
  }, []);

  const selectProblem = (p: CodingProblem) => {
    setActive(p);
    setCode(p.starter_code);
    setRevealedHints(1);
    setShowSolution(false);
    setRunResult(null);
  };

  const handleRunCheck = async () => {
    if (!active || running) return;
    setRunning(true);
    try {
      const res = await api.runCode(active.id, code);
      setRunResult(res);
    } catch (err: any) {
      setRunResult({
        passed: false,
        pass_count: 0,
        total_count: 5,
        elapsed_ms: 0,
        summary: `判题服务调用失败：${err.message}`,
        cases: [],
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="nc-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <span className="rounded bg-[#EBFBF5] px-2 py-0.5 text-[11px] font-bold text-[#009E68]">
            牛客风在线判题 · 真实 Python 沙盒执行
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-[#222222]">
            AI 笔试刷题助手 · 实时单元测试与分步思路引导
          </h2>
          <p className="text-xs text-[#666666]">
            覆盖 vLLM 显存块调度、rPPG 频谱门控、VideoMiner 长视频区间合并等真实高频工程笔试题，后端实时运行 5 组单元测试。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {problems.map((p) => (
            <button
              key={p.id}
              onClick={() => selectProblem(p)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active?.id === p.id
                  ? 'border-[#00B578] bg-[#EBFBF5] text-[#009E68]'
                  : 'border-[#EBEFF4] bg-white text-[#555555] hover:border-[#00B578]'
              }`}
            >
              {p.title.slice(0, 15)}…
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Problem + AI Hints */}
          <div className="space-y-4 lg:col-span-5">
            <div className="nc-card p-5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#EBFBF5] px-2 py-0.5 text-[11px] font-bold text-[#009E68]">
                  {active.tag}
                </span>
                <span className="text-xs font-semibold text-[#FF8A2B]">
                  {active.difficulty} · 通过率 {active.acceptance}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-extrabold text-[#222222]">{active.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#555555]">{active.description}</p>
            </div>

            <div className="rounded-xl border border-[#9EE7CE] bg-[#EBFBF5]/55 p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#065F46]">
                  <Lightbulb className="h-4 w-4 text-[#F59E0B]" />
                  AI 渐进式解题思路拆解
                </span>
                {revealedHints < active.hints.length && (
                  <button
                    onClick={() => setRevealedHints((h) => h + 1)}
                    className="rounded-full bg-[#00B578] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#009E68]"
                  >
                    解锁下一步 ({revealedHints}/{active.hints.length})
                  </button>
                )}
              </div>
              <div className="mt-3 space-y-2">
                {active.hints.slice(0, revealedHints).map((h, i) => (
                  <div key={i} className="rounded-xl bg-white p-3 text-xs leading-relaxed text-[#333333] ring-1 ring-[#EBEFF4]">
                    {h}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#9EE7CE]/60 pt-3">
                <span className="text-[11px] font-medium text-[#555555]">{active.complexity}</span>
                <button
                  onClick={() => {
                    const next = !showSolution;
                    setShowSolution(next);
                    setCode(next ? active.reference_solution : active.starter_code);
                    setRunResult(null);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#009E68] hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{showSolution ? '恢复初始模板' : '一键载入参考代码'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Code Editor + Real Unit Test Output */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#141A23] text-slate-100 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#1B2432] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Code2 className="h-4 w-4 text-[#32CA99]" />
                <span>solution.py · Python 3 真实判题沙盒</span>
              </div>
              <button
                onClick={handleRunCheck}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00B578] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#009E68] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{running ? '沙盒执行中...' : '运行边界测试'}</span>
              </button>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="min-h-[300px] flex-1 resize-none bg-[#141A23] p-4 font-mono text-xs leading-relaxed text-[#6EE7B7] outline-none"
            />
            {runResult && (
              <div className="border-t border-slate-800 bg-[#1B2432] p-4 text-xs">
                <div
                  className={`flex items-center justify-between font-bold ${
                    runResult.passed ? 'text-[#32CA99]' : 'text-amber-300'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {runResult.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {runResult.summary}
                  </span>
                </div>
                {runResult.cases.length > 0 && (
                  <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    {runResult.cases.map((c, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] ${
                          c.passed
                            ? 'bg-emerald-950/60 text-emerald-200 ring-1 ring-emerald-700/50'
                            : 'bg-rose-950/60 text-rose-200 ring-1 ring-rose-700/50'
                        }`}
                      >
                        <div className="font-bold">
                          {c.passed ? '✓' : '✗'} {c.name}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] opacity-80">{c.detail}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
