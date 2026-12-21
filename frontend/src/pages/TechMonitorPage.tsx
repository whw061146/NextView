import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Cpu,
  Layers,
  Play,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { api } from '../api';
import { EChart } from '../components/EChart';

export function TechMonitorPage() {
  const [overview, setOverview] = useState<any>(null);
  const [concurrency, setConcurrency] = useState(100);
  const [sweeping, setSweeping] = useState(false);

  // Interactive Ablation toggles
  const [ablationIdx, setAblationIdx] = useState(4); // M5 complete by default

  // Interactive 4-layer architecture inspector
  const [selectedLayer, setSelectedLayer] = useState(3);

  // Live PII Desensitization Sandbox
  const [piiInput, setPiiInput] = useState(
    '候选人：林示例 | 手机：13800138000 | 邮箱：demo_candidate@example.com | 身份证号：11010820050101001X\n住址：北京市海淀区示范路10号示例高校公寓'
  );
  const [piiResult, setPiiResult] = useState<{ masked_text: string; records: any[] } | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    api.getOverview().then(setOverview);
    api.getAuditLogs().then(setAuditLogs);
    api.desensitize(piiInput).then(setPiiResult);
  }, []);

  const vllmData: any[] = overview?.vllm_benchmark || [];
  const ablationData: any[] = overview?.ablation_benchmark || [];
  const papers: any[] = overview?.papers || [];
  const patents: any[] = overview?.patents || [];

  const activeVllm = useMemo(() => {
    if (!vllmData.length) return null;
    return vllmData.reduce((best, cur) =>
      Math.abs(cur.concurrency - concurrency) < Math.abs(best.concurrency - concurrency) ? cur : best
    );
  }, [vllmData, concurrency]);

  const runConcurrencySweep = () => {
    if (sweeping) return;
    setSweeping(true);
    const levels = [10, 25, 50, 80, 100, 120];
    let i = 0;
    const timer = window.setInterval(() => {
      setConcurrency(levels[i]);
      i++;
      if (i >= levels.length) {
        window.clearInterval(timer);
        setTimeout(() => {
          setConcurrency(100);
          setSweeping(false);
        }, 700);
      }
    }, 520);
  };

  // ECharts: vLLM TTFT Comparison Curve (Fig 4-2 right)
  const vllmChartOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: { top: 0, textStyle: { fontSize: 11, color: '#475569' } },
      grid: { top: 46, left: 56, right: 24, bottom: 34 },
      xAxis: {
        type: 'category',
        data: vllmData.map((d) => `${d.concurrency}人`),
        axisLabel: { color: '#475569', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: 'TTFT (秒)',
        nameTextStyle: { fontSize: 11, color: '#64748B', padding: [0, 0, 0, 8] },
        axisLabel: { color: '#64748B', fontSize: 11 },
        splitLine: { lineStyle: { color: '#E2E8F0', type: 'dashed' } },
      },
      series: [
        {
          name: '传统原生部署（无 KV 共享）',
          type: 'line',
          smooth: true,
          symbolSize: 8,
          lineStyle: { color: '#94A3B8', width: 2.5, type: 'dashed' },
          itemStyle: { color: '#64748B' },
          data: vllmData.map((d) => d.traditional_ttft),
        },
        {
          name: 'NextView vLLM PagedAttention',
          type: 'line',
          smooth: true,
          symbolSize: 9,
          lineStyle: { color: '#0D9488', width: 3.5 },
          itemStyle: { color: '#0D9488' },
          areaStyle: { color: 'rgba(13, 148, 136, 0.12)' },
          markLine: {
            silent: true,
            lineStyle: { color: '#EA580C', type: 'dotted', width: 2 },
            label: { position: 'insideEndTop', formatter: '流畅交互阈值 2.0s', color: '#C2410C', fontSize: 10 },
            data: [{ yAxis: 2.0 }],
          },
          data: vllmData.map((d) => d.nextview_ttft),
        },
      ],
    }),
    [vllmData]
  );

  // ECharts: 4-Stream Ablation Chart (Fig 4-2 left)
  const ablationChartOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, textStyle: { fontSize: 11, color: '#475569' } },
      grid: { top: 30, left: 46, right: 54, bottom: 48 },
      xAxis: {
        type: 'category',
        data: ablationData.map((d) => d.id),
        axisLabel: { color: '#475569', fontSize: 11, fontWeight: 700 },
      },
      yAxis: [
        { type: 'value', name: '准确率%', min: 70, max: 100, nameTextStyle: { fontSize: 10 }, axisLabel: { fontSize: 10 } },
        { type: 'value', name: 'FAR%', min: 0, max: 18, nameTextStyle: { fontSize: 10, color: '#D97706' }, axisLabel: { fontSize: 10, color: '#D97706' } },
      ],
      series: [
        {
          name: '线索识别准确率 (%)',
          type: 'bar',
          barWidth: 26,
          data: ablationData.map((d, idx) => ({
            value: d.accuracy,
            itemStyle: {
              color: idx === ablationIdx ? '#1D4ED8' : idx <= ablationIdx ? '#60A5FA' : '#CBD5E1',
              borderRadius: [6, 6, 0, 0],
            },
          })),
          label: { show: true, position: 'top', fontSize: 10, fontWeight: 700, formatter: '{c}%' },
        },
        {
          name: '误报率 FAR (%)',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          lineStyle: { color: '#D97706', width: 2.5 },
          itemStyle: { color: '#D97706' },
          data: ablationData.map((d) => d.far),
        },
      ],
    }),
    [ablationData, ablationIdx]
  );

  // PagedAttention Visual Memory Block Matrix (48 physical blocks)
  const kvBlocks = useMemo(() => {
    const activeRatio = Math.min(1, concurrency / 120);
    const sharedPrefixCount = 8; // Zero-copy shared system prompt blocks
    const dynamicUsed = Math.round(activeRatio * 36);
    return Array.from({ length: 48 }, (_, i) => {
      if (i < sharedPrefixCount) return 'prefix';
      if (i < sharedPrefixCount + dynamicUsed) return 'session';
      return 'free';
    });
  }, [concurrency]);

  const layers = [
    {
      level: 4,
      name: 'L4 双端闭环应用层',
      tone: 'border-blue-500 bg-blue-50/70 text-blue-900',
      modules: ['求职者 C 端五步进阶', '企业 HR B 端五步提效', '国内/国际多语 Web + 移动端五环节 + VR 实训舱'],
      formula: 'C/B 统一胜任力本体闭环 · 覆盖 300+ 高校与 11 个国家和地区',
    },
    {
      level: 3,
      name: 'L3 核心推理与过程评估层',
      tone: 'border-teal-500 bg-teal-50/70 text-teal-900',
      modules: ['ICCV MIR 三级渐进追问引擎', 'CVPR 跨层抑幻觉 + ICCV VideoMiner 一致性核查', '自研 CatMind 全过程行为辅助大模型'],
      formula: 'd_(t+1) = Clip(d_t + η₁(q_t - τ_l) - η₂·max(0, E_anx - θ), 1, 3) · ℒ_CatMind 对称 InfoNCE',
    },
    {
      level: 2,
      name: 'L2 岗位知识与多模态感知层',
      tone: 'border-amber-500 bg-amber-50/70 text-amber-900',
      modules: ['VLDB DocDB 非结构化简历解析 + 5万+ 真题图谱', 'ASR 实时语音韵律 + 68 点微运动编码', 'CHROM 色度正交投影 rPPG 心率与 SQI 门控'],
      formula: 'S_rPPG(t) = (3R_n - 2G_n) - (σ_X/σ_Y)(1.5R_n + G_n - 1.5B_n) · 0.7–4.0Hz 带通滤波',
    },
    {
      level: 1,
      name: 'L1 高并发与国产信创底座层',
      tone: 'border-slate-700 bg-slate-100 text-slate-900',
      modules: ['vLLM PagedAttention 分布式高并发推理', '中国电子广西长城国产信创兼容上架', 'IEEE JSAC 策略安全与 GB/T 35273 脱敏审计'],
      formula: 'M_KV(N) = Σ ⌈L_u / B_blk⌉ · B_blk · 2·n_layer·n_head·d_head·b_fp16 ≤ M_mem',
    },
  ];

  const handleDesensitize = async () => {
    const res = await api.desensitize(piiInput);
    setPiiResult(res);
    api.getAuditLogs().then(setAuditLogs);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 lg:px-8">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#182230] via-[#1B2B3A] to-[#0D4A3E] p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#32CA99]">
              <Cpu className="h-3.5 w-3.5" />
              <span>SWC2027 软创赛核心技术底座 · 实测指标交互验证大屏</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold">
              vLLM 百人高并发压测 · 四流消融实测 · 信创合规与科研底座
            </h2>
          </div>
          <button
            onClick={runConcurrencySweep}
            disabled={sweeping}
            className="inline-flex items-center gap-2 rounded-full bg-[#00B578] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68] disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            <span>{sweeping ? '正在执行 10→120 并发扫描...' : '一键演练百人高并发压测'}</span>
          </button>
        </div>
      </div>

      {/* Section 1: vLLM Concurrency & PagedAttention Visualizer */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                桂林银行校招真实负载压测 · 表 5-1
              </span>
              <h3 className="mt-1 text-sm font-extrabold text-slate-900">
                不同并发规模下首字响应时延（TTFT）对比曲线
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">模拟并发数：</span>
              <input
                type="range"
                min={10}
                max={120}
                step={5}
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="w-28 accent-teal-600"
              />
              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono font-bold text-white">
                {concurrency} 人
              </span>
            </div>
          </div>
          <EChart option={vllmChartOption} className="h-64 w-full" />
        </div>

        {/* PagedAttention Live KV-Cache Block Matrix */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <Server className="h-4 w-4 text-blue-600" />
                PagedAttention 分页 KV 缓存物理块拓扑
              </h3>
              <span className="font-mono text-xs font-bold text-teal-700">
                利用率 {activeVllm?.kv_util_nv ?? 97}% vs 传统 {activeVllm?.kv_util_trad ?? 29}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              将长上下文切分为固定块 B_blk 按需非连续分配，并对同岗位公共 System Prompt 实施零拷贝前缀共享，消除 60%+ 显存碎片。
            </p>

            <div className="mt-4 grid grid-cols-12 gap-1.5">
              {kvBlocks.map((kind, i) => (
                <div
                  key={i}
                  title={`Block #${i} (${kind})`}
                  className={`h-6 rounded-md transition-all duration-300 ${
                    kind === 'prefix'
                      ? 'bg-indigo-600 shadow-2xs'
                      : kind === 'session'
                      ? 'bg-teal-500'
                      : 'bg-slate-100 ring-1 ring-slate-200'
                  }`}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-[10px] font-semibold text-slate-600">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" /> 零拷贝共享 Prompt 前缀块</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-xs bg-teal-500" /> 动态按需会话 KV 块</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-xs bg-slate-200" /> 空闲可调度块</span>
            </div>
          </div>

          {activeVllm && (
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
              <div className="rounded-xl bg-teal-50 p-2.5">
                <div className="text-[10px] text-teal-700">NextView TTFT</div>
                <div className="font-mono text-lg font-extrabold text-teal-700">{activeVllm.nextview_ttft}s</div>
              </div>
              <div className="rounded-xl bg-slate-100 p-2.5">
                <div className="text-[10px] text-slate-500">传统部署 TTFT</div>
                <div className="font-mono text-lg font-extrabold text-rose-600">{activeVllm.traditional_ttft}s</div>
              </div>
              <div className="rounded-xl bg-blue-50 p-2.5">
                <div className="text-[10px] text-blue-700">吞吐量</div>
                <div className="font-mono text-sm font-extrabold text-blue-700 pt-1">{activeVllm.throughput} t/s</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Multimodal Ablation Lab + 4-Layer Architecture */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                表 4-1 消融实测 · 准确率 +19.59%
              </span>
              <h3 className="mt-1 text-sm font-extrabold text-slate-900">
                四流多模态一致性核查消融实验交互台
              </h3>
            </div>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {ablationData.map((m, idx) => (
              <button
                key={m.id}
                onClick={() => setAblationIdx(idx)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  ablationIdx === idx
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {m.id} ({m.accuracy}%)
              </button>
            ))}
          </div>
          <EChart option={ablationChartOption} className="h-56 w-full" />
          {ablationData[ablationIdx] && (
            <div className="mt-2 rounded-xl bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-950">
              当前选中 <strong>{ablationData[ablationIdx].label}</strong>：识别准确率{' '}
              <strong className="font-mono text-blue-700">{ablationData[ablationIdx].accuracy}%</strong>，F1{' '}
              <strong className="font-mono text-teal-700">{ablationData[ablationIdx].f1}%</strong>，误报率 FAR 压降至{' '}
              <strong className="font-mono text-amber-700">{ablationData[ablationIdx].far}%</strong>。
            </div>
          )}
        </div>

        {/* Interactive 4-Layer Architecture */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <Layers className="h-4 w-4 text-indigo-600" />
              NextView 四层多模态智能技术架构（点击层级查看公式）
            </h3>
          </div>
          <div className="space-y-2.5">
            {layers.map((l) => {
              const active = selectedLayer === l.level;
              return (
                <button
                  key={l.level}
                  onClick={() => setSelectedLayer(l.level)}
                  className={`w-full rounded-xl border-l-4 border p-3 text-left transition ${l.tone} ${
                    active ? 'ring-2 ring-blue-600/20 shadow-xs' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">{l.name}</span>
                    <span className="font-mono text-[10px] font-bold">LAYER 0{l.level}</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {l.modules.map((m) => (
                      <span key={m} className="rounded bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-slate-800">
                        {m}
                      </span>
                    ))}
                  </div>
                  {active && (
                    <div className="mt-2 rounded-lg bg-slate-900/90 px-3 py-1.5 font-mono text-[10px] text-emerald-300">
                      {l.formula}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 3: 信创隐私脱敏沙盒 + 合规审计日志 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              中国电子广西长城信创 · 简历敏感信息实时脱敏沙盒
            </h3>
            <button
              onClick={handleDesensitize}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Zap className="h-3.5 w-3.5" /> 执行 GB/T 35273 脱敏
            </button>
          </div>
          <textarea
            value={piiInput}
            onChange={(e) => setPiiInput(e.target.value)}
            rows={3}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-emerald-500 focus:bg-white"
          />
          {piiResult && (
            <div className="mt-3 space-y-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 font-mono text-xs whitespace-pre-wrap text-emerald-950">
                {piiResult.masked_text}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {piiResult.records.map((r, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3 w-3" /> {r.field}: {r.masked}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" />
            实时合规审计与双端流转日志（SQLite 持久化）
          </h3>
          <div className="mt-3 max-h-52 space-y-2 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs">
                <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span className="font-sans font-bold text-blue-700">{log.action}</span>
                  <span>{log.compliance_node} · {log.timestamp}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-700">{log.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4: 6 Top-Venue Papers & 3 Authorized Patents */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <Award className="h-4.5 w-4.5 text-amber-500" />
            项目团队 6 篇国际顶会/顶刊论文与 3 项已授权国家发明专利映射矩阵
          </h3>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
            北京市自然科学基金启研计划 QY25332 资助
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {papers.map((p) => (
            <div key={p.code} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-blue-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {p.code}
                </span>
                <span className="text-[11px] font-bold text-indigo-700">{p.venue}</span>
              </div>
              <div className="mt-2 text-xs font-bold leading-snug text-slate-900">{p.title}</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-teal-800">→ {p.module}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-3">
          {patents.map((pt) => (
            <div key={pt.code} className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-800">{pt.code} · {pt.number}</span>
                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">已授权</span>
              </div>
              <div className="mt-1.5 font-bold text-slate-900">{pt.name}</div>
              <div className="mt-1 text-[11px] text-slate-600">对应模块：{pt.module} · 公告日 {pt.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
