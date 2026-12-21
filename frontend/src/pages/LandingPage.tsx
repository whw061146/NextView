import { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Building2,
  CalendarCheck2,
  ChevronRight,
  Code2,
  Cpu,
  FileSearch,
  Flame,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  UserCheck,
  Video,
} from 'lucide-react';
import { api } from '../api';
import type {
  CandidateTab,
  CompanyPaper,
  DomainItem,
  EnterpriseTab,
  InterviewLaunchContext,
  Lang,
  TopPage,
} from '../types';

interface LandingPageProps {
  lang: Lang;
  onJumpCandidate: (tab: CandidateTab, searchQuery?: string, domainId?: string) => void;
  onJumpEnterprise: (tab: EnterpriseTab) => void;
  onLaunchInterview: (ctx: InterviewLaunchContext) => void;
  onNavigate: (page: TopPage) => void;
}

const EXPERIENCE_POSTS = [
  {
    id: 'exp-1',
    author: '北邮-已拿华为算法Offer',
    avatarBg: '#00B578',
    school: '北京邮电大学 · 国际学院',
    time: '2 小时前',
    tag: '已拿 Offer',
    title: '【上岸复盘】用 NextView MIR 三级高压追问刷了 6 场，华为算法三面稳稳拿下！',
    excerpt:
      '以前普通刷题软件都是单轮背八股，真到面试官针对简历问 PagedAttention 块大小权衡和 120 路并发降级就懵了。在 NextView 里开了 L3 压力追问+rPPG 心率监测，把“呃/那个”从每场 9 次降到 1 次，情境应变题直接提了 18%！',
    metrics: { likes: 386, comments: 54, views: '4.2k' },
    role: '华为 AI 算法工程师校招真题卷',
    scenario: '技术专业面',
    firstQ: '在多并发长上下文推理场景下，PagedAttention 相比连续显存预分配为什么能将显存碎片率降低 60% 以上？',
  },
  {
    id: 'exp-2',
    author: '桂林银行兴星计划上岸',
    avatarBg: '#0EA5E9',
    school: '北京师范大学 · 金融科技',
    time: '5 小时前',
    tag: '金融科技',
    title: '桂林银行“兴星计划”移动端五环节全流程实测经验（含 Stroop 认知游戏技巧）',
    excerpt:
      '春招万人海投，手机上 15 分钟跑完 AI 视频面 + 语音评测 + Stroop 认知游戏 + 简答 + 职业形象核验，百人同面居然一点不卡（TTFT 1秒左右）。建议提前练好普通话/粤语亲和力表达，STAR 量化成果一定要讲清基层调研数字！',
    metrics: { likes: 241, comments: 39, views: '2.9k' },
    role: '桂林银行“兴星计划”金融科技专项真题',
    scenario: 'HR 综合面',
    firstQ: '你如何理解商业银行服务县域经济与乡村振兴中的数字化普惠金融价值？',
  },
  {
    id: 'exp-3',
    author: '字节后端-校招直通',
    avatarBg: '#6366F1',
    school: '北邮计算机学院 · 2027届',
    time: '昨天',
    tag: '简历深挖',
    title: '千万别在简历里过度包装并发数！亲测 CatMind 四流核查瞬间标出前后矛盾',
    excerpt:
      '之前简历写了“主导 500 并发网关”，结果在 NextView 模拟面试第 4 轮被追问到压测拓扑和参数取舍，语速一卡顿加上心率飙到 104 BPM，系统直接用 VideoMiner 标出了待核实片段。赶紧按 STAR 复盘改回了真实独立贡献，字节二面一次过！',
    metrics: { likes: 512, comments: 88, views: '6.8k' },
    role: '字节跳动后端架构师 AI 模拟真题',
    scenario: '简历深挖面',
    firstQ: '你在项目里提到 QPS 提升了 3 倍，请拆解当时的业务流量特征、瓶颈定位手段和具体的架构改造动作。',
  },
  {
    id: 'exp-4',
    author: '澳城大三语求职日记',
    avatarBg: '#F59E0B',
    school: '澳门城市大学 · 数据科学',
    time: '2 天前',
    tag: '大湾区三语',
    title: '粤语 + 普通话 + English 三语 AI 面试实训：应答完整度提升 28% 的心得',
    excerpt:
      '大湾区外企和跨境岗经常中英粤混考，用 NextView 国际多语模式练了 4 轮行为面和案例面，平均单题回答耗时缩短了 18%，结构比以前紧凑太多。',
    metrics: { likes: 179, comments: 27, views: '1.9k' },
    role: 'International Multilingual & Cross-Border Interview Pack',
    scenario: '跨境外语面',
    firstQ: 'Could you walk me through a technically challenging project from your resume using the STAR framework?',
  },
];

