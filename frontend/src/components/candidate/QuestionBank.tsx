import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Network,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import { api } from '../../api';
import { EChart } from '../EChart';
import type { CompanyPaper, DomainItem, InterviewLaunchContext, ScenarioItem } from '../../types';

interface QuestionBankProps {
  initialSearch?: string;
  initialDomain?: string;
  onLaunchInterview: (ctx: InterviewLaunchContext) => void;
}

export function QuestionBank({
  initialSearch = '',
  initialDomain = '',
  onLaunchInterview,
}: QuestionBankProps) {
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [scenarios, setScenarios] = useState<ScenarioItem[]>([]);
  const [papers, setPapers] = useState<CompanyPaper[]>([]);
  const [graphData, setGraphData] = useState<{ nodes: any[]; links: any[] }>({ nodes: [], links: [] });
  const [selectedDomain, setSelectedDomain] = useState(initialDomain);
  const [selectedScenario, setSelectedScenario] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [viewMode, setViewMode] = useState<'cards' | 'graph'>('cards');
  const [expandedPaper, setExpandedPaper] = useState<CompanyPaper | null>(null);

  useEffect(() => {
    setSelectedDomain(initialDomain);
  }, [initialDomain]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    api.getQuestions({ domain: selectedDomain, scenario: selectedScenario, q: search }).then((res) => {
      setDomains(res.domains);
      setScenarios(res.scenarios);
      setPapers(res.papers);
      setGraphData(res.knowledge_graph);
      if (!expandedPaper && res.papers.length > 0) {
        setExpandedPaper(res.papers[0]);
      }
    });
  }, [selectedDomain, selectedScenario, search]);

  const graphOption = useMemo(
    () => ({
      tooltip: {
        formatter: (p: any) =>
          p.dataType === 'node'
            ? `<b>${p.data.name.replace('\n', ' ')}</b><br/>规模/特征：${p.data.value}<br/><span style="color:#00B578">点击领域节点可直接筛选对应真题</span>`
            : '胜任力知识关联',
      },
      legend: {
        top: 0,
        data: ['核心本体', '技术研发域', '商业职能域', '公共多语域', '评分与算法锚点'],
        textStyle: { fontSize: 11, color: '#475569' },
      },
      series: [
        {
          type: 'graph',
          layout: 'circular',
          circular: { rotateLabel: false },
          roam: true,
          draggable: true,
          top: '16%',
          bottom: '12%',
          label: { show: true, position: 'right', distance: 6, fontSize: 11, color: '#1E293B', fontWeight: 600 },
          labelLayout: { hideOverlap: true },
          categories: [
            { name: '核心本体', itemStyle: { color: '#00B578' } },
            { name: '技术研发域', itemStyle: { color: '#2563EB' } },
            { name: '商业职能域', itemStyle: { color: '#0D9488' } },
            { name: '公共多语域', itemStyle: { color: '#7C3AED' } },
            { name: '评分与算法锚点', itemStyle: { color: '#EA580C' } },
          ],
          data: graphData.nodes.map((n: any) =>
            n.id === 'hub'
              ? { ...n, label: { show: true, position: 'inside', color: '#FFFFFF', fontSize: 10, fontWeight: 700 } }
              : n
          ),
          links: graphData.links,
          lineStyle: { color: '#CBD5E1', width: 1.4, curveness: 0.22 },
          emphasis: { focus: 'adjacency', lineStyle: { width: 2.8, color: '#00B578' } },
        },
      ],
    }),
    [graphData]
  );

  const handleGraphClick = (params: any) => {
    if (params?.dataType !== 'node') return;
    const mapId: Record<string, string> = {
      d_ai: 'ai_algo',
      d_be: 'backend',
      d_fe: 'frontend',
      d_fin: 'finance_bank',
      d_pm: 'product_ops',
      d_edu: 'media_edu',
    };
    const domainTarget = mapId[params.data?.id];
    if (domainTarget) {
      setSelectedDomain(domainTarget);
      setSearch('');
      setViewMode('cards');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
              10 大专业领域 × 7 类面试场景
            </span>
            <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700">
              52,400+ 真题知识图谱
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            Step 2 · 跨领域名企真实岗位真题知识库
          </h2>
          <p className="text-xs text-slate-500">
            联合 100+ 企业 HR 与在职专家校准考纲，按「基础确认 → 细节追问 → 情境拓展 → 逻辑挑战」四层标注。
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'cards' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>名企真题卷视图</span>
          </button>
          <button
            onClick={() => setViewMode('graph')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'graph' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            <span>交互知识图谱</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索企业、岗位或知识点（如：华为、桂林银行、vLLM、字节）"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedScenario('')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                selectedScenario === '' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              全部 7 类场景
            </button>
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                onClick={() => setSelectedScenario(sc.id === selectedScenario ? '' : sc.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  selectedScenario === sc.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
                }`}
              >
                {sc.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
          <button
            onClick={() => setSelectedDomain('')}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              selectedDomain === '' ? 'bg-[#00B578] text-white' : 'bg-[#F5F7F9] text-[#555555] hover:bg-[#EBFBF5] hover:text-[#009E68]'
            }`}
          >
            全部 10 大领域
          </button>
          {domains.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDomain(d.id === selectedDomain ? '' : d.id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                selectedDomain === d.id
                  ? 'bg-[#00B578] text-white'
                  : 'bg-[#F5F7F9] text-[#555555] hover:bg-[#EBFBF5] hover:text-[#009E68]'
              }`}
            >
              {d.name} <span className="opacity-70">({d.count})</span>
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'graph' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">NextView 岗位真题与胜任力本体知识图谱（支持拖拽缩放）</h3>
              <p className="text-xs text-slate-500">联通 10 大专业领域与 MIR 三级追问、STAR 锚点、rPPG/vLLM 等核心考察节点</p>
            </div>
            <button
              onClick={() => setViewMode('cards')}
              className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
            >
              返回真题卷卡片
            </button>
          </div>
          <EChart option={graphOption} onChartClick={handleGraphClick} className="h-[460px] w-full" />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Paper Cards */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {papers.map((p) => {
              const selected = expandedPaper?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setExpandedPaper(p)}
                  className={`cursor-pointer rounded-xl border bg-white p-4 transition hover:shadow-md ${
                    selected ? 'border-[#00B578] ring-2 ring-[#00B578]/15' : 'border-[#EBEFF4] hover:border-[#9EE7CE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-xs"
                        style={{ backgroundColor: p.accent }}
                      >
                        {p.logo_text}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{p.title}</h3>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {p.company} · 题目数：<strong className="text-slate-700">{p.question_count}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                      {p.difficulty}
                    </span>
                    {p.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Paper 4-Tier Probing Detail */}
          <div className="lg:col-span-5">
            {expandedPaper ? (
              <div className="sticky top-20 rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                    {expandedPaper.company} · 真题考纲预览
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{expandedPaper.question_count} 道真题</span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-slate-900">{expandedPaper.title}</h3>

                <div className="mt-4 space-y-3">
                  {expandedPaper.sample_questions.map((sq, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          {sq.tier}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400">MIR 渐进层 #{idx + 1}</span>
                      </div>
                      <p className="mt-2 text-xs font-medium leading-relaxed text-slate-800">{sq.q}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {sq.anchors.map((a) => (
                          <span key={a} className="rounded bg-white px-2 py-0.5 text-[10px] text-teal-700 ring-1 ring-teal-200">
                            评分锚点：{a}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() =>
                    onLaunchInterview({
                      role: expandedPaper.title,
                      scenario:
                        scenarios.find((s) => s.id === expandedPaper.scenario)?.name || '技术专业面',
                      language: expandedPaper.scenario === 'english' ? 'English' : '普通话',
                      firstQuestion: expandedPaper.sample_questions[0]?.q,
                    })
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#00B578] px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#009E68]"
                >
                  <Play className="h-4 w-4" />
                  <span>使用本套名企真题开启沉浸式 AI 模拟面试</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-400">
                点击左侧任意真题卷查看四层追问考纲
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
