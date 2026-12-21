import { useState } from 'react';
import {
  Building2,
  Globe,
  Search,
  Settings2,
  ShieldCheck,
} from 'lucide-react';
import type { CandidateTab, Lang, LLMConfig, TopPage } from '../types';

interface NavbarProps {
  page: TopPage;
  candidateTab: CandidateTab;
  onNavigate: (p: TopPage) => void;
  onJumpCandidate: (tab: CandidateTab, searchQuery?: string) => void;
  lang: Lang;
  onToggleLang: () => void;
  onOpenSettings: () => void;
  llmConfig: LLMConfig;
}

export function Navbar({
  page,
  candidateTab,
  onNavigate,
  onJumpCandidate,
  lang,
  onToggleLang,
  onOpenSettings,
  llmConfig,
}: NavbarProps) {
  const [searchInput, setSearchInput] = useState('');
  const isRealLLM = Boolean(llmConfig.api_key && !llmConfig.force_demo);

  const channels: {
    id: string;
    label: string;
    labelEn: string;
    badge?: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: '首页',
      labelEn: 'Home',
      active: page === 'landing',
      onClick: () => onNavigate('landing'),
    },
    {
      id: 'questions',
      label: '题库',
      labelEn: 'Questions',
      active: page === 'candidate' && candidateTab === 'questions',
      onClick: () => onJumpCandidate('questions'),
    },
    {
      id: 'interview',
      label: 'AI面试',
      labelEn: 'AI Mock',
      badge: 'HOT',
      active: page === 'candidate' && candidateTab === 'interview',
      onClick: () => onJumpCandidate('interview'),
    },
    {
      id: 'resume',
      label: '简历解析',
      labelEn: 'Resume',
      active: page === 'candidate' && candidateTab === 'resume',
      onClick: () => onJumpCandidate('resume'),
    },
    {
      id: 'coding',
      label: '笔试刷题',
      labelEn: 'Coding',
      active: page === 'candidate' && candidateTab === 'coding',
      onClick: () => onJumpCandidate('coding'),
    },
    {
      id: 'review',
      label: '复盘报告',
      labelEn: 'Review',
      active: page === 'candidate' && (candidateTab === 'review' || candidateTab === 'overview'),
      onClick: () => onJumpCandidate('review'),
    },
    {
      id: 'mobile',
      label: '移动端',
      labelEn: 'Mobile',
      active: page === 'mobile',
      onClick: () => onNavigate('mobile'),
    },
    {
      id: 'tech',
      label: '技术底座',
      labelEn: 'vLLM Lab',
      active: page === 'tech',
      onClick: () => onNavigate('tech'),
    },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onJumpCandidate('questions', searchInput.trim());
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EBEFF4] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
      <div className="mx-auto flex h-[60px] max-w-[1380px] items-center justify-between gap-2 px-4">
        {/* Left: Nowcoder-style Brand + Channel Nav */}
        <div className="flex min-w-0 items-center gap-4">
          <button
            onClick={() => onNavigate('landing')}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-left transition hover:opacity-90"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#00B578] to-[#32CA99] text-white shadow-xs">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M4 18V6l7 10V6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14.5 7l2.75 11L20 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-black tracking-tight text-[#222222]">NextView</span>
              <span className="rounded bg-[#EBFBF5] px-1.5 py-0.5 text-[10px] font-extrabold text-[#00B578]">
                职鉴
              </span>
            </div>
          </button>

          {/* Horizontal Classic Nowcoder Text Tabs with Bottom Green Indicator */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={ch.onClick}
                className={`relative flex h-[60px] shrink-0 items-center whitespace-nowrap px-2 text-[13px] transition xl:px-2.5 xl:text-[13.5px] ${
                  ch.active
                    ? 'font-bold text-[#00B578]'
                    : 'font-medium text-[#333333] hover:text-[#00B578]'
                }`}
              >
                <span>{lang === 'zh' ? ch.label : ch.labelEn}</span>
                {ch.badge && (
                  <span className="nc-badge-hot ml-1 -mt-3 rounded-full px-1.5 py-[1px] text-[9px] font-extrabold leading-tight">
                    {ch.badge}
                  </span>
                )}
                {ch.active && (
                  <span className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full bg-[#00B578]" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Right: Global Search + Enterprise Edition Switch + Tools */}
        <div className="flex shrink-0 items-center gap-2">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-2 h-4 w-4 text-[#999999]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={lang === 'zh' ? '搜华为/字节/桂林银行' : 'Search Huawei / vLLM'}
              className="h-8 w-36 rounded-full border border-[#E5E9EF] bg-[#F5F7F9] pl-8 pr-3 text-xs text-[#222222] placeholder-[#999999] outline-none transition focus:w-52 focus:border-[#00B578] focus:bg-white xl:w-48"
            />
          </form>

          {/* Iconic Nowcoder Enterprise Edition Button */}
          <button
            onClick={() => onNavigate('enterprise')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              page === 'enterprise'
                ? 'bg-[#00B578] text-white shadow-xs'
                : 'border border-[#00B578] bg-[#EBFBF5] text-[#009E68] hover:bg-[#00B578] hover:text-white'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>{lang === 'zh' ? '企业版' : 'Enterprise'}</span>
          </button>

          <button
            onClick={onToggleLang}
            className="hidden shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#555555] hover:border-[#00B578] hover:text-[#00B578] sm:inline-flex"
            title="切换中英文门户"
          >
            <Globe className="h-3.5 w-3.5 text-[#00B578]" />
            <span>{lang === 'zh' ? 'EN' : '中'}</span>
          </button>

          <button
            onClick={onOpenSettings}
            title="引擎与信创合规配置"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E9EF] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#555555] hover:border-[#00B578] hover:text-[#00B578]"
          >
            <span className={`h-2 w-2 rounded-full ${isRealLLM ? 'bg-[#00B578]' : 'bg-[#32CA99]'}`} />
            <Settings2 className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{isRealLLM ? 'LLM在线' : '配置'}</span>
          </button>

          <div
            title="中国电子广西长城信创适配 · 已开启合规脱敏"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#00B578] to-[#0EA5E9] text-xs font-extrabold text-white shadow-xs sm:flex"
          >
            陈
          </div>
        </div>
      </div>

      {/* Mobile Compact Sub-Nav */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-[#F0F2F5] bg-white px-3 py-1.5 lg:hidden">
        {channels.map((ch) => (
          <button
            key={ch.id}
            onClick={ch.onClick}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              ch.active ? 'bg-[#00B578] text-white' : 'bg-[#F5F7F9] text-[#555555]'
            }`}
          >
            {lang === 'zh' ? ch.label : ch.labelEn}
          </button>
        ))}
        <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-[#00B578]">
          <ShieldCheck className="h-3 w-3" /> 广西长城信创
        </span>
      </div>
    </header>
  );
}
