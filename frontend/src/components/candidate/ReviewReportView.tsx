import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { EChart } from '../EChart';
import type { CReviewReport, InterviewLaunchContext } from '../../types';

interface ReviewReportViewProps {
  reports: CReviewReport[];
  selectedReport: CReviewReport | null;
  onSelectReport: (rep: CReviewReport) => void;
  onRetrain: (ctx: InterviewLaunchContext) => void;
  onOpenBEndReport: () => void;
}

export function ReviewReportView({
  reports,
  selectedReport,
  onSelectReport,
  onRetrain,
  onOpenBEndReport,
}: ReviewReportViewProps) {
  const report = selectedReport || reports[0] || null;
  const [activeRound, setActiveRound] = useState(1);

  const vmmmuOption = useMemo(() => {
    if (!report) return {};
    return {
      tooltip: {},
      radar: {
        radius: '55%',
        center: ['50%', '52%'],
        indicator: [
          { name: '感知\nPerception', max: 100 },
          { name: '理解\nComprehension', max: 100 },
          { name: '迁移\nAdaptation', max: 100 },
          { name: 'STAR\n完备度', max: 100 },
          { name: '一致性\n可信度', max: 100 },
        ],
        axisName: { color: '#475569', fontSize: 10.5, fontWeight: 600, lineHeight: 14 },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [
                report.video_mmmu.perception,
                report.video_mmmu.comprehension,
                report.video_mmmu.adaptation,
                Math.round(
                  (report.star_coverage.S +
                    report.star_coverage.T +
                    report.star_coverage.A +
                    report.star_coverage.R) /
                    4
                ),
                Math.round(
                  (report.turn_reviews.reduce((a, b) => a + b.c_cons, 0) /
                    Math.max(1, report.turn_reviews.length)) *
                    100
                ),
              ],
              name: '本场实测表现',
              areaStyle: { color: 'rgba(0, 181, 120, 0.22)' },
              lineStyle: { color: '#00B578', width: 2 },
              itemStyle: { color: '#00B578' },
            },
          ],
        },
      ],
    };
  }, [report]);

  const highlightFillers = (text: string) => {
    const parts = text.split(/(呃|啊|那个|就是|然后|嗯)/g);
    return parts.map((p, idx) =>
      /^(呃|啊|那个|就是|然后|嗯)$/.test(p) ? (
        <mark key={idx} className="rounded bg-amber-200 px-1 font-bold text-amber-900">
          {p}
        </mark>
      ) : (
        <span key={idx}>{p}</span>
      )
    );
  };

  if (!report) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
        暂无复盘记录，请先在「AI 模拟面试舱」完成一场练习。
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Report Selector + Cross-End Bridge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
              Step 4-5 · 问题级精细复盘 & 弱项再练
            </span>
            <select
              value={report.session_id}
              onChange={(e) => {
                const found = reports.find((r) => r.session_id === e.target.value);
                if (found) onSelectReport(found);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              {reports.map((r) => (
                <option key={r.session_id} value={r.session_id}>
                  {r.created_at} · {r.role}（{r.overall_score}分）
                </option>
              ))}
            </select>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            {report.candidate_name} · {report.role} 逐题复盘报告
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const md = [
                `# NextView 职鉴 · STAR 逐题复盘报告`,
                `- 候选人：${report.candidate_name}`,
                `- 目标岗位：${report.role}（${report.scenario}）`,
                `- 综合评分：${report.overall_score} 分 | 填充词：${report.total_fillers} 次 | 均心率：${report.avg_bpm} BPM (SQI ${report.avg_sqi})`,
                `- Video-MMMU 三阶段：感知 ${report.video_mmmu.perception} / 理解 ${report.video_mmmu.comprehension} / 迁移 ${report.video_mmmu.adaptation}`,
                ``,
                `## 逐题复盘与 AI 改写`,
                ...report.turn_reviews.map(
                  (tr) =>
                    `### Round ${tr.round} (${tr.tier} · ${tr.score}分)\n- 题目：${tr.question}\n- 原话：${tr.answer}\n- 诊断：${tr.coaching_tip}\n- AI 示范：${tr.ai_rewrite}\n`
                ),
              ].join('\n');
              const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `NextView-复盘报告-${report.session_id}.md`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EBEFF4] bg-white px-3.5 py-2 text-xs font-bold text-[#444444] hover:border-[#00B578] hover:text-[#00B578]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出 Markdown 复盘</span>
          </button>
          <button
            onClick={onOpenBEndReport}
            className="inline-flex items-center gap-2 rounded-full bg-[#00B578] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68]"
          >
            <Building2 className="h-4 w-4" />
            <span>切换企业 HR 视角查看本场 CatMind 360° 报告</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Top KPI + Video-MMMU Radar + Playback */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
              <div className="text-xs font-semibold text-blue-700">综合表现评分</div>
              <div className="mt-1 text-3xl font-extrabold text-blue-700">{report.overall_score}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">满分 100 · {report.scenario}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-600">语音填充词与心率</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {report.total_fillers} <span className="text-xs font-medium text-slate-400">次填充词</span>
              </div>
              <div className="mt-0.5 text-[11px] text-teal-700">
                均心率 {report.avg_bpm} BPM · SQI {report.avg_sqi}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-xs font-bold text-slate-900">Video-MMMU 三阶段能力雷达</h3>
            <EChart option={vmmmuOption} className="h-56 w-full" />
          </div>
        </div>

        {/* Recorded Video or Timeline Replay */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Play className="h-4 w-4 text-blue-600" />
                面试录制回放与关键事件打点时间轴
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                {report.local_video_url ? '真实录制原片就绪' : '结构化同步回放模式'}
              </span>
            </div>

            {report.local_video_url ? (
              <video
                src={report.local_video_url}
                controls
                className="mt-3 aspect-video w-full rounded-xl bg-slate-950 object-cover"
              />
            ) : (
              <div className="mt-3 rounded-xl bg-slate-900 p-5 text-white">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>时间轴定位 · Round {activeRound}</span>
                  <span className="font-mono text-teal-400">
                    {report.turn_reviews[activeRound - 1]?.timestamp || '00:42'}
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-blue-200">
                  Q：{report.turn_reviews[activeRound - 1]?.question}
                </p>
                <p className="mt-2 rounded-lg bg-white/10 p-3 text-xs leading-relaxed text-slate-100">
                  {report.turn_reviews[activeRound - 1]?.answer}
                </p>
              </div>
            )}

            {/* Interactive Timeline Markers */}
            <div className="mt-4">
              <div className="mb-2 text-[11px] font-semibold text-slate-500">点击时间轴打点快速定位复盘片段：</div>
              <div className="flex flex-wrap gap-2">
                {report.turn_reviews.map((tr) => (
                  <button
                    key={tr.round}
                    onClick={() => setActiveRound(tr.round)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                      activeRound === tr.round
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-mono text-[10px] font-bold">
                      {tr.timestamp} · {tr.tier} · {tr.score}分
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      {tr.c_cons < 0.55
                        ? '⚠️ 待核实细节'
                        : Object.keys(tr.filler_hits).length > 0
                        ? '🟠 含口头填充词'
                        : '🟢 STAR 高光'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STAR Element Coverage Bars */}
          <div className="mt-4 grid grid-cols-4 gap-2 border-t border-slate-100 pt-4">
            {(['S', 'T', 'A', 'R'] as const).map((k) => {
              const nameMap = { S: 'S 项目背景', T: 'T 个人职责', A: 'A 行动方案', R: 'R 量化成果' };
              const val = report.star_coverage[k];
              return (
                <div key={k} className="rounded-xl bg-slate-50 p-2.5 text-center">
                  <div className="text-[10px] font-semibold text-slate-500">{nameMap[k]}</div>
                  <div className={`mt-0.5 font-mono text-base font-extrabold ${val >= 80 ? 'text-teal-700' : 'text-amber-600'}`}>
                    {val}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Question-by-Question STAR Audit & AI Rewrites */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900">逐题精细复盘与 AI 高分改写示范</h3>
        {report.turn_reviews.map((tr) => (
          <div key={tr.round} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                  Round {tr.round} · {tr.tier}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  时间点 {tr.timestamp} · 心率 {tr.rppg_bpm} BPM (SQI {tr.rppg_sqi})
                </span>
              </div>
              <div className="flex items-center gap-2">
                {tr.c_cons < 0.55 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    <AlertTriangle className="h-3 w-3" /> 一致性偏低 C={tr.c_cons}
                  </span>
                )}
                <span className="rounded-full bg-blue-50 px-3 py-0.5 font-mono text-xs font-extrabold text-blue-700">
                  得分 {tr.score}
                </span>
              </div>
            </div>

            <p className="mt-3 text-sm font-bold text-slate-900">Q：{tr.question}</p>

            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-bold text-slate-800">你的原话转写（琥珀高亮为填充词）</span>
                  {tr.missing_star.length > 0 ? (
                    <span className="text-[10px] font-bold text-amber-700">缺失：{tr.missing_star.join(' / ')}</span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-teal-700">
                      <CheckCircle2 className="h-3 w-3" /> STAR 完备
                    </span>
                  )}
                </div>
                <p>{highlightFillers(tr.answer)}</p>
                <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] font-medium text-blue-700">
                  AI 诊断：{tr.coaching_tip}
                </p>
              </div>

              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs leading-relaxed text-teal-950">
                <div className="mb-1.5 flex items-center gap-1.5 font-bold text-teal-800">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  <span>AI 高分 STAR 示范改写</span>
                </div>
                <p>{tr.ai_rewrite}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Step 5: Weak-Point Retraining Plan */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/70 via-white to-blue-50/70 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
              Step 5 · 弱项定向再练闭环
            </span>
            <h3 className="mt-1 text-base font-extrabold text-slate-900">专属薄弱能力项定制题单</h3>
            <p className="text-xs text-slate-600">{report.estimated_gain_note}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {report.weak_drills.map((d, i) => (
            <div key={i} className="flex flex-col justify-between rounded-xl border border-indigo-100 bg-white p-4">
              <div>
                <div className="text-xs font-extrabold text-indigo-700">薄弱项 #{i + 1} · {d.dim}</div>
                <p className="mt-1 text-xs text-slate-600">{d.tip}</p>
                <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs font-semibold text-slate-800">
                  定向再练题：{d.drill_q}
                </p>
              </div>
              <button
                onClick={() =>
                  onRetrain({
                    role: report.role,
                    scenario: `弱项再练 · ${d.dim}`,
                    language: report.language,
                    firstQuestion: d.drill_q,
                  })
                }
                className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>立即针对此薄弱项再练</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
