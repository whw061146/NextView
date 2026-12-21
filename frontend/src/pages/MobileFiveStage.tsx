import { useEffect, useState } from 'react';
import {
  Brain,
  Camera,
  CheckCircle2,
  FileEdit,
  Mic,
  RefreshCw,
  Signal,
  Smartphone,
  Sparkles,
  Video,
  Wifi,
} from 'lucide-react';

interface StroopItem {
  word: string;
  inkColor: string;
  inkName: string;
}

const STROOP_POOL: StroopItem[] = [
  { word: '红色', inkColor: '#2563EB', inkName: '蓝色' },
  { word: '绿色', inkColor: '#DC2626', inkName: '红色' },
  { word: '蓝色', inkColor: '#16A34A', inkName: '绿色' },
  { word: '黄色', inkColor: '#2563EB', inkName: '蓝色' },
  { word: '红色', inkColor: '#16A34A', inkName: '绿色' },
];

export function MobileFiveStage() {
  const [stage, setStage] = useState(0); // 0=welcome/net, 1=video, 2=voice, 3=game, 4=essay, 5=image, 6=done
  const [netProgress, setNetProgress] = useState(0);
  const [videoAns, setVideoAns] = useState('我非常认同桂林银行深耕县域经济与乡村振兴的使命，在实习期间曾深入18家基层网点梳理小微贷后预警指标。');
  const [voiceScored, setVoiceScored] = useState(false);

  // Playable Stroop cognitive mini-game state
  const [gameIdx, setGameIdx] = useState(0);
  const [gameCorrect, setGameCorrect] = useState(0);
  const [gameDone, setGameDone] = useState(false);
  const [gameStartTs, setGameStartTs] = useState(0);
  const [avgReactionMs, setAvgReactionMs] = useState(0);
  const [stroopFlash, setStroopFlash] = useState<'ok' | 'miss' | null>(null);

  const [essayAns, setEssayAns] = useState('第一，调研网点一线高频痛点并简化录入；第二，选取2家标杆网点试点示范省时效果；第三，建立培训与激励反馈闭环。');
  const [imageChecked, setImageChecked] = useState(false);

  useEffect(() => {
    if (stage !== 0) return;
    setNetProgress(15);
    const t = window.setInterval(() => {
      setNetProgress((p) => {
        if (p >= 100) {
          window.clearInterval(t);
          return 100;
        }
        return p + 17;
      });
    }, 260);
    return () => window.clearInterval(t);
  }, [stage]);

  const handleStroopPick = (pickedName: string) => {
    const cur = STROOP_POOL[gameIdx];
    const ok = pickedName === cur.inkName;
    const nextCorrect = gameCorrect + (ok ? 1 : 0);
    setGameCorrect(nextCorrect);
    setStroopFlash(ok ? 'ok' : 'miss');
    setTimeout(() => setStroopFlash(null), 450);

    if (gameIdx + 1 >= STROOP_POOL.length) {
      const elapsed = Date.now() - (gameStartTs || Date.now());
      setAvgReactionMs(Math.round(elapsed / STROOP_POOL.length));
      setGameDone(true);
    } else {
      setGameIdx(gameIdx + 1);
    }
  };

  const resetAll = () => {
    setStage(0);
    setVoiceScored(false);
    setGameIdx(0);
    setGameCorrect(0);
    setGameDone(false);
    setImageChecked(false);
  };

  const stepsMeta = [
    { idx: 1, title: 'AI 视频面试', icon: Video, desc: '实时摄像头与 MIR 语音追问' },
    { idx: 2, title: '语音评测', icon: Mic, desc: '普通话/粤语流畅度与亲和力打分' },
    { idx: 3, title: '认知游戏测评', icon: Brain, desc: 'Stroop 注意力抑制与反应时交互测评' },
    { idx: 4, title: '专业简答题', icon: FileEdit, desc: '限时基层业务场景结构化作答' },
    { idx: 5, title: '职业形象核验', icon: Camera, desc: '端庄职业形象与身份活体核验' },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8">
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left Context & Live Progress */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                标杆试点实景 · 桂林银行“兴星计划”
              </span>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                移动端小程序五环节全链路
              </span>
            </div>
            <h2 className="mt-2.5 text-2xl font-extrabold text-slate-900">
              移动端五环节智能招聘测评体验台
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              复现并升级文档图 7-1 桂林银行春招秋招“兴星计划”乡村振兴金融专项人才移动端流程：在 vLLM 百人同面 1.06s 底座支撑下，求职者用手机 10–20 分钟即可完成五环节全自动测评，系统自动过滤 42% 不匹配投递。
            </p>

            <div className="mt-5 space-y-2.5">
              {stepsMeta.map((s) => {
                const Icon = s.icon;
                const done = stage > s.idx;
                const active = stage === s.idx;
                return (
                  <button
                    key={s.idx}
                    onClick={() => {
                      if (s.idx === 3 && !gameStartTs) setGameStartTs(Date.now());
                      setStage(s.idx);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      active
                        ? 'border-[#00B578] bg-[#EBFBF5] ring-1 ring-[#00B578]/20'
                        : done
                        ? 'border-[#9EE7CE] bg-[#EBFBF5]/40'
                        : 'border-[#EBEFF4] bg-white hover:border-[#00B578]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-[#00B578] text-white'
                            : done
                            ? 'bg-[#32CA99] text-white'
                            : 'bg-[#F5F7F9] text-[#888888]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4.5 w-4.5" /> : <Icon className="h-4.5 w-4.5" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#222222]">
                          环节 {s.idx} · {s.title}
                        </div>
                        <div className="text-[11px] text-[#666666]">{s.desc}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#009E68]">
                      {active ? '进行中' : done ? '已完成' : '跳至此环节 →'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-xs text-slate-500">
                可直接操作右侧交互式手机原型，体验完整 5 环节（含可玩 Stroop 认知小游戏）！
              </div>
              <button
                onClick={resetAll}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> 重置体验
              </button>
            </div>
          </div>
        </div>

        {/* Right: Interactive Mobile Device Mockup */}
        <div className="flex justify-center lg:col-span-6">
          <div className="w-[375px] overflow-hidden rounded-[44px] border-[10px] border-slate-900 bg-white shadow-2xl ring-1 ring-slate-300">
            {/* Status Bar */}
            <div className="flex items-center justify-between bg-white px-6 pb-2 pt-3 text-[11px] font-bold text-slate-800">
              <span>16:14</span>
              <div className="h-4 w-24 rounded-full bg-slate-900" />
              <div className="flex items-center gap-1.5 text-slate-700">
                <Signal className="h-3 w-3" />
                <Wifi className="h-3 w-3" />
                <span className="rounded bg-slate-900 px-1 text-[9px] text-white">89</span>
              </div>
            </div>

            {/* Mini-program header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
              <span className="flex items-center gap-1 text-xs font-bold text-slate-800">
                <Smartphone className="h-3.5 w-3.5 text-blue-600" /> NextView 小程序
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                ••• | ◉
              </span>
            </div>

            {/* Screen Body */}
            <div className="min-h-[580px] bg-slate-50/70 p-4">
              {stage === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-gradient-to-br from-[#00B578] via-[#14B88A] to-[#0EA5A4] p-5 text-white shadow-md">
                    <div className="text-sm font-medium text-blue-100">您好，欢迎来到</div>
                    <div className="mt-0.5 text-2xl font-extrabold tracking-tight">NextView</div>
                    <div className="mt-3 h-1 w-8 rounded-full bg-white/70" />
                  </div>

                  <div className="space-y-3 rounded-2xl bg-white p-4 shadow-xs ring-1 ring-slate-100">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="h-2.5 w-2.5 rounded-full border-2 border-blue-500" /> 应聘公司
                      </div>
                      <div className="mt-1 pl-4 text-sm font-bold text-slate-900">桂林银行</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="h-2.5 w-2.5 rounded-full border-2 border-blue-500" /> 应聘岗位
                      </div>
                      <div className="mt-1 pl-4 text-sm font-bold text-slate-900">“兴星计划”乡村振兴金融专项人才</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="h-2.5 w-2.5 rounded-full border-2 border-blue-500" /> 预计用时
                      </div>
                      <p className="mt-1 pl-4 text-xs leading-relaxed text-slate-700">
                        本次面试有 <strong>AI视频面试、语音评测、AI游戏测评、简答题、形体展示</strong> 五个环节，大约需要 10–20 分钟。
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${Math.min(100, netProgress)}%` }}
                      />
                    </div>
                    <p className="text-center text-[11px] text-slate-500">
                      {netProgress < 100
                        ? '系统正在进行网络与音视频环境检测，请耐心等候...'
                        : '✅ 网络延迟 18ms · vLLM 并发节点已连接就绪'}
                    </p>
                    <button
                      onClick={() => setStage(1)}
                      disabled={netProgress < 100}
                      className="mt-2 w-full rounded-full bg-[#00B578] py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68] disabled:opacity-50"
                    >
                      开始五环节智能测评（1/5）
                    </button>
                  </div>
                </div>
              )}

              {stage === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-700">
                    <span>环节 1/5 · AI 视频面试</span>
                    <span className="font-mono">rPPG 74 BPM</span>
                  </div>
                  <div className="rounded-2xl bg-slate-900 p-4 text-white">
                    <div className="flex items-center justify-between text-[10px] text-emerald-400">
                      <span>● LIVE 人脸 ROI 锁定中</span>
                      <span>SQI = 0.89</span>
                    </div>
                    <p className="mt-3 text-xs font-semibold leading-relaxed text-blue-100">
                      AI 面试官：请结合你的实践经历，谈谈你为什么申请桂林银行“兴星计划”乡村振兴专项岗位？
                    </p>
                  </div>
                  <textarea
                    value={videoAns}
                    onChange={(e) => setVideoAns(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800"
                  />
                  <button
                    onClick={() => setStage(2)}
                    className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white"
                  >
                    提交视频作答 → 进入语音评测（2/5）
                  </button>
                </div>
              )}

              {stage === 2 && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-blue-700">环节 2/5 · 普通话 / 粤语语音评测</div>
                  <div className="rounded-2xl bg-white p-4 shadow-xs ring-1 ring-slate-100">
                    <div className="text-[11px] font-semibold text-slate-500">请清晰朗读以下服务话术：</div>
                    <p className="mt-2 text-sm font-bold leading-relaxed text-slate-900">
                      “您好，欢迎来到桂林银行乡村振兴普惠服务窗口，我将为您详细介绍农户小额信用贷的线上申请流程与利率优惠政策。”
                    </p>
                  </div>
                  <button
                    onClick={() => setVoiceScored(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 py-4 text-xs font-bold text-white shadow-sm"
                  >
                    <Mic className="h-4 w-4" />
                    <span>{voiceScored ? '已完成语音采录（可重新评测）' : '点击模拟语音朗读评测'}</span>
                  </button>
                  {voiceScored && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                      <div className="font-bold">✅ 语音评测得分：94.5 分</div>
                      <div className="mt-1 text-[11px]">发音清晰度 96 · 语速适中（192字/分）· 亲和力强 · 0 填充词</div>
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setGameStartTs(Date.now());
                      setStage(3);
                    }}
                    className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white"
                  >
                    进入认知游戏测评（3/5）
                  </button>
                </div>
              )}

              {stage === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-700">
                    <span>环节 3/5 · AI 认知游戏测评（Stroop）</span>
                    <span className="font-mono">{Math.min(gameIdx + 1, STROOP_POOL.length)}/{STROOP_POOL.length}</span>
                  </div>

                  {!gameDone ? (
                    <div className="rounded-2xl bg-white p-5 text-center shadow-xs ring-1 ring-slate-100">
                      <div className="text-xs text-slate-500">
                        请忽略文字含义，快速选出下方大字的<strong>「实际墨水颜色」</strong>！
                      </div>
                      <div
                        className="my-6 text-5xl font-black tracking-widest"
                        style={{ color: STROOP_POOL[gameIdx].inkColor }}
                      >
                        {STROOP_POOL[gameIdx].word}
                      </div>
                      <div className="mb-3 h-4 text-[11px] font-bold">
                        {stroopFlash === 'ok' && <span className="text-[#00B578]">✓ 反应准确！</span>}
                        {stroopFlash === 'miss' && <span className="text-[#F54A45]">× 注意选「墨水颜色」哦！</span>}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {['红色', '蓝色', '绿色'].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleStroopPick(opt)}
                            className="rounded-xl border border-slate-200 bg-slate-50 py-3 text-xs font-extrabold text-slate-800 transition active:scale-95 hover:border-blue-500 hover:bg-blue-50"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                      <Sparkles className="mx-auto h-7 w-7 text-emerald-600" />
                      <div className="mt-2 text-base font-extrabold text-emerald-900">认知游戏测评完成！</div>
                      <div className="mt-1 font-mono text-xs text-emerald-800">
                        正确率 {Math.round((gameCorrect / STROOP_POOL.length) * 100)}% ({gameCorrect}/{STROOP_POOL.length}) · 平均反应时 {avgReactionMs} ms
                      </div>
                      <button
                        onClick={() => setStage(4)}
                        className="mt-4 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white"
                      >
                        进入专业简答题（4/5）
                      </button>
                    </div>
                  )}
                </div>
              )}

              {stage === 4 && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-blue-700">环节 4/5 · 业务情境简答题</div>
                  <div className="rounded-2xl bg-white p-4 text-xs font-semibold leading-relaxed text-slate-800 ring-1 ring-slate-100">
                    如果基层网点员工对新上线的数字化信贷系统有抵触心理，请分 3 点简述你的落地推进策略：
                  </div>
                  <textarea
                    value={essayAns}
                    onChange={(e) => setEssayAns(e.target.value)}
                    rows={5}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed"
                  />
                  <button
                    onClick={() => setStage(5)}
                    className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white"
                  >
                    提交简答 → 职业形象核验（5/5）
                  </button>
                </div>
              )}

              {stage === 5 && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-blue-700">环节 5/5 · 职业形象与活体核验</div>
                  <div className="rounded-2xl bg-slate-900 p-6 text-center text-white">
                    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-emerald-400 bg-slate-800">
                      <Camera className="h-10 w-10 text-emerald-400" />
                    </div>
                    <div className="mt-3 text-xs font-semibold text-slate-200">
                      请正视镜头保持自然微笑 · 仪容仪表与活体核验
                    </div>
                  </div>
                  <button
                    onClick={() => setImageChecked(true)}
                    className="w-full rounded-xl bg-teal-600 py-3 text-xs font-bold text-white"
                  >
                    {imageChecked ? '✅ 核验通过（着装得体 · 活体一致）' : '执行一键职业形象与活体核验'}
                  </button>
                  {imageChecked && (
                    <button
                      onClick={() => setStage(6)}
                      className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white"
                    >
                      完成并提交全部五环节测评
                    </button>
                  )}
                </div>
              )}

              {stage === 6 && (
                <div className="space-y-4 pt-6 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900">五环节 AI 面试已全部提交！</h3>
                  <p className="text-xs leading-relaxed text-slate-500">
                    您的数据已通过 GB/T 35273 脱敏加密传输至桂林银行招聘复核台，系统已自动生成 CatMind 360° 能力证据报告。
                  </p>
                  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-4 text-left text-xs ring-1 ring-slate-200">
                    <div>视频与语义：<strong className="text-blue-700">91.2 分</strong></div>
                    <div>语音亲和度：<strong className="text-teal-700">94.5 分</strong></div>
                    <div>认知反应力：<strong className="text-indigo-700">{Math.round((gameCorrect / STROOP_POOL.length) * 100)}% 准确</strong></div>
                    <div>形象与风控：<strong className="text-emerald-700">无风险通过</strong></div>
                  </div>
                  <button
                    onClick={resetAll}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-700"
                  >
                    重新演示五环节流程
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
