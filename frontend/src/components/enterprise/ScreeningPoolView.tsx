import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Filter,
  Send,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { EChart } from '../EChart';
import type { EnterpriseCandidate, EnterpriseJob } from '../../types';

interface ScreeningPoolViewProps {
  job: EnterpriseJob | null;
  candidates: EnterpriseCandidate[];
  onInspectCandidate: (cand: EnterpriseCandidate) => void;
}

export function ScreeningPoolView({ job, candidates, onInspectCandidate }: ScreeningPoolViewProps) {
  const [cutoff, setCutoff] = useState(65);
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const [invitedIds, setInvitedIds] = useState<Record<string, boolean>>({});

  const totalPool = job?.applicants_total || 10240;
  const filteredPct = Math.min(72, Math.max(18, Math.round((cutoff - 23) * 1.0)));
  const passedScreening = Math.round(totalPool * (1 - filteredPct / 100));
  const aiInterviewed = Math.round(passedScreening * 0.42);
  const hrReviewReady = Math.round(aiInterviewed * 0.14);

  const funnelOption = useMemo(
    () => ({
      tooltip: { trigger: 'item', formatter: '{b}: {c} 人' },
      series: [
        {
          name: '校招初筛漏斗',
          type: 'funnel',
          left: '4%',
          right: '42%',
          top: 12,
          bottom: 12,
          sort: 'descending',
          gap: 5,
          label: { show: true, position: 'right', fontSize: 11, color: '#334155', fontWeight: 700 },
          labelLine: { length: 12, lineStyle: { width: 1, color: '#CBD5E1' } },
          data: [
            { value: totalPool, name: `投递总量 ${totalPool.toLocaleString()}`, itemStyle: { color: '#00B578' } },
            { value: passedScreening, name: `初筛通过 (${100 - filteredPct}%)`, itemStyle: { color: '#32CA99' } },
            { value: aiInterviewed, name: `并发 AI 初面 ${aiInterviewed.toLocaleString()}`, itemStyle: { color: '#0EA5A4' } },
            { value: hrReviewReady, name: `HR 360° 精选 ${hrReviewReady}`, itemStyle: { color: '#1E293B' } },
          ],
        },
      ],
    }),
    [totalPool, passedScreening, aiInterviewed, hrReviewReady, filteredPct]
  );

  const runBatchDemo = () => {
    setBatchRunning(true);
    setBatchNotice(null);
    setTimeout(() => {
      setBatchRunning(false);
      setBatchNotice(
        `✅ 批量 DocDB 解析完成：100 份新投递简历平均耗时 0.94s/份，已按阈值 ${cutoff} 分自动过滤 42 份不匹配简历，其余 58 人已进入多语种 AI 面试排期队列！`
      );
    }, 850);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
            Step 2-3 · 海量简历智能初筛 & 多语种并发邀约
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            {job?.title || '校招智能初筛池'} · 候选人精选与并发排期
          </h2>
        </div>
        <button
          onClick={runBatchDemo}
          disabled={batchRunning}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#00B578] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68] disabled:opacity-60"
        >
          <Zap className="h-4 w-4" />
          <span>{batchRunning ? '正在并发解析 100 份 PDF 简历...' : '模拟批量导入 100 份简历秒级初筛'}</span>
        </button>
      </div>

      {batchNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{batchNotice}</span>
        </div>
      )}

      {/* Funnel + Threshold Controls */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900">智能初筛与自动分流转化漏斗</h3>
            <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700">
              自动过滤 {filteredPct}%
            </span>
          </div>
          <EChart option={funnelOption} className="h-56 w-full" />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Filter className="h-4 w-4 text-blue-600" />
                人岗匹配度自动过滤阈值调节器（Formula 3-1）
              </h3>
              <span className="rounded-lg bg-blue-50 px-3 py-1 font-mono text-sm font-extrabold text-blue-700">
                阈值 ≥ {cutoff} 分
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              拖动阈值滑块实时模拟大规模校招初筛过滤比例（桂林银行春招实测自动过滤 42% 不匹配投递，节省 HR 78% 初筛工时）。
            </p>
            <input
              type="range"
              min={45}
              max={85}
              value={cutoff}
              onChange={(e) => setCutoff(Number(e.target.value))}
              className="mt-4 w-full accent-blue-600"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
              <span>45 宽松初筛</span>
              <span>65 推荐均衡（过滤 ~42%）</span>
              <span>85 极高严选</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-[11px] text-slate-500">单份 DocDB 解析</div>
              <div className="mt-1 font-mono text-xl font-extrabold text-slate-900">
                {job?.parsed_avg_sec || 1.08}s
              </div>
              <div className="text-[10px] text-teal-700">远优于人工 5–10s 粗扫</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-[11px] text-slate-500">百人并发 AI 初面</div>
              <div className="mt-1 font-mono text-xl font-extrabold text-blue-700">1.06s</div>
              <div className="text-[10px] text-slate-500">vLLM PagedAttention 零卡顿</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-[11px] text-slate-500">待 HR 复核精选池</div>
              <div className="mt-1 font-mono text-xl font-extrabold text-teal-700">{candidates.length} 人</div>
              <div className="text-[10px] text-slate-500">含最新 C 端实时流转</div>
            </div>
          </div>
        </div>
      </div>

      {/* Candidate Screening Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">候选人初筛与 AI 面试证据队列</h3>
          </div>
          <span className="text-xs text-slate-500">点击任意候选人进入 Step 4-5 CatMind 360° 证据复核台</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500">
              <tr>
                <th className="px-5 py-3">候选人与院校</th>
                <th className="px-4 py-3">应聘岗位 / 语种</th>
                <th className="px-4 py-3">人岗匹配分</th>
                <th className="px-4 py-3">AI 综合分</th>
                <th className="px-4 py-3">四流一致性 & rPPG</th>
                <th className="px-4 py-3">防作弊 / 状态</th>
                <th className="px-5 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((c) => {
                const belowCutoff = c.match_score < cutoff;
                const hasVerify = c.consistency_status.includes('待核实');
                return (
                  <tr
                    key={c.id}
                    className={`transition hover:bg-blue-50/30 ${belowCutoff ? 'bg-slate-50/70 opacity-70' : ''}`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{c.name}</span>
                        {c.name.includes('刚完成') && (
                          <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            LIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {c.school} · {c.major}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800">{c.job_title}</div>
                      <div className="text-[10px] text-slate-400">{c.language}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-mono text-sm font-extrabold ${
                          belowCutoff ? 'text-slate-400' : 'text-blue-700'
                        }`}
                      >
                        {c.match_score}
                      </span>
                      {belowCutoff && (
                        <span className="ml-1.5 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          低于阈值
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm font-extrabold text-teal-700">
                      {c.overall_score > 0 ? c.overall_score : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        {hasVerify ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            <AlertTriangle className="h-3 w-3" /> {c.consistency_status}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" /> {c.consistency_status}
                          </span>
                        )}
                      </div>
                      {c.rppg_avg_bpm > 0 && (
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                          rPPG {c.rppg_avg_bpm} BPM · SQI {c.rppg_avg_sqi}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {c.status}
                      </span>
                      <div className="mt-0.5 text-[10px] text-emerald-700">风控：{c.anti_cheat.level}</div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setInvitedIds((prev) => ({ ...prev, [c.id]: true }))}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700"
                        >
                          <Send className="h-3 w-3" />
                          <span>{invitedIds[c.id] ? '已发邀约' : '邀约'}</span>
                        </button>
                        <button
                          onClick={() => onInspectCandidate(c)}
                          className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-teal-700"
                        >
                          <span>360° 证据报告</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
