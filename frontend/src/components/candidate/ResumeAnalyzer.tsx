import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api';
import type { InterviewLaunchContext, ResumeParseResult, SampleResume } from '../../types';

interface ResumeAnalyzerProps {
  onLaunchInterview: (ctx: InterviewLaunchContext) => void;
}

export function ResumeAnalyzer({ onLaunchInterview }: ResumeAnalyzerProps) {
  const [samples, setSamples] = useState<SampleResume[]>([]);
  const [activeSampleId, setActiveSampleId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [roleTitle, setRoleTitle] = useState('AI 算法工程师（多模态推理方向）');
  const [file, setFile] = useState<File | null>(null);
  const [gamma, setGamma] = useState(0.25);
  const [weights, setWeights] = useState([
    { key: 'tech_depth', label: '技术与专业深度', weight: 0.28 },
    { key: 'project_truth', label: '职责边界与项目真实度', weight: 0.24 },
    { key: 'quant_result', label: '量化产出完备度', weight: 0.20 },
    { key: 'domain_fit', label: '业务场景契合度', weight: 0.16 },
    { key: 'comm_lang', label: '表达与语言能力', weight: 0.12 },
  ]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResumeParseResult | null>(null);
  const [showDesensitized, setShowDesensitized] = useState(true);

  useEffect(() => {
    api.getSampleResumes().then((list) => {
      setSamples(list);
      if (list.length > 0) {
        const first = list[0];
        setActiveSampleId(first.id);
        setResumeText(first.raw_text);
        setJdText(first.jd_text);
        setRoleTitle(first.target_role);
        runParse(first.raw_text, first.jd_text, null);
      }
    });
  }, []);

  const runParse = async (
    rText = resumeText,
    jText = jdText,
    upFile: File | null = file,
    customWeights = weights,
    customGamma = gamma
  ) => {
    if (!rText.trim() && !upFile) return;
    setLoading(true);
    try {
      const res = await api.parseResume({
        resumeText: rText,
        jdText: jText,
        weights: customWeights,
        gamma: customGamma,
        file: upFile,
      });
      setResult(res);
      if (upFile && res.raw_text) {
        setResumeText(res.raw_text);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectSample = (s: SampleResume) => {
    setActiveSampleId(s.id);
    setFile(null);
    setResumeText(s.raw_text);
    setJdText(s.jd_text);
    setRoleTitle(s.target_role);
    runParse(s.raw_text, s.jd_text, null);
  };

  const blockTone = (sec: string) => {
    if (sec.includes('教育')) return 'border-blue-300 bg-blue-50/50 text-blue-800';
    if (sec.includes('经历')) return 'border-teal-300 bg-teal-50/50 text-teal-800';
    if (sec.includes('技能')) return 'border-indigo-300 bg-indigo-50/50 text-indigo-800';
    return 'border-slate-300 bg-slate-50 text-slate-700';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
              VLDB DocDB 视觉解析引擎
            </span>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
              Formula (3-1) S_match(R, J)
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            Step 1 · 非结构化简历解析与岗位胜任力图谱对齐
          </h2>
          <p className="text-xs text-slate-500">
            支持真实 PDF / Word 简历上传与视觉版面区块切分，自动执行敏感信息脱敏、公式化人岗匹配并定位薄弱考纲节点。
          </p>
        </div>
        {result && (
          <button
            onClick={() =>
              onLaunchInterview({
                role: roleTitle,
                scenario: '简历深挖面 + 压力面',
                language: '普通话',
                firstQuestion: result.syllabus[0]?.question,
                syllabus: result.syllabus,
                candidateName: resumeText.match(/姓名[：:]\s*([^\s|]+)/)?.[1] || '当前求职者',
              })
            }
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#00B578] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68]"
          >
            <Sparkles className="h-4 w-4" />
            <span>携此定制考纲开启模拟面试</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Sample Switcher + File Upload */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">快速载入样例简历：</span>
        {samples.map((s) => (
          <button
            key={s.id}
            onClick={() => selectSample(s)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              activeSampleId === s.id
                ? 'border-[#00B578] bg-[#EBFBF5] text-[#009E68]'
                : 'border-[#EBEFF4] bg-white text-[#555555] hover:border-[#00B578]'
            }`}
          >
            {s.label}
          </button>
        ))}

        <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-blue-400 bg-blue-50/50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50">
          <FileUp className="h-3.5 w-3.5" />
          <span>{file ? `已选择: ${file.name}` : '上传真实 PDF / DOCX 简历'}</span>
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              setFile(f);
              setActiveSampleId('');
              if (f) runParse('', jdText, f);
            }}
          />
        </label>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Input + DocDB Block Visualization */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <FileText className="h-3.5 w-3.5 text-blue-600" />
                简历原文 & 隐私脱敏切换
              </span>
              <button
                onClick={() => setShowDesensitized((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  showDesensitized
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {showDesensitized ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                <span>{showDesensitized ? '已脱敏视图 (GB/T 35273)' : '查看原始字段'}</span>
              </button>
            </div>

            {showDesensitized && result ? (
              <pre className="h-52 overflow-auto whitespace-pre-wrap rounded-xl border border-emerald-200/80 bg-emerald-50/25 p-3 font-sans text-xs leading-relaxed text-slate-700">
                {result.desensitized_preview}
              </pre>
            ) : (
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={9}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
              />
            )}

            <div className="mt-3">
              <label className="mb-1 block text-xs font-bold text-slate-800">目标岗位 JD 描述</label>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>图谱硬技能调节系数 γ =</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.5}
                  step={0.05}
                  value={gamma}
                  onChange={(e) => setGamma(Number(e.target.value))}
                  className="w-20 accent-blue-600"
                />
                <span className="font-mono font-bold text-blue-700">{gamma.toFixed(2)}</span>
              </div>
              <button
                onClick={() => runParse(resumeText, jdText, file, weights, gamma)}
                disabled={loading}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {loading ? 'DocDB 解析计算中...' : '重新执行 DocDB 解析对齐'}
              </button>
            </div>
          </div>

          {/* DocDB Visual Block Segmentation */}
          {result && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Layers className="h-3.5 w-3.5 text-teal-600" />
                  <span>DocDB 视觉版面区块分割与语义树</span>
                </div>
                <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-bold text-teal-700">
                  耗时 {result.parse_time_ms} ms
                </span>
              </div>
              <div className="space-y-2">
                {result.blocks.map((b, i) => (
                  <div key={i} className={`rounded-xl border-l-4 border p-2.5 text-xs ${blockTone(b.section)}`}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-bold">区块 #{i + 1} · {b.section}</span>
                      <span className="font-mono text-[10px] opacity-75">Layout Block</span>
                    </div>
                    <p className="line-clamp-3 text-[11px] leading-relaxed text-slate-600">{b.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Formula (3-1) Score, Entity Extraction, Weak Nodes & Tailored Syllabus */}
        <div className="space-y-4 lg:col-span-7">
          {result && (
            <>
              {/* Score & Formula Card */}
              <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-white to-blue-50/50 p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-bold text-blue-700">人岗语义与技能图谱联合匹配分 · Formula (3-1)</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-500">
                      S_match(R,J) = Σ ω_k · cos(e_R,k, e_J,k) + γ · |V_R ∩ V_J| / |V_J|
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
                        语义加权项：<strong className="font-mono text-blue-700">{result.formula_breakdown.weighted_semantic}</strong>
                      </span>
                      <span className="rounded-lg bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
                        技能图谱覆盖：<strong className="font-mono text-teal-700">
                          {result.formula_breakdown.skill_overlap_count}/{result.formula_breakdown.jd_skill_total} ({Math.round(result.formula_breakdown.skill_coverage * 100)}%)
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        已脱敏 {result.pii_audit_logs.length} 项 PII
                      </span>
                    </div>
                  </div>
                  <div className="flex h-22 w-22 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B578] to-[#32CA99] text-white shadow-md shadow-[#00B578]/25">
                    <span className="text-2xl font-extrabold">{result.formula_breakdown.final_match_score}</span>
                    <span className="text-[10px] text-emerald-50">人岗匹配度</span>
                  </div>
                </div>

                {/* Per-dimension interactive weights & bars */}
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {result.dimension_scores.map((d, idx) => (
                    <div key={d.key} className="rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{d.label}</span>
                        <span className="font-mono font-bold text-blue-700">{d.score_100}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            d.status === 'strong'
                              ? 'bg-teal-500'
                              : d.status === 'medium'
                              ? 'bg-blue-500'
                              : 'bg-amber-500'
                          }`}
                          style={{ width: `${d.score_100}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                        <span>权重 ω_{idx + 1} = {d.weight}</span>
                        <input
                          type="range"
                          min={0.05}
                          max={0.5}
                          step={0.05}
                          value={weights[idx]?.weight ?? d.weight}
                          onChange={(e) => {
                            const next = weights.map((w, j) =>
                              j === idx ? { ...w, weight: Number(e.target.value) } : w
                            );
                            setWeights(next);
                          }}
                          className="w-20 accent-teal-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Skill overlap pills */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[11px] font-semibold text-slate-500">命中硬技能 V_R ∩ V_J：</span>
                  {result.formula_breakdown.matched_skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {s}
                    </span>
                  ))}
                  {result.formula_breakdown.missing_skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-300"
                    >
                      <AlertTriangle className="h-3 w-3" /> 缺口：{s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Weak Competency Nodes + Tailored Syllabus */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-amber-200/90 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    简历未充分佐证 · 薄弱胜任力优先追问节点
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {result.weak_nodes.map((w, i) => (
                      <div key={i} className="rounded-xl bg-amber-50/60 p-3 text-xs">
                        <div className="font-bold text-slate-900">节点：{w.node}</div>
                        <p className="mt-1 text-[11px] text-slate-600">{w.reason}</p>
                        <p className="mt-1 text-[11px] font-semibold text-amber-800">→ {w.probe_strategy}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Sparkles className="h-4 w-4 text-blue-600" />
                    自动生成的本场 MIR 定制考纲（4 轮递进）
                  </h3>
                  <div className="mt-3 space-y-2">
                    {result.syllabus.map((item) => (
                      <div key={item.round} className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-blue-700">Round {item.round} · {item.tier}</span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{item.question}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