const EXPERIENCE_POSTS_EN = [
  {
    id: 'exp-1',
    author: 'BUPT · Huawei AI Offer',
    avatarBg: '#00B578',
    school: 'BUPT · International School',
    time: '2h ago',
    tag: 'Offer Got',
    title: '[Offer Review] 6 MIR L3 Stress Sessions on NextView Helped Me Ace Huawei AI Round 3!',
    excerpt:
      'Traditional question banks only do single-turn trivia, leaving me frozen when probed on PagedAttention block sizing and 120-user fallback plans. Practicing with NextView L3 stress probing + live rPPG cut my fillers from 9 to 1 per session and boosted situational scores by +18%!',
    metrics: { likes: 386, comments: 54, views: '4.2k' },
    role: 'Huawei AI Algorithm Campus Exam Pack',
    scenario: 'Technical Round',
    firstQ: 'Why does PagedAttention cut KV-cache memory fragmentation by over 60% under high concurrency, and what trade-offs govern block size B_blk?',
  },
  {
    id: 'exp-2',
    author: 'Guilin Bank FinTech Offer',
    avatarBg: '#0EA5E9',
    school: 'Beijing Normal Univ. · FinTech',
    time: '5h ago',
    tag: 'FinTech',
    title: 'Guilin Bank "Xingxing Plan" 5-Stage Mobile Assessment Walkthrough (incl. Stroop Game Tips)',
    excerpt:
      'Finished AI Video + Speech Eval + Stroop Cognitive Game + Short Answer + Verification in 15 mins on mobile with ~1s TTFT even at 100+ concurrency. Pro tip: quantify your field research impact cleanly using STAR!',
    metrics: { likes: 241, comments: 39, views: '2.9k' },
    role: 'Guilin Bank "Xingxing Plan" FinTech Pack',
    scenario: 'HR Screening',
    firstQ: 'How do you see digital inclusive finance empowering rural revitalization for regional commercial banks?',
  },
  {
    id: 'exp-3',
    author: 'ByteDance Backend Fast-Track',
    avatarBg: '#6366F1',
    school: 'BUPT CS · Class of 2027',
    time: 'Yesterday',
    tag: 'Resume Probe',
    title: 'Never Over-Package Concurrency Numbers! CatMind 4-Stream Audit Flagged My Gap Instantly',
    excerpt:
      'My old resume claimed "solo 500-concurrency gateway", and Round 4 probing immediately triggered a VideoMiner inconsistency flag when my pace dropped and rPPG hit 104 BPM. Rewrote my resume with honest boundaries & passed ByteDance Round 2 smoothly!',
    metrics: { likes: 512, comments: 88, views: '6.8k' },
    role: 'ByteDance Backend Architect Mock Pack',
    scenario: 'Resume Deep-Dive',
    firstQ: 'You claimed a 3x QPS gain on your resume — break down your baseline load, profiling method, and exact architecture changes.',
  },
  {
    id: 'exp-4',
    author: 'GBA Trilingual Career Log',
    avatarBg: '#F59E0B',
    school: 'CityU Macau · Data Science',
    time: '2d ago',
    tag: 'Trilingual',
    title: 'Cantonese + Mandarin + English Trilingual AI Coaching: +28% Answer Completeness',
    excerpt:
      'Cross-border roles in the Greater Bay Area switch languages constantly. Practicing 4 multilingual behavioral rounds cut my average answer duration by 18% with much tighter structure.',
    metrics: { likes: 179, comments: 27, views: '1.9k' },
    role: 'International Multilingual & Cross-Border Interview Pack',
    scenario: 'Multilingual / EN',
    firstQ: 'Could you walk me through a technically challenging project from your resume using the STAR framework?',
  },
];

