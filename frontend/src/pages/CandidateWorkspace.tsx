import { useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  FileSearch,
  LayoutGrid,
  PlayCircle,
  Video,
} from 'lucide-react';
import { api } from '../api';
import { CodingAssistant } from '../components/candidate/CodingAssistant';
import { InterviewRoom } from '../components/candidate/InterviewRoom';
import { QuestionBank } from '../components/candidate/QuestionBank';
import { ResumeAnalyzer } from '../components/candidate/ResumeAnalyzer';
import { ReviewReportView } from '../components/candidate/ReviewReportView';
import { StarOverview } from '../components/candidate/StarOverview';
import type { CandidateTab, CReviewReport, InterviewLaunchContext, Lang, LLMConfig } from '../types';

interface CandidateWorkspaceProps {
  activeTab: CandidateTab;
  onTabChange: (tab: CandidateTab) => void;
  lang?: Lang;
  llmConfig: LLMConfig;
  initialSearch?: string;
  initialDomain?: string;
  initialLaunch?: InterviewLaunchContext | null;
  onJumpToBEndCandidate: (candId: string) => void;
}

export function CandidateWorkspace({
  activeTab,
  onTabChange,
  lang = 'zh',
  llmConfig,
  initialSearch = '',
  initialDomain = '',
  initialLaunch = null,
  onJumpToBEndCandidate,
}: CandidateWorkspaceProps) {
  const [reports, setReports] = useState<CReviewReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<CReviewReport | null>(null);
  const [launchContext, setLaunchContext] = useState<InterviewLaunchContext | null>(initialLaunch);
  const [lastBCandidateId, setLastBCandidateId] = useState<string>('');

  useEffect(() => {
    if (initialLaunch) setLaunchContext(initialLaunch);
  }, [initialLaunch]);

  const loadReports = () => {
    api.listInterviews().then((list) => {
      setReports(list);
      if (!selectedReport && list.length > 0) {
        setSelectedReport(list[0]);
      }
    });
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleLaunchInterview = (ctx: InterviewLaunchContext) => {
    setLaunchContext(ctx);
    onTabChange('interview');
  };

  const handleFinished = (report: CReviewReport, bCandId: string) => {
    setReports((prev) => [report, ...prev.filter((r) => r.session_id !== report.session_id)]);
    setSelectedReport(report);
    setLastBCandidateId(bCandId);
    onTabChange('review');
  };

  const navItems: { id: CandidateTab; label: string; step: string; icon: any; hot?: boolean }[] = [
    { id: 'overview', label: 'STAR 六维总览', step: 'HUB', icon: LayoutGrid },
    { id: 'resume', label: 'DocDB 简历对齐', step: '01', icon: FileSearch },
    { id: 'questions', label: '5万+ 真题图谱', step: '02', icon: BookOpen },
    { id: 'interview', label: 'AI 模拟面试舱', step: '03', icon: Video, hot: true },
    { id: 'review', label: '精细复盘与再练', step: '04-05', icon: PlayCircle },
    { id: 'coding', label: 'AI 笔试刷题', step: 'OJ', icon: Code2 },
  ];

  return (
    <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 lg:flex-row">
      {/* Left Sidebar (Nowcoder Mint/Green Active Style) */}
      <aside className="w-full shrink-0 lg:w-56">
        <div className="sticky top-[74px] nc-card p-3">
          <div className="mb-2.5 flex items-center justify-between px-2 pt-0.5">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#00B578]">Candidate Studio</div>
              <div className="text-sm font-extrabold text-[#222222]">求职者实训工作台</div>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? 'bg-[#00B578] text-white shadow-xs'
                      : 'text-[#555555] hover:bg-[#EBFBF5] hover:text-[#009E68]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : item.hot
                        ? 'nc-badge-hot'
                        : 'bg-[#F5F7F9] text-[#888888]'
                    }`}
                  >
                    {item.hot && !active ? 'HOT' : item.step}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-xl border border-[#00B578]/25 bg-[#EBFBF5]/60 p-3 text-[11px] leading-relaxed text-[#065F46] lg:block">
            <div className="font-bold text-[#009E68]">C/B 双端实时贯通</div>
            <p className="mt-1 text-[#22543D]/85">
              在「AI 模拟面试舱」完成任意场次后，系统会自动将遥测写入企业版 CatMind 360° 复核池。
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {activeTab === 'overview' && (
          <StarOverview
            reports={reports}
            onSwitchTab={onTabChange}
            onOpenReport={(rep) => {
              setSelectedReport(rep);
              onTabChange('review');
            }}
            onStartQuickInterview={() => onTabChange('interview')}
          />
        )}
        {activeTab === 'resume' && <ResumeAnalyzer onLaunchInterview={handleLaunchInterview} />}
        {activeTab === 'questions' && (
          <QuestionBank
            initialSearch={initialSearch}
            initialDomain={initialDomain}
            onLaunchInterview={handleLaunchInterview}
          />
        )}
        {activeTab === 'interview' && (
          <InterviewRoom
            launchContext={launchContext}
            uiLang={lang}
            llmConfig={llmConfig}
            onFinished={handleFinished}
          />
        )}
        {activeTab === 'review' && (
          <ReviewReportView
            reports={reports}
            selectedReport={selectedReport}
            onSelectReport={setSelectedReport}
            onRetrain={handleLaunchInterview}
            onOpenBEndReport={() => onJumpToBEndCandidate(lastBCandidateId || 'cand-002')}
          />
        )}
        {activeTab === 'coding' && <CodingAssistant />}
      </main>
    </div>
  );
}
