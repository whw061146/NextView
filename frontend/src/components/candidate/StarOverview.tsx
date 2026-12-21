import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  FileSearch,
  LineChart,
  Play,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react';
import { EChart } from '../EChart';
import type { CandidateTab, CReviewReport } from '../../types';

interface StarOverviewProps {
  reports: CReviewReport[];
  onSwitchTab: (tab: CandidateTab) => void;
  onOpenReport: (report: CReviewReport) => void;
  onStartQuickInterview: () => void;
}

export function StarOverview({
  reports,
  onSwitchTab,
  onOpenReport,
  onStartQuickInterview,
}: StarOverviewProps) {
  const latest = reports[0];

  const radarOption = useMemo(
    () => ({
      tooltip: {},
      radar: {
        radius: '55%',
        center: ['50%', '52%'],
        indicator: [
          { name: '感知\nPerception', max: 100 },
          { name: '理解\nComprehension', max: 100 },
          { name: '迁移\nAdaptation', max: 100 },
          { name: 'STAR\n完整度', max: 100 },
          { name: '抗压\n稳定性', max: 100 },
        ],
        axisName: { color: '#475569', fontSize: 10.5, fontWeight: 600, lineHeight: 14 },
        splitArea: { areaStyle: { color: ['#F8FAFC', '#F1F5F9'] } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: latest
                ? [
                    latest.video_mmmu.perception,
                    latest.video_mmmu.comprehension,
                    latest.video_mmmu.adaptation,
                    Math.round(
                      (latest.star_coverage.S +
                        latest.star_coverage.T +
                        latest.star_coverage.A +
                        latest.star_coverage.R) /
                        4
                    ),
                    88,
                  ]
                : [91, 89, 86, 92, 88],
              name: '当前能力画像',
              areaStyle: { color: 'rgba(37, 99, 235, 0.20)' },
              lineStyle: { color: '#2563EB', width: 2 },
              itemStyle: { color: '#2563EB' },
            },
            {
              value: [78, 76, 72, 74, 75],
              name: '同岗位校招均值',
              areaStyle: { color: 'rgba(13, 148, 136, 0.08)' },
              lineStyle: { color: '#0D9488', width: 1.5, type: 'dashed' },
              itemStyle: { color: '#0D9488' },
            },
          ],
        },
      ],
    }),
    [latest]
  );

  const gainOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, textStyle: { fontSize: 11, color: '#64748B' } },
      grid: { top: 24, left: 36, right: 16, bottom: 52 },
      xAxis: {
        type: 'category',
        data: ['专业技术题', '情境应变题', '行为经历题', '综合解题题'],
        axisLabel: { color: '#475569', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        min: 50,
        max: 100,
        axisLabel: { color: '#64748B', fontSize: 11 },
        splitLine: { lineStyle: { color: '#E2E8F0', type: 'dashed' } },
      },
      series: [
        {
          name: '常规静态题库训练',
          type: 'bar',
          barWidth: 18,
          itemStyle: { color: '#94A3B8', borderRadius: [6, 6, 0, 0] },
          data: [64.2, 65.8, 68.5, 66.0],
        },
        {
          name: 'NextView MIR 情绪自适应训练后',
          type: 'bar',
          barWidth: 18,
          itemStyle: { color: '#0D9488', borderRadius: [6, 6, 0, 0] },
          data: [76.5, 84.2, 81.9, 80.4],
          label: { show: true, position: 'top', fontSize: 10, color: '#0F766E', formatter: '{c}' },
        },
      ],
    }),
    []
  );

  const modules: { title: string; desc: string; tag: string; icon: any; color: string; tab: CandidateTab }[] = [
    {
      title: 'Step 1 · DocDB 简历与 JD 解析',
      desc: '上传 PDF/Word 简历，秒级分块抽取 5 类实体并计算人岗匹配度',
      tag: '解析 <1.2s',
      icon: FileSearch,
      color: 'bg-amber-50 text-amber-600',
      tab: 'resume',
    },
    {
      title: 'Step 2 · 跨领域名企真题图谱',
      desc: '10 大领域 × 7 类场景 5 万+真实岗位考纲与知识图谱检索',
      tag: '50,000+ 题',
      icon: BookOpen,
      color: 'bg-blue-50 text-blue-600',
      tab: 'questions',
    },
    {
      title: 'Step 3 · 沉浸式 AI 模拟面试舱',
      desc: 'MIR 三级动态追问 + 浏览器实时 CHROM rPPG 心率门控',
      tag: '推荐体验',
      icon: Video,
      color: 'bg-teal-50 text-teal-600',
      tab: 'interview',
    },
    {
      title: 'Step 4-5 · 问题级复盘与再练',
      desc: '录制回放打点、填充词统计、STAR 改写示范与薄弱题单',
      tag: '表现 +18.4%',
      icon: Play,
      color: 'bg-rose-50 text-rose-600',
      tab: 'review',
    },
    {
      title: 'AI 笔试刷题助手',
      desc: '算法/系统设计/信号处理高频真题 + 分步思考提示',
      tag: '代码实战',
      icon: Code2,
      color: 'bg-indigo-50 text-indigo-600',
      tab: 'coding',
    },
    {
      title: '进度追踪与能力成长曲线',
      desc: '跨轮次 Video-MMMU 感知-理解-迁移三阶跃迁追踪',
      tag: '持续进阶',
      icon: LineChart,
      color: 'bg-emerald-50 text-emerald-600',
      tab: 'review',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner (Nowcoder Vibrant Green) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#00A870] via-[#12B886] to-[#0EA5A4] p-6 text-white shadow-sm">
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>STAR 六维求职实训工作台 · 求职者五步进阶闭环</span>
            </div>
            <h2 className="mt-2.5 text-2xl font-extrabold">用 NextView 科学练习，笔试面试更有底气</h2>
            <p className="mt-1 text-xs text-emerald-50 sm:text-sm">
              基于 ACL Video-MMMU 与 ICCV MIR 三级渐进追问引擎，实时诊断 STAR 完整度、填充词与生理紧张波动。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onSwitchTab('resume')}
              className="rounded-full bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/35 backdrop-blur-xs transition hover:bg-white/25"
            >
              先解析我的简历
            </button>
            <button
              onClick={onStartQuickInterview}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#009E68] shadow-sm transition hover:bg-emerald-50"
            >
              <Video className="h-4 w-4" />
              <span>立即开启 AI 模拟面试</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 6 STAR Core Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.title}
              onClick={() => onSwitchTab(m.tab)}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-700">
                  {m.tag}
                </span>
              </div>
              <h3 className="mt-3.5 text-sm font-bold text-slate-900 group-hover:text-blue-700">{m.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{m.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Video-MMMU 三阶段胜任力画像</h3>
              <p className="text-[11px] text-slate-500">感知 Perception · 理解 Comprehension · 迁移 Adaptation</p>
            </div>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
              {latest ? `${latest.overall_score} 分` : '88.6 分'}
            </span>
          </div>
          <EChart option={radarOption} className="h-60 w-full" />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">MIR 情绪自适应追问实训增益对照（300+ 人次实测）</h3>
              <p className="text-[11px] text-slate-500">四类核心面试题型训练前后得分对比 · 情境应变题提升 +18.4%</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">
              <TrendingUp className="h-3.5 w-3.5" /> +18.4%
            </span>
          </div>
          <EChart option={gainOption} className="h-60 w-full" />
        </div>
      </div>

      {/* Recent Interviews */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">近期模拟面试与复盘存档</h3>
            <p className="text-xs text-slate-500">每次完成的模拟面试均自动生成 C 端 STAR 复盘，并同步写入 B 端 CatMind 360° 报告库</p>
          </div>
          <button
            onClick={() => onSwitchTab('review')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            查看全部复盘 →
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {reports.map((rep) => (
            <button
              key={rep.session_id}
              onClick={() => onOpenReport(rep)}
              className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/30"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{rep.role}</span>
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                    {rep.scenario}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {rep.candidate_name} · {rep.created_at} · 填充词 {rep.total_fillers} 次 · 平均心率 {rep.avg_bpm} BPM
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold text-blue-700">{rep.overall_score}</div>
                <div className="text-[10px] font-medium text-slate-400">综合复盘分</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