export function LandingPage({
  lang,
  onJumpCandidate,
  onJumpEnterprise,
  onLaunchInterview,
  onNavigate,
}: LandingPageProps) {
  const [domains, setDomains] = useState<DomainItem[]>([]);
  const [papers, setPapers] = useState<CompanyPaper[]>([]);
  const [feedTab, setFeedTab] = useState<'papers' | 'posts' | 'loops' | 'pilots'>('papers');
  const [checkedIn, setCheckedIn] = useState(false);
  const [streakDays, setStreakDays] = useState(12);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.getQuestions().then((res) => {
      setDomains(res.domains);
      setPapers(res.papers);
    });
  }, []);

  const hotTop5 = [
    { rank: 1, title: lang === 'zh' ? '华为 AI 算法工程师校招真题卷' : 'Huawei AI Algorithm Campus Exam Pack', heat: lang === 'zh' ? '2.8w 热度' : '28k heat', tag: lang === 'zh' ? '热' : 'HOT', paperId: 'paper-huawei-algo' },
    { rank: 2, title: lang === 'zh' ? '字节跳动后端架构师 AI 模拟真题' : 'ByteDance Backend Architect Mock Pack', heat: lang === 'zh' ? '2.4w 热度' : '24k heat', tag: lang === 'zh' ? '热' : 'HOT', paperId: 'paper-bytedance-be' },
    { rank: 3, title: lang === 'zh' ? '桂林银行“兴星计划”金融科技真题' : 'Guilin Bank "Xingxing Plan" FinTech Pack', heat: lang === 'zh' ? '1.9w 热度' : '19k heat', tag: lang === 'zh' ? '新' : 'NEW', paperId: 'paper-guilin-bank' },
    { rank: 4, title: lang === 'zh' ? '腾讯 C++ / 音视频实时引擎真题' : 'Tencent C++ / Real-Time AV Engine Pack', heat: lang === 'zh' ? '1.6w 热度' : '16k heat', tag: '', paperId: 'paper-tencent-cpp' },
    { rank: 5, title: lang === 'zh' ? '百度前端工程师 AI 模拟真题卷' : 'Baidu Frontend Engineer Mock Pack', heat: lang === 'zh' ? '1.4w 热度' : '14k heat', tag: '', paperId: 'paper-baidu-fe' },
  ];

  const quickEntries = [
    { title: lang === 'zh' ? 'AI 模拟面试' : 'AI Interview', sub: lang === 'zh' ? 'MIR 三级追问' : 'MIR 3-Stage', badge: 'HOT', icon: Video, bg: 'bg-[#EBFBF5] text-[#00B578]', onClick: () => onJumpCandidate('interview') },
    { title: lang === 'zh' ? 'DocDB 简历诊断' : 'DocDB Resume', sub: lang === 'zh' ? '解析 <1.2s' : 'Parse <1.2s', badge: '', icon: FileSearch, bg: 'bg-[#EFF6FF] text-[#2563EB]', onClick: () => onJumpCandidate('resume') },
    { title: lang === 'zh' ? '5万+ 真题图谱' : '50k+ Graph', sub: lang === 'zh' ? '10领域×7场景' : '10D × 7 Scenes', badge: '', icon: BookOpen, bg: 'bg-[#FFF7ED] text-[#EA580C]', onClick: () => onJumpCandidate('questions') },
    { title: lang === 'zh' ? 'AI 笔试刷题' : 'AI Coding OJ', sub: lang === 'zh' ? '算法与系统题' : 'Live Sandbox', badge: '', icon: Code2, bg: 'bg-[#F5F3FF] text-[#7C3AED]', onClick: () => onJumpCandidate('coding') },
    { title: lang === 'zh' ? 'HR 360° 证据台' : 'HR 360° Lab', sub: lang === 'zh' ? 'CatMind 复核' : 'CatMind Audit', badge: lang === 'zh' ? 'B端' : 'B-End', icon: Building2, bg: 'bg-[#ECFEFF] text-[#0891B2]', onClick: () => onJumpEnterprise('report') },
  ];

  const pilots = [
    {
      org: lang === 'zh' ? '桂林银行' : 'Guilin Bank',
      badge: lang === 'zh' ? '金融百人并发' : '100-User FinTech',
      stat: lang === 'zh' ? '10,000+ 初筛 · 1.06s TTFT · 过滤 42%' : '10k+ Screened · 1.06s TTFT · 42% Filtered',
      desc: lang === 'zh' ? '“兴星计划”移动端五环节落地，百人同时视频面试零卡顿零掉线。' : '5-stage mobile recruitment workflow sustaining 100+ concurrent interviews with zero drops.',
      action: () => onNavigate('mobile'),
    },
    {
      org: lang === 'zh' ? '中国电子广西长城' : 'CEC GreatWall',
      badge: lang === 'zh' ? '国产化信创' : 'Domestic OS',
      stat: lang === 'zh' ? '国产应用商店原生上架 · 脱敏审计' : 'Native App Store · PII Audit Ready',
      desc: lang === 'zh' ? '全面兼容国产信创终端，满足政企招聘隐私保护与日志合规审计。' : 'Native compliance & privacy-masked deployment on domestic enterprise platforms.',
      action: () => onNavigate('tech'),
    },
    {
      org: lang === 'zh' ? '北京师范大学' : 'Beijing Normal Univ.',
      badge: lang === 'zh' ? '高校 VR 舱' : 'Campus VR Lab',
      stat: lang === 'zh' ? '300+ 在校生 · 多轮沉浸复盘' : '300+ Students · Multi-Round VR',
      desc: lang === 'zh' ? '落地 VR 元宇宙沉浸式模拟面试实训课堂，显著缓解求职临场焦虑。' : 'Immersive VR career training classroom alleviating interview anxiety.',
      action: () => onJumpCandidate('interview'),
    },
    {
      org: lang === 'zh' ? '澳门城市大学' : 'CityU Macau',
      badge: lang === 'zh' ? '粤港澳三语' : 'GBA Trilingual',
      stat: lang === 'zh' ? '完整度 +28% · 耗时缩短 18%' : '+28% Completeness · -18% Duration',
      desc: lang === 'zh' ? '粤语、普通话、英语多语种求职辅导，服务 210+ 大湾区学子。' : 'Cantonese, Mandarin & English career coaching serving 210+ Greater Bay Area students.',
      action: () => onJumpEnterprise('report'),
    },
    {
      org: lang === 'zh' ? '南太平洋大学孔院' : 'USP Confucius Inst.',
      badge: lang === 'zh' ? '一带一路出海' : 'Global VocEd',
      stat: lang === 'zh' ? '200+ 海外学生 · 完整度 +26%' : '200+ Overseas Students · +26%',
      desc: lang === 'zh' ? '共建“中文+职业教育”跨国实训课程，国际版覆盖 11 个国家和地区。' : 'Cross-border vocational training portal covering 11 countries and regions.',
      action: () => onJumpCandidate('questions'),
    },
  ];

  const handleCheckIn = () => {
    if (checkedIn) return;
    setCheckedIn(true);
    setStreakDays((d) => d + 1);
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5">
      {/* Classic Nowcoder 3-Column Portal Grid */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN (2 cols): Channel & 10-Domain Quick Directory */}
        <aside className="hidden space-y-3 lg:col-span-2 lg:block">
          <div className="nc-card p-3">
            <div className="mb-2 flex items-center justify-between px-2 text-xs font-extrabold text-[#222222]">
              <span>{lang === 'zh' ? '求职实训导航' : 'Career Studio'}</span>
              <span className="text-[10px] font-semibold text-[#00B578]">{lang === 'zh' ? 'C 端' : 'C-End'}</span>
            </div>
            <div className="space-y-0.5 text-[13px]">
              {[
                { label: lang === 'zh' ? 'STAR 六维总览' : 'STAR Hub', icon: Sparkles, tab: 'overview' as CandidateTab },
                { label: lang === 'zh' ? 'AI 模拟面试舱' : 'AI Interview', icon: Video, tab: 'interview' as CandidateTab, hot: true },
                { label: lang === 'zh' ? 'DocDB 简历对齐' : 'DocDB Resume', icon: FileSearch, tab: 'resume' as CandidateTab },
                { label: lang === 'zh' ? '5万+ 真题图谱' : '50k+ Graph', icon: BookOpen, tab: 'questions' as CandidateTab },
                { label: lang === 'zh' ? 'AI 笔试刷题' : 'Coding OJ', icon: Code2, tab: 'coding' as CandidateTab },
                { label: lang === 'zh' ? 'STAR 精细复盘' : 'STAR Review', icon: PlayCircle, tab: 'review' as CandidateTab },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => onJumpCandidate(item.tab)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[#444444] transition hover:bg-[#EBFBF5] hover:font-semibold hover:text-[#00B578]"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-[#00B578]" />
                      <span>{item.label}</span>
                    </span>
                    {item.hot && (
                      <span className="nc-badge-hot rounded px-1 py-[1px] text-[9px] font-bold">HOT</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 10 Professional Domains */}
          <div className="nc-card p-3">
            <div className="mb-2 flex items-center justify-between px-2 text-xs font-extrabold text-[#222222]">
              <span>{lang === 'zh' ? '10 大专业题库' : '10 Domains'}</span>
              <span className="font-mono text-[10px] text-[#888888]">52k+</span>
            </div>
            <div className="space-y-0.5">
              {domains.map((d) => (
                <button
                  key={d.id}
                  onClick={() => onJumpCandidate('questions', '', d.id)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs text-[#555555] transition hover:bg-[#F5F7F9] hover:text-[#00B578]"
                >
                  <span className="truncate">{lang === 'zh' ? d.name : d.name_en}</span>
                  <span className="font-mono text-[10px] text-[#999999]">{d.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* B-End & Tech Shortcuts */}
          <div className="nc-card p-3">
            <div className="mb-2 px-2 text-xs font-extrabold text-[#222222]">
              {lang === 'zh' ? '企业版与工程大屏' : 'Enterprise & Labs'}
            </div>
            <div className="space-y-1 text-xs">
              <button
                onClick={() => onJumpEnterprise('report')}
                className="flex w-full items-center justify-between rounded-lg bg-[#EBFBF5]/70 px-2.5 py-2 font-semibold text-[#009E68] hover:bg-[#EBFBF5]"
              >
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> CatMind 360°
                </span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('mobile')}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 font-medium text-[#444444] hover:bg-[#F5F7F9] hover:text-[#00B578]"
              >
                <span className="flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-[#00B578]" /> {lang === 'zh' ? '桂林银行小程序' : 'Mobile 5-Stage'}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-[#CCCCCC]" />
              </button>
              <button
                onClick={() => onNavigate('tech')}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 font-medium text-[#444444] hover:bg-[#F5F7F9] hover:text-[#00B578]"
              >
                <span className="flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[#00B578]" /> {lang === 'zh' ? 'vLLM 百人压测' : 'vLLM 100-User Lab'}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-[#CCCCCC]" />
              </button>
            </div>
          </div>
        </aside>

        {/* CENTER COLUMN (7 cols): Hero Banner + 金刚区 + Tabbed Portal Feed */}
        <main className="space-y-4 lg:col-span-7">
          {/* Nowcoder Vibrant Emerald Hero Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#00A870] via-[#12B886] to-[#0EA5A4] p-6 text-white shadow-sm">
            <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 right-24 h-36 w-36 rounded-full bg-emerald-200/20 blur-xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>
                  {lang === 'zh'
                    ? '2027 校招备考季 · ACL / ICCV / VLDB / CVPR / IEEE JSAC 算法底座'
                    : '2027 Career Season · Powered by ACL / ICCV / VLDB / CVPR / IEEE JSAC'}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-[28px]">
                {lang === 'zh'
                  ? '用 NextView 职鉴练真题，大厂笔试面试更有底气'
                  : 'Practice with NextView. Ace Interviews with Confidence'}
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-emerald-50 sm:text-[13px]">
                {lang === 'zh'
                  ? '一套多模态底座打通「求职者 C 端五步进阶」与「企业 HR B 端 360° 可核验初筛」。集成 50,000+ 名企真题图谱、MIR 三级动态追问、非接触式 CHROM rPPG 心率门控与 vLLM 百人同面 1.06s 推理。'
                  : 'Unified multimodal engine bridging Candidate 5-Step Mastery and Enterprise 360° Traceable Screening with 50,000+ real questions, MIR Easy-to-Hard probing, CHROM rPPG SQI gating, and 1.06s vLLM serving.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => onJumpCandidate('interview')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#009E68] shadow-sm transition hover:bg-emerald-50"
                >
                  <Video className="h-4 w-4" />
                  <span>{lang === 'zh' ? '立即开启 AI 模拟面试' : 'Start AI Mock Interview'}</span>
                </button>
                <button
                  onClick={() => onJumpCandidate('resume')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/40 transition hover:bg-white/25"
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  <span>{lang === 'zh' ? 'DocDB 免费诊断简历' : 'Analyze My Resume'}</span>
                </button>
                <button
                  onClick={() => onJumpEnterprise('report')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/25 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-slate-900/40"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{lang === 'zh' ? '体验企业 HR 360° 报告' : 'Enterprise 360° Report'}</span>
                </button>
              </div>

              {/* Compact Proof Bar */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/20 pt-3.5 text-center sm:grid-cols-6">
                {[
                  ['36,000+', lang === 'zh' ? '注册用户' : 'Users'],
                  ['300+', lang === 'zh' ? '覆盖高校' : 'Universities'],
                  ['50,000+', lang === 'zh' ? '岗位真题' : 'Questions'],
                  ['97.99%', lang === 'zh' ? '一致性核查' : 'Consistency'],
                  ['1.06s', lang === 'zh' ? '百人同面' : '100-User TTFT'],
                  ['98.0%', lang === 'zh' ? '好评率' : 'Satisfaction'],
                ].map(([v, l]) => (
                  <div key={l}>
                    <div className="font-mono text-sm font-black sm:text-base">{v}</div>
                    <div className="text-[10px] text-emerald-100">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 金刚区: 5 Quick Functional Tiles */}
          <div className="nc-card grid grid-cols-2 gap-2 p-3 sm:grid-cols-5">
            {quickEntries.map((q) => {
              const Icon = q.icon;
              return (
                <button
                  key={q.title}
                  onClick={q.onClick}
                  className="group relative flex flex-col items-center rounded-xl p-2.5 text-center transition hover:bg-[#F5F7F9]"
                >
                  {q.badge && (
                    <span
                      className={`absolute right-2 top-1.5 rounded-full px-1.5 py-[1px] text-[9px] font-extrabold ${
                        q.badge === 'HOT'
                          ? 'nc-badge-hot'
                          : 'bg-[#EBFBF5] text-[#009E68]'
                      }`}
                    >
                      {q.badge}
                    </span>
                  )}
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${q.bg} transition group-hover:scale-105`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-2 text-xs font-bold text-[#222222] group-hover:text-[#00B578]">{q.title}</div>
                  <div className="mt-0.5 text-[10px] text-[#888888]">{q.sub}</div>
                </button>
              );
            })}
          </div>

          {/* Nowcoder-Style Tabbed Main Feed Card */}
          <div className="nc-card overflow-hidden">
            {/* Tab Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-[#EBEFF4] px-3.5">
              <div className="flex items-center gap-0.5 overflow-x-auto">
                {(
                  [
                    ['papers', lang === 'zh' ? '🔥 热门名企真题' : '🔥 Top Company Packs'],
                    ['posts', lang === 'zh' ? '💬 上岸面经广场' : '💬 Offer Stories'],
                    ['loops', lang === 'zh' ? '⚡ 双端五步闭环' : '⚡ Dual-Loop Flow'],
                    ['pilots', lang === 'zh' ? '🏆 五大试点标杆' : '🏆 5 Pilot Cases'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setFeedTab(id)}
                    className={`relative shrink-0 whitespace-nowrap px-2.5 py-3.5 text-[12.5px] transition ${
                      feedTab === id
                        ? 'font-extrabold text-[#00B578]'
                        : 'font-medium text-[#555555] hover:text-[#222222]'
                    }`}
                  >
                    {label}
                    {feedTab === id && (
                      <span className="absolute bottom-0 left-2.5 right-2.5 h-[2.5px] rounded-t-full bg-[#00B578]" />
                    )}
                  </button>
                ))}
              </div>
              <button
                onClick={() => onJumpCandidate('questions')}
                className="hidden shrink-0 whitespace-nowrap text-xs font-semibold text-[#00B578] hover:underline sm:inline"
              >
                {lang === 'zh' ? '全部真题 →' : 'All 50k+ →'}
              </button>
            </div>

            {/* Tab 1: Compact Company Exam Papers (Nowcoder Signature Grid) */}
            {feedTab === 'papers' && (
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                {papers.slice(0, 8).map((p) => (
                  <div
                    key={p.id}
                    className="nc-card-hover flex flex-col justify-between rounded-xl border border-[#EBEFF4] bg-white p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
                        style={{ backgroundColor: p.accent }}
                      >
                        {p.logo_text}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-[13px] font-bold text-[#222222]">{p.title}</h3>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#888888]">
                          <span>{p.company}</span>
                          <span>·</span>
                          <span>题目数 <strong className="text-[#333333]">{p.question_count}</strong></span>
                          <span
                            className={`rounded px-1.5 py-[1px] text-[10px] font-semibold ${
                              p.difficulty.includes('L3')
                                ? 'bg-[#FFF1F0] text-[#F54A45]'
                                : 'bg-[#EBFBF5] text-[#009E68]'
                            }`}
                          >
                            {p.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#F2F4F7] pt-2.5">
                      <div className="flex flex-wrap gap-1">
                        {p.tags.slice(0, 2).map((t) => (
                          <span key={t} className="rounded bg-[#F5F7F9] px-1.5 py-0.5 text-[10px] text-[#666666]">
                            {t}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={() =>
                          onLaunchInterview({
                            role: p.title,
                            scenario: p.difficulty,
                            language: p.scenario === 'english' ? 'English' : '普通话',
                            firstQuestion: p.sample_questions[0]?.q,
                          })
                        }
                        className="rounded-full bg-[#EBFBF5] px-3 py-1 text-[11px] font-bold text-[#009E68] transition hover:bg-[#00B578] hover:text-white"
                      >
                        AI 模拟面
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 2: Nowcoder Community Experience Feed (面经广场) */}
            {feedTab === 'posts' && (
              <div className="divide-y divide-[#F0F2F5]">
                {(lang === 'zh' ? EXPERIENCE_POSTS : EXPERIENCE_POSTS_EN).map((post) => {
                  const liked = Boolean(likedPosts[post.id]);
                  return (
                    <div key={post.id} className="p-4 transition hover:bg-[#FAFBFD]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold text-white"
                            style={{ backgroundColor: post.avatarBg }}
                          >
                            {post.author[0]}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-[#222222]">{post.author}</span>
                              <span className="rounded bg-[#EBFBF5] px-1.5 py-[1px] text-[10px] font-bold text-[#009E68]">
                                {post.tag}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#999999]">
                              {post.school} · {post.time}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            onLaunchInterview({
                              role: post.role,
                              scenario: post.scenario,
                              language: lang === 'en' || post.scenario === '跨境外语面' ? 'English' : '普通话',
                              firstQuestion: post.firstQ,
                            })
                          }
                          className="rounded-full border border-[#00B578]/40 bg-[#EBFBF5] px-3 py-1 text-[11px] font-bold text-[#009E68] hover:bg-[#00B578] hover:text-white"
                        >
                          {lang === 'zh' ? '练同款真题 →' : 'Practice Pack →'}
                        </button>
                      </div>

                      <h3 className="mt-2.5 text-sm font-extrabold text-[#222222]">{post.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#555555]">{post.excerpt}</p>

                      <div className="mt-3 flex items-center gap-4 text-[11px] text-[#888888]">
                        <button
                          onClick={() => setLikedPosts((p) => ({ ...p, [post.id]: !p[post.id] }))}
                          className={`inline-flex items-center gap-1 font-medium transition ${
                            liked ? 'text-[#00B578] font-bold' : 'hover:text-[#00B578]'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" /> {post.metrics.likes + (liked ? 1 : 0)}
                        </button>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3.5 w-3.5" /> {post.metrics.comments} {lang === 'zh' ? '讨论' : 'replies'}
                        </span>
                        <span>{lang === 'zh' ? '浏览' : 'Views'} {post.metrics.views}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 3: Dual-Loop 5-Step Interactive Overview */}
            {feedTab === 'loops' && (
              <div className="grid gap-4 p-4 md:grid-cols-2">
                <div className="rounded-xl border border-[#00B578]/30 bg-[#EBFBF5]/40 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#009E68]">
                      <UserCheck className="h-4 w-4" /> 求职者 C 端 · 五步进阶闭环
                    </span>
                    <button onClick={() => onJumpCandidate('overview')} className="text-[11px] font-bold text-[#00B578]">
                      进入工作台 →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      ['01', 'DocDB 简历与 JD 解析对齐', 'resume'],
                      ['02', '5万+ 跨领域真题图谱抽题', 'questions'],
                      ['03', 'MIR 三级动态追问 + rPPG 感知', 'interview'],
                      ['04', 'STAR 问题级复盘与填充词诊断', 'review'],
                      ['05', '薄弱项定制题单定向再练 (+18.4%)', 'review'],
                    ].map(([n, label, t]) => (
                      <button
                        key={n}
                        onClick={() => onJumpCandidate(t as CandidateTab)}
                        className="flex w-full items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-left text-xs font-semibold text-[#333333] ring-1 ring-[#EBEFF4] hover:ring-[#00B578]"
                      >
                        <span className="rounded bg-[#00B578] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">{n}</span>
                        <span className="flex-1">{label}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-[#999999]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      <Building2 className="h-4 w-4 text-[#00B578]" /> 企业 HR B 端 · 五步提效闭环
                    </span>
                    <button onClick={() => onJumpEnterprise('report')} className="text-[11px] font-bold text-[#00B578]">
                      进入企业版 →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      ['01', '自定义胜任力权重 ω_k 与防作弊规则', 'jobs'],
                      ['02', '万人简历智能初筛（自动滤除 42%）', 'screening'],
                      ['03', '多语种 7×24h 并发 AI 面试排期', 'screening'],
                      ['04', 'CatMind 360° 四流证据与 SQI 门控', 'report'],
                      ['05', 'HR 人工终审复核与合规审计留痕', 'report'],
                    ].map(([n, label, t]) => (
                      <button
                        key={n}
                        onClick={() => onJumpEnterprise(t as EnterpriseTab)}
                        className="flex w-full items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-left text-xs font-semibold text-[#333333] ring-1 ring-[#EBEFF4] hover:ring-[#00B578]"
                      >
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">{n}</span>
                        <span className="flex-1">{label}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-[#999999]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: 5 Pilot Landings */}
            {feedTab === 'pilots' && (
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                {pilots.map((pl) => (
                  <button
                    key={pl.org}
                    onClick={pl.action}
                    className="nc-card-hover rounded-xl border border-[#EBEFF4] bg-white p-4 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#222222]">{pl.org}</span>
                      <span className="rounded bg-[#EBFBF5] px-2 py-0.5 text-[10px] font-bold text-[#009E68]">
                        {pl.badge}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-bold text-[#00B578]">{pl.stat}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[#666666]">{pl.desc}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* RIGHT COLUMN (3 cols): Classic Nowcoder Check-In + Hot Top 5 + Enterprise & Academic Card */}
        <aside className="space-y-4 lg:col-span-3">
          {/* Interactive Daily Check-In & Personal Study Card */}
          <div className="nc-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#00B578] to-[#0EA5E9] text-sm font-black text-white">
                  {lang === 'zh' ? '陈' : 'C'}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-[#222222]">{lang === 'zh' ? '陈思远' : 'Chen Siyuan'}</span>
                    <span className="rounded bg-[#FFF7ED] px-1.5 py-[1px] text-[10px] font-bold text-[#EA580C]">
                      {lang === 'zh' ? 'Lv.6 冲刺Offer' : 'Lv.6 Offer Sprint'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#888888]">
                    {lang === 'zh' ? '北京邮电大学 · 目标 AI 算法岗' : 'BUPT · Target: AI Algorithm'}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F7F9] p-2.5 text-center">
              <div>
                <div className="font-mono text-base font-black text-[#00B578]">{streakDays}{lang === 'zh' ? '天' : 'd'}</div>
                <div className="text-[10px] text-[#777777]">{lang === 'zh' ? '连续实训' : 'Streak'}</div>
              </div>
              <div>
                <div className="font-mono text-base font-black text-[#222222]">88.6</div>
                <div className="text-[10px] text-[#777777]">{lang === 'zh' ? '模拟均分' : 'Avg Score'}</div>
              </div>
              <div>
                <div className="font-mono text-base font-black text-[#FF5C38]">+18.4%</div>
                <div className="text-[10px] text-[#777777]">{lang === 'zh' ? '情境提升' : 'Gain'}</div>
              </div>
            </div>

            <button
              onClick={handleCheckIn}
              className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
                checkedIn
                  ? 'bg-[#EBFBF5] text-[#009E68] ring-1 ring-[#00B578]/40'
                  : 'nc-btn-primary'
              }`}
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>
                {checkedIn
                  ? lang === 'zh'
                    ? '今日已打卡 · 职鉴值 +10 ✓'
                    : 'Checked In Today · +10 XP ✓'
                  : lang === 'zh'
                  ? '今日面试打卡 · 保持备考手感'
                  : 'Daily Interview Check-In'}
              </span>
            </button>

            <button
              onClick={() => onJumpCandidate('review')}
              className="mt-2 w-full rounded-xl border border-[#EBEFF4] py-2 text-xs font-semibold text-[#555555] hover:border-[#00B578] hover:text-[#00B578]"
            >
              {lang === 'zh' ? '查看上次 STAR 逐题复盘报告 →' : 'View Last STAR Review Report →'}
            </button>
          </div>

          {/* Nowcoder Iconic Hot Ranking List (热练榜 Top 5) */}
          <div className="nc-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#222222]">
                <Flame className="h-4 w-4 text-[#FF5C38]" />
                {lang === 'zh' ? '2027 校招真题热练榜' : '2027 Top Exam Packs'}
              </span>
              <span className="text-[10px] font-semibold text-[#999999]">{lang === 'zh' ? '实时更新' : 'Live'}</span>
            </div>
            <div className="space-y-2.5">
              {hotTop5.map((item) => {
                const paper = papers.find((p) => p.id === item.paperId);
                return (
                  <button
                    key={item.rank}
                    onClick={() => {
                      if (paper) {
                        onLaunchInterview({
                          role: paper.title,
                          scenario: paper.difficulty,
                          language: '普通话',
                          firstQuestion: paper.sample_questions[0]?.q,
                        });
                      } else {
                        onJumpCandidate('questions');
                      }
                    }}
                    className="group flex w-full items-start gap-2.5 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-black ${
                        item.rank === 1
                          ? 'bg-[#FF5C38] text-white'
                          : item.rank === 2
                          ? 'bg-[#FF8A2B] text-white'
                          : item.rank === 3
                          ? 'bg-[#F5B041] text-white'
                          : 'bg-[#F0F2F5] text-[#888888]'
                      }`}
                    >
                      {item.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="truncate text-xs font-semibold text-[#333333] group-hover:text-[#00B578]">
                          {item.title}
                        </span>
                        {item.tag && (
                          <span
                            className={`shrink-0 rounded px-1 text-[9px] font-bold ${
                              item.tag === '热'
                                ? 'bg-[#FFF1F0] text-[#F54A45]'
                                : 'bg-[#EBFBF5] text-[#009E68]'
                            }`}
                          >
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-[#999999]">{item.heat}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Enterprise & Academic Endorsement Card */}
          <div className="nc-card overflow-hidden">
            <div className="bg-[#1B2432] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#32CA99]">
                  {lang === 'zh' ? 'NextView 企业版 · 智能招聘' : 'NextView Enterprise HR'}
                </span>
                <ShieldCheck className="h-4 w-4 text-[#32CA99]" />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                {lang === 'zh'
                  ? '支持万人简历初筛（自动过滤 42%）、百人并发 AI 初面（1.06s）与 CatMind 360° 可回溯证据复核。'
                  : '10k+ batch screening (42% auto-filter), 100-user 1.06s AI interviews & CatMind 360° traceable evidence.'}
              </p>
              <button
                onClick={() => onJumpEnterprise('report')}
                className="mt-3 w-full rounded-lg bg-[#00B578] py-2 text-xs font-bold text-white hover:bg-[#009E68]"
              >
                {lang === 'zh' ? '进入 HR 360° 证据复核台 →' : 'Open HR 360° Evidence Console →'}
              </button>
            </div>
            <div className="space-y-2 p-3.5 text-[11px] text-[#555555]">
              <div className="flex items-center gap-1.5 font-bold text-[#222222]">
                <Award className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{lang === 'zh' ? '科研与信创底座背书' : 'Research & Patents Foundation'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['ACL Video-MMMU', 'ICCV MIR', 'VLDB DocDB', 'CVPR', 'ICCV VideoMiner', 'IEEE JSAC'].map((v) => (
                  <span key={v} className="rounded bg-[#F5F7F9] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#444444]">
                    {v}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-[#F0F2F5] pt-2 text-[10px] text-[#888888]">
                <span className="inline-flex items-center gap-1 text-[#009E68] font-semibold">
                  <Activity className="h-3 w-3" /> {lang === 'zh' ? '3 项已授权国家发明专利' : '3 Granted National Patents'}
                </span>
                <button onClick={() => onNavigate('tech')} className="font-bold text-[#00B578] hover:underline">
                  {lang === 'zh' ? '查看大屏 →' : 'Tech Lab →'}
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
