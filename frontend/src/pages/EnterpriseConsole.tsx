import { useEffect, useState } from 'react';
import { FileCheck2, Sliders, Users } from 'lucide-react';
import { api } from '../api';
import { CatMindReportView } from '../components/enterprise/CatMindReportView';
import { JobConfigView } from '../components/enterprise/JobConfigView';
import { ScreeningPoolView } from '../components/enterprise/ScreeningPoolView';
import type { EnterpriseCandidate, EnterpriseJob, EnterpriseTab } from '../types';

interface EnterpriseConsoleProps {
  activeTab: EnterpriseTab;
  onTabChange: (tab: EnterpriseTab) => void;
  focusCandidateId?: string;
}

export function EnterpriseConsole({
  activeTab,
  onTabChange,
  focusCandidateId,
}: EnterpriseConsoleProps) {
  const [jobs, setJobs] = useState<EnterpriseJob[]>([]);
  const [selectedJob, setSelectedJob] = useState<EnterpriseJob | null>(null);
  const [candidates, setCandidates] = useState<EnterpriseCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<EnterpriseCandidate | null>(null);

  useEffect(() => {
    api.listJobs().then((jList) => {
      setJobs(jList);
      if (jList.length > 0) setSelectedJob(jList[0]);
    });
    api.listCandidates().then((cList) => {
      setCandidates(cList);
      if (focusCandidateId) {
        const hit = cList.find((c) => c.id === focusCandidateId);
        if (hit) {
          setSelectedCandidate(hit);
          return;
        }
      }
      // Default to cand-002 (has vivid contradiction evidence) or first live candidate
      const defaultCand = cList.find((c) => c.name.includes('刚完成')) || cList.find((c) => c.id === 'cand-002') || cList[0];
      if (defaultCand) setSelectedCandidate(defaultCand);
    });
  }, [focusCandidateId]);

  const navItems: { id: EnterpriseTab; label: string; step: string; icon: any }[] = [
    { id: 'jobs', label: '岗位胜任力配置', step: '01', icon: Sliders },
    { id: 'screening', label: '批量初筛与邀约', step: '02-03', icon: Users },
    { id: 'report', label: 'CatMind 360° 证据台', step: '04-05', icon: FileCheck2 },
  ];

  return (
    <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-56">
        <div className="sticky top-[74px] nc-card p-3">
          <div className="mb-2.5 px-2 pt-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#00B578]">NextView Enterprise</div>
            <div className="text-sm font-extrabold text-[#222222]">企业版 · HR 招聘考核</div>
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
                      active ? 'bg-white/20 text-white' : 'bg-[#F5F7F9] text-[#888888]'
                    }`}
                  >
                    {item.step}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-xl border border-[#00B578]/25 bg-[#EBFBF5]/60 p-3 text-[11px] leading-relaxed text-[#065F46] lg:block">
            <div className="font-bold text-[#009E68]">B 端核心亮点速览</div>
            <p className="mt-1 text-[#22543D]/85">
              推荐点击候选人 <strong>赵明轩</strong> 查看 VideoMiner 定位的 2 处跨轮次陈述矛盾证据切片与 97.99% 精度四流核查曲线。
            </p>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        {activeTab === 'jobs' && (
          <JobConfigView
            jobs={jobs}
            selectedJob={selectedJob}
            onSelectJob={setSelectedJob}
            onJobUpdated={(upd) => {
              setJobs((prev) => prev.map((j) => (j.id === upd.id ? upd : j)));
              setSelectedJob(upd);
            }}
          />
        )}
        {activeTab === 'screening' && (
          <ScreeningPoolView
            job={selectedJob}
            candidates={candidates}
            onInspectCandidate={(cand) => {
              setSelectedCandidate(cand);
              onTabChange('report');
            }}
          />
        )}
        {activeTab === 'report' && (
          <CatMindReportView
            candidates={candidates}
            selectedCandidate={selectedCandidate}
            onSelectCandidate={setSelectedCandidate}
            onCandidateUpdated={(upd) => {
              setCandidates((prev) => prev.map((c) => (c.id === upd.id ? upd : c)));
              setSelectedCandidate(upd);
            }}
          />
        )}
      </main>
    </div>
  );
}
