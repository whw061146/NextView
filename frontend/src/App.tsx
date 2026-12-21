import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { SettingsModal } from './components/SettingsModal';
import { CandidateWorkspace } from './pages/CandidateWorkspace';
import { EnterpriseConsole } from './pages/EnterpriseConsole';
import { LandingPage } from './pages/LandingPage';
import { MobileFiveStage } from './pages/MobileFiveStage';
import { TechMonitorPage } from './pages/TechMonitorPage';
import { setGlobalDomLanguage } from './utils/i18nRuntime';
import type {
  CandidateTab,
  EnterpriseTab,
  InterviewLaunchContext,
  Lang,
  LLMConfig,
  TopPage,
} from './types';

export default function App() {
  const [page, setPage] = useState<TopPage>('landing');
  const [lang, setLang] = useState<Lang>('zh');
  const [candidateTab, setCandidateTab] = useState<CandidateTab>('overview');
  const [enterpriseTab, setEnterpriseTab] = useState<EnterpriseTab>('report');
  const [focusCandId, setFocusCandId] = useState<string | undefined>(undefined);
  const [externalSearch, setExternalSearch] = useState<string>('');
  const [externalDomain, setExternalDomain] = useState<string>('');
  const [externalLaunch, setExternalLaunch] = useState<InterviewLaunchContext | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setGlobalDomLanguage(lang);
  }, [lang]);

  const [llmConfig, setLlmConfig] = useState<LLMConfig>(() => {
    try {
      const saved = localStorage.getItem('nextview_llm_config');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      api_key: '',
      base_url: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      force_demo: true,
    };
  });

  const handleSaveLLM = (cfg: LLMConfig) => {
    setLlmConfig(cfg);
    try {
      localStorage.setItem('nextview_llm_config', JSON.stringify(cfg));
    } catch {
      // ignore
    }
  };

  const jumpCandidate = (tab: CandidateTab, searchQuery?: string, domainId?: string) => {
    if (searchQuery !== undefined) setExternalSearch(searchQuery);
    if (domainId !== undefined) setExternalDomain(domainId);
    setCandidateTab(tab);
    setPage('candidate');
  };

  const launchInterviewFromAnywhere = (ctx: InterviewLaunchContext) => {
    setExternalLaunch(ctx);
    setCandidateTab('interview');
    setPage('candidate');
  };

  return (
    <div className="min-h-screen bg-[#F5F7F9] text-[#222222]">
      <Navbar
        page={page}
        candidateTab={candidateTab}
        onNavigate={setPage}
        onJumpCandidate={jumpCandidate}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
        onOpenSettings={() => setSettingsOpen(true)}
        llmConfig={llmConfig}
      />

      {page === 'landing' && (
        <LandingPage
          lang={lang}
          onJumpCandidate={jumpCandidate}
          onJumpEnterprise={(tab) => {
            setEnterpriseTab(tab);
            setPage('enterprise');
          }}
          onLaunchInterview={launchInterviewFromAnywhere}
          onNavigate={setPage}
        />
      )}

      {page === 'candidate' && (
        <CandidateWorkspace
          activeTab={candidateTab}
          onTabChange={setCandidateTab}
          lang={lang}
          llmConfig={llmConfig}
          initialSearch={externalSearch}
          initialDomain={externalDomain}
          initialLaunch={externalLaunch}
          onJumpToBEndCandidate={(candId) => {
            setFocusCandId(candId);
            setEnterpriseTab('report');
            setPage('enterprise');
          }}
        />
      )}

      {page === 'enterprise' && (
        <EnterpriseConsole
          activeTab={enterpriseTab}
          onTabChange={setEnterpriseTab}
          focusCandidateId={focusCandId}
        />
      )}

      {page === 'mobile' && <MobileFiveStage />}

      {page === 'tech' && <TechMonitorPage />}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={llmConfig}
        onSave={handleSaveLLM}
      />
    </div>
  );
}
