import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  HeartPulse,
  Info,
  MessageSquareQuote,
  Scale,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { api } from '../../api';
import { EChart } from '../EChart';
import type { EnterpriseCandidate, EvidenceClip } from '../../types';

interface CatMindReportViewProps {
  candidates: EnterpriseCandidate[];
  selectedCandidate: EnterpriseCandidate | null;
  onSelectCandidate: (cand: EnterpriseCandidate) => void;
  onCandidateUpdated: (cand: EnterpriseCandidate) => void;
}

export function CatMindReportView({
  candidates,
  selectedCandidate,
  onSelectCandidate,
  onCandidateUpdated,
}: CatMindReportViewProps) {
  const cand = selectedCandidate || candidates[0] || null;
  const [selectedClipId, setSelectedClipId] = useState<string>('');
  const [note, setNote] = useState('');
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionToast, setDecisionToast] = useState<string | null>(null);

  const activeClip: EvidenceClip | null = useMemo(() => {
    if (!cand || cand.evidence_clips.length === 0) return null;
    return cand.evidence_clips.find((c) => c.id === selectedClipId) || cand.evidence_clips[0];
  }, [cand, selectedClipId]);

  // 4-Stream Synchronized Cross-Modal Consistency Timeline (ECharts)
  const timelineOption = useMemo(() => {
    if (!cand) return {};
    const tl = cand.timeline;
    const lowConsistencyAreas: any[] = [];
    tl.consistency.forEach((val, idx) => {
      if (val < 0.55 && idx < tl.timestamps.length - 1) {
        lowConsistencyAreas.push([
          { xAxis: tl.timestamps[Math.max(0, idx - 1)], itemStyle: { color: 'rgba(245, 158, 11, 0.18)' } },
          { xAxis: tl.timestamps[Math.min(tl.timestamps.length - 1, idx + 1)] },
        ]);
      }
    });

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
      },
      legend: {
        top: 0,
        itemGap: 12,
        textStyle: { fontSize: 11, color: '#475569' },
      },
      grid: { top: 68, left: 52, right: 54, bottom: 30 },
      xAxis: {
        type: 'category',
        data: tl.timestamps,
        axisLabel: { color: '#64748B', fontSize: 11 },
      },
      yAxis: [
        {
          type: 'value',
          name: '一致性 / 异常度 (0-1)',
          min: 0,
          max: 1,
          nameTextStyle: { fontSize: 10, color: '#64748B' },
          axisLabel: { color: '#64748B', fontSize: 10 },
          splitLine: { lineStyle: { color: '#E2E8F0', type: 'dashed' } },
        },
        {
          type: 'value',
          name: 'rPPG 心率 (BPM)',
          min: 55,
          max: 120,
          nameTextStyle: { fontSize: 10, color: '#E11D48' },
          axisLabel: { color: '#E11D48', fontSize: 10 },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '综合一致性 C_cons(u)',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          lineStyle: { color: '#2563EB', width: 3 },
          itemStyle: { color: '#2563EB' },
          areaStyle: { color: 'rgba(37, 99, 235, 0.08)' },
          markArea: { silent: true, data: lowConsistencyAreas },
          markLine: {
            silent: true,
            lineStyle: { color: '#D97706', type: 'dashed', width: 1.5 },
            label: { position: 'insideEndTop', formatter: '核验门限 0.55', fontSize: 10, color: '#B45309' },
            data: [{ yAxis: 0.55 }],
          },
          data: tl.consistency,
        },
        {
          name: '文本语义一致性 Sim_sem',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#0D9488', width: 1.8 },
          data: tl.text_semantic,
        },
        {
          name: '面部微运动/视线偏移 D_KL',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { color: '#D97706', width: 1.8, type: 'dotted' },
          data: tl.micro_motion,
        },
        {
          name: 'rPPG 心率 (BPM)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbolSize: 5,
          lineStyle: { color: '#E11D48', width: 2, type: 'dashed' },
          itemStyle: {
            color: (p: any) => (tl.sqi[p.dataIndex] < 0.45 ? '#94A3B8' : '#E11D48'),
          },
          data: tl.rppg_bpm,
        },
      ],
    };
  }, [cand]);

  const radarOption = useMemo(() => {
    if (!cand) return {};
    return {
      tooltip: {},
      radar: {
        radius: '66%',
        indicator: cand.radar.map((r) => ({ name: r.name, max: 100 })),
        axisName: { color: '#334155', fontSize: 11, fontWeight: 600 },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: cand.radar.map((r) => r.score),
              name: 'CatMind 360° 评估',
              areaStyle: { color: 'rgba(13, 148, 136, 0.22)' },
              lineStyle: { color: '#0D9488', width: 2.5 },
              itemStyle: { color: '#0D9488' },
            },
          ],
        },
      ],
    };
  }, [cand]);

  const submitDecision = async (decision: string) => {
    if (!cand || savingDecision) return;
    setSavingDecision(true);
    try {
      const updated = await api.setCandidateDecision(cand.id, decision, note || cand.decision_note);
      onCandidateUpdated(updated);
      setDecisionToast(`已记录 HR 人工终审决策：「${updated.status}」，同步写入合规审计日志。`);
      setTimeout(() => setDecisionToast(null), 3200);
    } finally {
      setSavingDecision(false);
    }
  };

  if (!cand) return null;

  return (
    <div className="space-y-5">
      {/* Candidate Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-bold text-slate-500">切换复核候选人：</span>
          {candidates.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                onSelectCandidate(c);
                setSelectedClipId('');
                setNote(c.decision_note || '');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                cand.id === c.id
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300'
              }`}
            >
              <span>{c.name}</span>
              {c.consistency_status.includes('待核实') && (
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              )}
              <span className="font-mono text-[10px] opacity-75">{c.overall_score}分</span>
            </button>
          ))}
        </div>
      </div>

      {/* Human-in-the-Loop Ethical Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/90 to-teal-50/70 px-4 py-3 text-xs text-slate-800">
        <Scale className="mt-0.5 h-4.5 w-4.5 shrink-0 text-blue-700" />
        <div>
          <span className="font-extrabold text-blue-900">以人为本招聘伦理护栏（IEEE JSAC 合规策略已激活）：</span>
          <span>
            rPPG 非接触心率、面部微运动与跨模态一致性得分 C_cons 仅作为辅助人类面试官复核的可回溯线索，
            <strong>系统严禁直接贴“撒谎”标签或自动淘汰候选人</strong>，最终录用裁量权完全归属人类 HR 专家。
          </span>
        </div>
      </div>

      {/* Top Comprehensive Evaluation + Anti-Cheat Panel (Upgraded Fig 6-4) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">{cand.name}</h2>
                <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                  {cand.status}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {cand.language}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {cand.school} · {cand.major} · 应聘：{cand.job_title}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-2 text-center">
                <div className="font-mono text-2xl font-extrabold text-teal-700">{cand.overall_score}</div>
                <div className="text-[10px] font-semibold text-teal-800">能力素质 / 100</div>
              </div>
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-center">
                <div className="font-mono text-2xl font-extrabold text-blue-700">{cand.consistency_score}%</div>
                <div className="text-[10px] font-semibold text-blue-800">跨模态一致性</div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">CatMind 整场综合评语：</span>
            {cand.summary}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="text-[10px] text-slate-500">rPPG 平均心率 & 置信</div>
              <div className="mt-0.5 flex items-center gap-1 font-mono font-bold text-rose-600">
                <HeartPulse className="h-3.5 w-3.5" />
                {cand.rppg_avg_bpm} BPM <span className="text-[10px] text-slate-500">(SQI {cand.rppg_avg_sqi})</span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="text-[10px] text-slate-500">Video-MMMU 三阶</div>
              <div className="mt-0.5 font-mono font-bold text-blue-700">
                感{cand.catmind_personality.video_mmmu.perception} · 理{cand.catmind_personality.video_mmmu.comprehension} · 迁{cand.catmind_personality.video_mmmu.adaptation}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
              <div className="text-[10px] text-slate-500">面试时长与日期</div>
              <div className="mt-0.5 font-mono font-semibold text-slate-700">
                {cand.duration_min} 分钟 · {cand.interview_date.slice(5)}
              </div>
            </div>
          </div>
        </div>

        {/* Anti-Cheating Risk Panel (Directly honoring Fig 6-4) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              防作弊风险核验面板
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                cand.anti_cheat.level === '无风险'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {cand.anti_cheat.level}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="font-bold text-slate-800">替考 / 帮答核验：</span>
              <span className="text-slate-600">{cand.anti_cheat.impersonation}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="font-bold text-slate-800">搜答案 / 念稿核验：</span>
              <span className="text-slate-600">{cand.anti_cheat.reading_script}</span>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="font-bold text-slate-800">切屏 / 录屏监听：</span>
              <span className="text-slate-600">{cand.anti_cheat.screen_switch}</span>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-[10px] leading-relaxed text-slate-500">
            <strong>风险等级标准：</strong> 无风险（信息属实/无切屏/单人独立作答） · 低风险（偶发失焦或视线偏移，建议关注） · 高风险（身份不符/多人协助/外设搜题）。
          </div>
        </div>
      </div>

      {/* 4-Stream Synchronized Timeline + VideoMiner Traceable Evidence Clips */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                CVPR 跨层抑幻觉 · ICCV VideoMiner · 准确率 97.99%
              </span>
              <h3 className="mt-1 text-sm font-extrabold text-slate-900">
                四流多模态回答一致性 & rPPG 心率同步时间轴（式 4-2）
              </h3>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              灰色圆点 = SQI &lt; 0.45 低置信已自动屏蔽生理权重
            </span>
          </div>
          <EChart option={timelineOption} className="h-72 w-full" />
        </div>

        {/* Traceable Evidence Clip Inspector */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Eye className="h-4 w-4 text-amber-600" />
              VideoMiner 可回溯证据片段与建议追问
            </h3>
            <span className="font-mono text-xs font-bold text-slate-500">
              {cand.evidence_clips.length} 段切片
            </span>
          </div>

          {cand.evidence_clips.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {cand.evidence_clips.map((clip) => (
                  <button
                    key={clip.id}
                    onClick={() => setSelectedClipId(clip.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                      activeClip?.id === clip.id
                        ? clip.type === 'verify'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    <span>{clip.window}</span>
                  </button>
                ))}
              </div>

              {activeClip && (
                <div className="mt-3 flex-1 space-y-2.5 text-xs">
                  <div
                    className={`rounded-xl border p-3 ${
                      activeClip.type === 'verify'
                        ? 'border-amber-300 bg-amber-50/70 text-amber-950'
                        : activeClip.type === 'info'
                        ? 'border-blue-200 bg-blue-50/60 text-blue-950'
                        : 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span>{activeClip.label}</span>
                      <span className="shrink-0 rounded bg-white/70 px-1.5 py-0.5 font-mono text-[10px]">VideoMiner</span>
                    </div>
                    <p className="mt-1 text-[11px] opacity-90">{activeClip.multimodal_cue}</p>
                  </div>

                  <div className="grid gap-2">
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <div className="text-[10px] font-bold text-slate-500">前序陈述 / 简历声明</div>
                      <p className="mt-0.5 text-[11px] text-slate-800">{activeClip.resume_claim}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <div className="text-[10px] font-bold text-slate-500">当前时间窗回答原话</div>
                      <p className="mt-0.5 text-[11px] text-slate-800">{activeClip.round_statement}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-indigo-900">
                      <MessageSquareQuote className="h-3.5 w-3.5 text-indigo-600" />
                      <span>推送给人类面试官的针对性核实追问</span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-indigo-950">
                      {activeClip.suggested_followups.map((q, i) => (
                        <li key={i}>• {q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-xs text-slate-400">
              该候选人尚未完成 AI 视频面试，无视频证据切片
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: CatMind 360° Radar + Strengths/Weaknesses + HR Final Decision */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <h3 className="text-xs font-bold text-slate-900">CatMind 360° 能力与性格行为画像</h3>
          <EChart option={radarOption} className="h-56 w-full" />
          <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
            <div><strong className="text-slate-800">沟通风格：</strong>{cand.catmind_personality.communication_style}</div>
            <div><strong className="text-slate-800">抗压韧性：</strong>{cand.catmind_personality.stress_resilience}</div>
            <div><strong className="text-slate-800">协作倾向：</strong>{cand.catmind_personality.collaboration_tendency}</div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 优势维度与客观证据
              </h4>
              <div className="mt-3 space-y-2.5">
                {cand.strengths.map((s, i) => (
                  <div key={i} className="rounded-xl bg-emerald-50/50 p-3 text-xs">
                    <div className="font-bold text-emerald-900">{s.dim}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800">
                <AlertTriangle className="h-4 w-4 text-amber-600" /> 待提升 / 需核实劣势维度
              </h4>
              <div className="mt-3 space-y-2.5">
                {cand.weaknesses.map((w, i) => (
                  <div key={i} className="rounded-xl bg-amber-50/50 p-3 text-xs">
                    <div className="font-bold text-amber-900">{w.dim}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{w.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step 5: HR Human-in-the-Loop Decision Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <UserCheck className="h-4 w-4 text-teal-600" />
                Step 5 · 人类面试官终审裁量与留痕（Human-in-the-Loop）
              </h4>
              <span className="text-[11px] text-slate-500">当前状态：<strong>{cand.status}</strong></span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="输入 HR 复核意见（例如：已人工核实第 4 轮项目细节，建议进入业务二面）..."
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs outline-none focus:border-teal-500 focus:bg-white"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => submitDecision('approved')}
                  disabled={savingDecision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <ThumbsUp className="h-3.5 w-3.5" /> 通过并进入终面
                </button>
                <button
                  onClick={() => submitDecision('review')}
                  disabled={savingDecision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
                >
                  <Info className="h-3.5 w-3.5" /> 安排人工核实复试
                </button>
                <button
                  onClick={() => submitDecision('hold')}
                  disabled={savingDecision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <Sparkles className="h-3.5 w-3.5" /> 加入高潜储备
                </button>
                <button
                  onClick={() => submitDecision('rejected')}
                  disabled={savingDecision}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <ThumbsDown className="h-3.5 w-3.5" /> 不匹配归档
                </button>
              </div>
            </div>
            {decisionToast && (
              <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                {decisionToast}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
