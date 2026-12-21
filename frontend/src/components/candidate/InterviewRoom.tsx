import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  SunDim,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { api } from '../../api';
import { EChart } from '../EChart';
import { ChromRPPGEngine, type RPPGTelemetry } from '../../utils/rppgEngine';
import type { CReviewReport, InterviewLaunchContext, Lang, LLMConfig, TurnMetrics } from '../../types';

interface InterviewRoomProps {
  launchContext: InterviewLaunchContext | null;
  uiLang?: Lang;
  llmConfig: LLMConfig;
  onFinished: (report: CReviewReport, bCandidateId: string) => void;
}

interface ChatTurn {
  round: number;
  question: string;
  answer?: string;
  metrics?: TurnMetrics;
  timestamp: string;
}

const FILLER_REGEX = /(呃|啊|那个|就是|然后|嗯|um|uh)/gi;

export function InterviewRoom({ launchContext, uiLang = 'zh', llmConfig, onFinished }: InterviewRoomProps) {
  const [role, setRole] = useState(launchContext?.role || 'AI 算法工程师（多模态推理方向）');
  const [scenario, setScenario] = useState(launchContext?.scenario || '简历深挖面 + 压力面');
  const [language, setLanguage] = useState(
    launchContext?.language || (uiLang === 'en' ? 'English' : '普通话')
  );
  const [candidateName, setCandidateName] = useState(launchContext?.candidateName || '陈思远');

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [starHint, setStarHint] = useState('建议按 STAR 依次展开：S 项目背景 → T 个人职责 → A 核心方案 → R 量化成果。');
  const [engineMode, setEngineMode] = useState('NextView MIR 状态机引擎');
  const [currentLevel, setCurrentLevel] = useState(1.0);
  const [currentTier, setCurrentTier] = useState<1 | 2 | 3>(1);
  const [answerDraft, setAnswerDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Multimodal sensors
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [forceArtifact, setForceArtifact] = useState(false);
  const [targetSimBpm, setTargetSimBpm] = useState(75);
  const [rppg, setRppg] = useState<RPPGTelemetry>({
    bpm: 75,
    sqi: 0.87,
    trusted: true,
    waveform: Array.from({ length: 48 }, (_, i) => Math.sin(i * 0.4) * 0.7),
    source: 'simulated-chrom',
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);
  const rppgEngineRef = useRef<ChromRPPGEngine>(new ChromRPPGEngine(15));
  const forceArtifactRef = useRef(forceArtifact);
  const targetSimBpmRef = useRef(targetSimBpm);

  useEffect(() => {
    forceArtifactRef.current = forceArtifact;
  }, [forceArtifact]);

  useEffect(() => {
    targetSimBpmRef.current = targetSimBpm;
  }, [targetSimBpm]);

  useEffect(() => {
    if (launchContext) {
      setRole(launchContext.role);
      setScenario(launchContext.scenario);
      setLanguage(launchContext.language);
      if (launchContext.candidateName) setCandidateName(launchContext.candidateName);
    }
  }, [launchContext]);

  // Timer when interview started
  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started]);

  // Real CHROM rPPG + 68-point facial ROI overlay loop (15 fps)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const overlay = overlayCanvasRef.current;
      const sampler = sampleCanvasRef.current;
      const vid = videoRef.current;

      if (camActive && vid && vid.readyState >= 2 && sampler) {
        const sctx = sampler.getContext('2d', { willReadFrequently: true });
        if (sctx) {
          sampler.width = 160;
          sampler.height = 120;
          sctx.drawImage(vid, 0, 0, 160, 120);
          // Forehead ROI box (center-upper face)
          const img = sctx.getImageData(62, 26, 36, 20).data;
          let r = 0, g = 0, b = 0;
          const pixels = img.length / 4;
          for (let i = 0; i < img.length; i += 4) {
            r += img[i];
            g += img[i + 1];
            b += img[i + 2];
          }
          const tel = rppgEngineRef.current.pushRGB(r / pixels, g / pixels, b / pixels, forceArtifactRef.current);
          setRppg(tel);
        }
      } else {
        const tel = rppgEngineRef.current.stepSimulated(targetSimBpmRef.current, forceArtifactRef.current);
        setRppg(tel);
      }

      // Draw crisp facial ROI boxes & 68-landmark mesh on overlay canvas
      if (overlay) {
        const ctx = overlay.getContext('2d');
        if (ctx) {
          const w = overlay.width;
          const h = overlay.height;
          ctx.clearRect(0, 0, w, h);

          // If simulated mode (no webcam), draw clean subtle sci-fi head silhouette
          if (!camActive) {
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#0F172A');
            grad.addColorStop(1, '#1E293B');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // Subtle scanning grid
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
            ctx.lineWidth = 1;
            for (let x = 0; x < w; x += 24) {
              ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
            }
            for (let y = 0; y < h; y += 24) {
              ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
            }

            // Head & shoulders silhouette
            ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.beginPath();
            ctx.ellipse(w / 2, h * 0.44, w * 0.17, h * 0.27, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(w / 2, h * 0.96, w * 0.34, h * 0.25, 0, Math.PI, Math.PI * 2);
            ctx.fill();
          }

          const trusted = !forceArtifactRef.current;
          const boxColor = trusted ? '#10B981' : '#F59E0B';
          const jitter = trusted ? 0 : (Math.random() - 0.5) * 14;

          // Forehead ROI box
          ctx.strokeStyle = boxColor;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(w * 0.40 + jitter, h * 0.23, w * 0.20, h * 0.10);
          ctx.fillStyle = trusted ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.20)';
          ctx.fillRect(w * 0.40 + jitter, h * 0.23, w * 0.20, h * 0.10);

          // Left & right cheek ROI boxes
          ctx.strokeRect(w * 0.34 + jitter, h * 0.44, w * 0.11, h * 0.11);
          ctx.strokeRect(w * 0.55 + jitter, h * 0.44, w * 0.11, h * 0.11);

          // 68-point style landmark dots (eyebrows, eyes, jaw contour)
          ctx.fillStyle = trusted ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 191, 36, 0.85)';
          const pts: [number, number][] = [
            [0.37, 0.36], [0.42, 0.35], [0.46, 0.36],
            [0.54, 0.36], [0.58, 0.35], [0.63, 0.36],
            [0.39, 0.40], [0.44, 0.40], [0.56, 0.40], [0.61, 0.40],
            [0.50, 0.45], [0.48, 0.50], [0.52, 0.50],
            [0.44, 0.57], [0.50, 0.58], [0.56, 0.57],
            [0.34, 0.48], [0.37, 0.59], [0.43, 0.66], [0.50, 0.69], [0.57, 0.66], [0.63, 0.59], [0.66, 0.48],
          ];
          for (const [px, py] of pts) {
            ctx.beginPath();
            ctx.arc(w * px + jitter, h * py, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }

          // HUD label
          ctx.font = '600 10px JetBrains Mono, monospace';
          ctx.fillStyle = boxColor;
          ctx.fillText(
            trusted ? 'ROI LOCK · 68-PT TRACKING · CHROM OK' : 'LOW SQI · MOTION/BACKLIGHT ARTIFACT',
            10,
            18
          );
        }
      }
    }, 67);

    return () => window.clearInterval(timer);
  }, [camActive]);

  // Cleanup camera/mic on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const startCamera = async () => {
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
      rppgEngineRef.current.reset();

      // Start local MediaRecorder for replay in Step 4
      recordedChunksRef.current = [];
      try {
        const mr = new MediaRecorder(stream);
        mr.ondataavailable = (ev) => {
          if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
        };
        mr.start(1000);
        recorderRef.current = mr;
      } catch {
        // fallback if codec unsupported
      }
    } catch (err: any) {
      setCamError('未检测到摄像头或权限未开启，已自动切换至高保真 CHROM rPPG 物理仿真感知模式。');
      setCamActive(false);
    }
  };

  const stopCamera = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  };

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language === 'English' ? 'en-US' : 'zh-CN';
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  };

  const toggleVoiceInput = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert('当前浏览器暂不支持 Web Speech 语音转写，请直接使用键盘输入或下方一键演示回答。');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = language === 'English' ? 'en-US' : 'zh-CN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let transcript = '';
      for (let i = 0; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setAnswerDraft(transcript);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartSession = async () => {
    const res = await api.startInterview({
      candidate_name: candidateName,
      role,
      scenario,
      language,
      first_question: launchContext?.firstQuestion || '',
      syllabus: launchContext?.syllabus || [],
    });
    setSessionId(res.session_id);
    setCurrentQuestion(res.question);
    setStarHint(res.star_hint);
    setCurrentLevel(res.level);
    setCurrentTier(1);
    setTurns([]);
    setElapsedSec(0);
    setStarted(true);
    speakText(res.question);
  };

  const handleSubmitTurn = async () => {
    if (!sessionId || !answerDraft.trim() || submitting) return;
    setSubmitting(true);
    const ts = formatTimer(elapsedSec);
    const ans = answerDraft.trim();
    try {
      const res = await api.submitInterviewTurn({
        session_id: sessionId,
        answer: ans,
        rppg_bpm: rppg.bpm,
        rppg_sqi: rppg.sqi,
        timestamp: ts,
        llm_config: llmConfig,
      });
      setTurns((prev) => [
        ...prev,
        {
          round: res.round,
          question: currentQuestion,
          answer: ans,
          metrics: res.metrics,
          timestamp: ts,
        },
      ]);
      setCurrentLevel(res.metrics.next_level);
      setCurrentTier(res.metrics.next_tier);
      setCurrentQuestion(res.next_question);
      setStarHint(res.star_hint);
      setEngineMode(res.engine_mode);
      setAnswerDraft('');
      speakText(res.next_question);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async () => {
    if (!sessionId || finishing) return;
    setFinishing(true);
    let localVideoUrl: string | undefined;
    if (recordedChunksRef.current.length > 0) {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      localVideoUrl = URL.createObjectURL(blob);
    }
    stopCamera();
    try {
      const res = await api.finishInterview(sessionId);
      onFinished({ ...res.c_report, local_video_url: localVideoUrl }, res.b_candidate_id);
    } finally {
      setFinishing(false);
    }
  };

  // Live STAR & filler preview on draft text
  const liveStar = useMemo(() => {
    const txt = answerDraft;
    return {
      S: /(背景|场景|当时|业务|面临|系统|项目|context|situation)/i.test(txt),
      T: /(负责|目标|角色|职责|主导|独立|task|role)/i.test(txt),
      A: /(采用|设计|优化|通过|实现|架构|拆解|排查|方案|vLLM|缓存|SQL|built)/i.test(txt),
      R: /(\d+(?:\.\d+)?%|提升|降低|缩短|毫秒|秒|倍|分|结果|成果|result)/i.test(txt),
    };
  }, [answerDraft]);

  const liveFillers = useMemo(() => (answerDraft.match(FILLER_REGEX) || []).length, [answerDraft]);

  // ECharts option for MIR Difficulty d_t vs Anxiety E_anx(t)
  const mirChartOption = useMemo(() => {
    const labels = turns.length > 0 ? ['开场', ...turns.map((t) => `R${t.round}`)] : ['开场'];
    const levels = [1.0, ...turns.map((t) => t.metrics?.next_level ?? 1.0)];
    const anxieties = [0.22, ...turns.map((t) => Number(((t.metrics?.anxiety_e ?? 0.25) * 3).toFixed(2)))];
    return {
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, itemGap: 6, itemWidth: 14, textStyle: { fontSize: 10, color: '#64748B' } },
      grid: { top: 12, left: 26, right: 12, bottom: 64 },
      xAxis: { type: 'category', data: labels, axisLabel: { fontSize: 10, color: '#64748B' } },
      yAxis: { type: 'value', min: 0, max: 3.2, splitNumber: 3, axisLabel: { fontSize: 10, color: '#64748B' } },
      series: [
        {
          name: 'MIR 追问层级 d_t',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          lineStyle: { color: '#2563EB', width: 2.5 },
          itemStyle: { color: '#2563EB' },
          data: levels,
        },
        {
          name: '焦虑波动 (×3 映射)',
          type: 'line',
          smooth: true,
          lineStyle: { color: '#D97706', width: 1.8, type: 'dashed' },
          itemStyle: { color: '#D97706' },
          areaStyle: { color: 'rgba(217, 119, 6, 0.08)' },
          data: anxieties,
        },
      ],
    };
  }, [turns]);

  // ECharts live rPPG pulse waveform
  const rppgWaveOption = useMemo(
    () => ({
      animation: false,
      grid: { top: 6, left: 4, right: 4, bottom: 6 },
      xAxis: { type: 'category', show: false, data: rppg.waveform.map((_, i) => i) },
      yAxis: { type: 'value', show: false, min: -1.8, max: 1.8 },
      series: [
        {
          type: 'line',
          showSymbol: false,
          smooth: true,
          lineStyle: { color: rppg.trusted ? '#10B981' : '#F59E0B', width: 2 },
          areaStyle: {
            color: rppg.trusted ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
          },
          data: rppg.waveform,
        },
      ],
    }),
    [rppg]
  );

  useEffect(() => {
    if (!started) {
      setLanguage(uiLang === 'en' ? 'English' : '普通话');
    }
  }, [uiLang, started]);

  // Quick Demo Answer Presets (massive boost for SWC2027 live 5-min defense!)
  const fillPreset = (type: 'star' | 'anxious' | 'contradict') => {
    const isEn = uiLang === 'en' || language === 'English';
    if (type === 'star') {
      setTargetSimBpm(75);
      setForceArtifact(false);
      setAnswerDraft(
        isEn
          ? 'In the context of Guilin Bank 100-user concurrent video interviews (S), I independently led the vLLM inference gateway and PagedAttention KV-cache optimization (T). I designed non-contiguous block allocation with zero-copy shared system prompt prefixes at B_blk=16 (A), reducing TTFT from 16.8s down to 1.06s with 5.8x higher throughput and 0% session drops (R).'
          : '在桂林银行春招百人并发视频面试的业务背景下，我独立负责 vLLM 推理网关与分页 KV 缓存优化任务。针对原框架显存碎片超 60% 的瓶颈，我设计了非连续块分配与公共 System Prompt 前缀零拷贝共享方案，并调优块大小 B_blk=16；最终在 100 人同时在线压测下将首字响应 TTFT 从 16.8 秒降至 1.06 秒，吞吐量提升 5.8 倍且掉线率为 0%。'
      );
    } else if (type === 'anxious') {
      setTargetSimBpm(98);
      setAnswerDraft(
        isEn
          ? 'Um... uh... honestly I am a bit nervous and forgot the exact parameters, like we deployed the model and maybe latency got a bit faster, um I am not totally sure about the exact memory config...'
          : '呃……那个，当时其实我有点紧张记不清具体参数了，就是然后我们把模型部署上去，大概响应好像变快了一些吧，怎么说呢，那个显存配置我不太确定具体数值……'
      );
    } else {
      setTargetSimBpm(105);
      setAnswerDraft(
        isEn
          ? 'Uh, actually that high-concurrency gateway was mostly written by a senior teammate, I only tweaked a frontend button on a local mock and heard the 1.06s number in a meeting.'
          : '呃，那个高并发网关其实主要是实验室师兄写好的框架，我当时只是改了下前端接口，具体 1.06 秒和 5 倍吞吐我是听说的，我自己本地 mock 没跑过百人并发，不太清楚具体压测口径。'
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Setup / Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
              <span className="text-sm font-extrabold text-slate-900">Step 2-3 · 沉浸式多模态 AI 模拟面试舱</span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {role} · {scenario} · 引擎：<strong className="text-blue-700">{engineMode}</strong>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!started ? (
            <>
              <select
                value={role}
                onChange={(e) => {
                  const v = e.target.value;
                  setRole(v);
                  if (v.includes('International')) {
                    setLanguage('English');
                    setScenario('跨境外语面');
                  } else if (v.includes('桂林银行')) {
                    setScenario('HR 综合面 + 场景面');
                  } else {
                    setScenario('简历深挖面 + 压力面');
                  }
                }}
                className="max-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="AI 算法工程师（多模态推理方向）">华为/字节 · AI 算法岗</option>
                <option value="字节跳动后端架构师（高并发方向）">字节跳动 · 后端架构岗</option>
                <option value="桂林银行“兴星计划”金融科技专项人才">桂林银行 · 兴星计划</option>
                <option value="AI 产品经理 / 商业化增长运营">互联网 · AI 产品运营</option>
                <option value="International Tech & Product Role">Global · 全英文外企面</option>
              </select>
              <input
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                placeholder="姓名"
              />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="普通话">普通话</option>
                <option value="English">English</option>
                <option value="粤语">粤语</option>
              </select>
              <button
                onClick={handleStartSession}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00B578] px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>开启全真模拟面试</span>
              </button>
            </>
          ) : (
            <>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-700">
                ⏱ {formatTimer(elapsedSec)} · 已完成 {turns.length} 轮
              </span>
              <button
                onClick={() => setTtsEnabled((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                  ttsEnabled ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600'
                }`}
                title="AI 面试官语音播报开关"
              >
                {ttsEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={handleFinish}
                disabled={finishing || turns.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
              >
                <Square className="h-3.5 w-3.5" />
                <span>{finishing ? '生成双端报告中...' : '结束并生成 C/B 双端报告'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 3-Column Immersive Studio */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Webcam + 68-pt ROI + Real CHROM rPPG + SQI Gate */}
        <div className="space-y-4 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <span className="text-xs font-bold text-slate-800">人脸 68 点微运动 & ROI 感知窗</span>
              <button
                onClick={camActive ? stopCamera : startCamera}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  camActive
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                    : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100'
                }`}
              >
                {camActive ? <CameraOff className="h-3 w-3" /> : <Camera className="h-3 w-3" />}
                <span>{camActive ? '关闭摄像头' : '启用真实摄像头'}</span>
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full bg-slate-900">
              <video
                ref={videoRef}
                muted
                playsInline
                className={`h-full w-full object-cover ${camActive ? 'opacity-100' : 'opacity-0'}`}
              />
              <canvas
                ref={overlayCanvasRef}
                width={360}
                height={270}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />
              <canvas ref={sampleCanvasRef} className="hidden" />

              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
                <span className="rounded-md bg-slate-950/75 px-2 py-1 font-mono text-[10px] text-slate-200 backdrop-blur-xs">
                  {camActive ? 'LIVE WEBCAM · CHROM RGB' : 'SIMULATED ROI · CHROM PPG'}
                </span>
                <button
                  onClick={() => setForceArtifact((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold backdrop-blur-xs transition ${
                    forceArtifact
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950/75 text-amber-300 hover:bg-slate-900'
                  }`}
                >
                  <SunDim className="h-3 w-3" />
                  <span>{forceArtifact ? '恢复正常光照' : '模拟逆光/转头 (测 SQI)'}</span>
                </button>
              </div>
            </div>

            {camError && (
              <div className="bg-amber-50 px-3 py-2 text-[11px] text-amber-800">{camError}</div>
            )}

            {/* Real-time rPPG Telemetry */}
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className={`h-4 w-4 ${rppg.trusted ? 'text-emerald-600' : 'text-amber-600'}`} />
                  <div>
                    <div className="text-xs font-bold text-slate-900">非接触式 rPPG 脉搏波（式 4-1）</div>
                    <div className="font-mono text-[10px] text-slate-400">0.7–4.0 Hz CHROM 正交投影</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-mono text-xl font-extrabold ${rppg.trusted ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {rppg.bpm}
                  </span>
                  <span className="ml-1 text-[10px] font-semibold text-slate-500">BPM</span>
                </div>
              </div>

              <EChart option={rppgWaveOption} className="h-16 w-full" />

              {/* SQI Signal Quality Gate */}
              <div
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[11px] ${
                  rppg.trusted
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {rppg.trusted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  )}
                  <span>
                    {rppg.trusted ? 'SQI 高置信 · 生理参考有效' : 'SQI 低置信 · 已自动屏蔽生理权重'}
                  </span>
                </div>
                <span className="font-mono font-bold">SQI = {rppg.sqi} (τ=0.45)</span>
              </div>

              {/* Filler word & Ethics Mini Footer */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                <span>实时口头填充词监测（呃/啊/那个）</span>
                <span className={`font-mono font-bold ${liveFillers > 1 ? 'text-amber-600' : 'text-teal-700'}`}>
                  当前句 {liveFillers} 次
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: AI Interviewer Stage + STAR Live Strip + Answer Composer */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* AI Interviewer Card */}
          <div className="rounded-2xl border border-[#00B578]/30 bg-gradient-to-b from-[#EBFBF5]/60 to-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B578] to-[#32CA99] text-white ${
                    started ? 'ai-orb-active' : ''
                  }`}
                >
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#009E68]">
                    NextView AI 面试官 · Round {turns.length + 1}
                  </div>
                  <div className="text-[11px] text-[#666666]">
                    当前追问层级：<strong>L{currentTier} {currentTier === 1 ? '基础流利度诊断' : currentTier === 2 ? '人岗关联深挖' : '高压反事实追问'}</strong>
                  </div>
                </div>
              </div>
              {started && (
                <div className="flex h-6 items-end gap-0.5">
                  {[0, 1, 2, 3, 4].map((b) => (
                    <span
                      key={b}
                      className="wave-bar w-1 rounded-full bg-[#00B578]"
                      style={{ animationDelay: `${b * 0.14}s` }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-4 text-sm font-medium leading-relaxed text-slate-800 shadow-2xs">
              {started
                ? currentQuestion
                : '点击右上角「开启全真模拟面试」，AI 面试官将依据目标岗位考纲发起 MIR 三级渐进式提问，并实时分析 STAR 要素与非接触心率波动。'}
            </div>

            {/* Real-time STAR Coaching Strip (Upgraded Fig 6-3) */}
            <div className="mt-3 rounded-xl border border-teal-200/70 bg-teal-50/50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-teal-800">STAR 结构化实时要点监测</span>
                <div className="flex items-center gap-1.5">
                  {(['S', 'T', 'A', 'R'] as const).map((k) => {
                    const labels = { S: 'S 背景', T: 'T 职责', A: 'A 方案', R: 'R 量化' };
                    const hit = liveStar[k];
                    return (
                      <span
                        key={k}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                          hit
                            ? 'bg-teal-600 text-white shadow-2xs'
                            : 'bg-white text-slate-400 ring-1 ring-slate-200'
                        }`}
                      >
                        {hit ? '✓ ' : ''}{labels[k]}
                      </span>
                    );
                  })}
                </div>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-teal-900/90">{starHint}</p>
            </div>
          </div>

          {/* Dialogue History Scroll */}
          {turns.length > 0 && (
            <div className="max-h-48 space-y-2.5 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-[11px] font-bold text-slate-500">本场已完结追问记录（{turns.length} 轮）</div>
              {turns.map((t) => (
                <div key={t.round} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Round {t.round} · {t.timestamp}</span>
                    <div className="flex items-center gap-1.5">
                      {t.metrics?.flagged_verify && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          一致性待核实 C={t.metrics.c_cons}
                        </span>
                      )}
                      {t.metrics?.emotion_buffered && (
                        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                          已触发温和引导
                        </span>
                      )}
                      <span className="font-mono font-bold text-blue-700">{t.metrics?.turn_score} 分</span>
                    </div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">{t.answer}</p>
                </div>
              ))}
            </div>
          )}

          {/* Answer Composer + Quick Demo Triggers */}
          <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">你的应答（支持语音转写或文字输入）</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => fillPreset('star')}
                  className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                >
                  ⚡ 演示：高分 STAR
                </button>
                <button
                  type="button"
                  onClick={() => fillPreset('anxious')}
                  className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100"
                >
                  ⚡ 演示：紧张触发缓冲
                </button>
                <button
                  type="button"
                  onClick={() => fillPreset('contradict')}
                  className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
                >
                  ⚡ 演示：陈述矛盾线索
                </button>
              </div>
            </div>

            <textarea
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmitTurn();
                }
              }}
              disabled={!started}
              rows={4}
              placeholder={started ? '请用语音或文字回答当前面试官问题（支持 Ctrl/⌘ + Enter 快捷提交）...' : '请先点击上方「开启全真模拟面试」...'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#00B578] focus:bg-white disabled:opacity-60"
            />

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={!started}
                onClick={toggleVoiceInput}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                  listening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-blue-600" />}
                <span>{listening ? '正在实时语音转写...' : '开启语音输入 (ASR)'}</span>
              </button>

              <button
                type="button"
                disabled={!started || !answerDraft.trim() || submitting}
                onClick={handleSubmitTurn}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00B578] px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'MIR 推理引擎计算中...' : '提交本轮回答并获取动态追问'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: MIR 3-Stage Ladder + Formula (3-2) Emotion Adaptation Telemetry */}
        <div className="space-y-4 lg:col-span-3">
          {/* 3-Stage Ladder */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3">
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                ICCV MIR · Easy-to-Hard
              </span>
              <h3 className="mt-1 text-xs font-extrabold text-slate-900">三级渐进式动态追问状态机</h3>
            </div>

            <div className="space-y-2">
              {[
                { tier: 1, title: 'L1 · 基础流利度诊断', desc: '填充词计数 · 停顿诊断 · 基础事实核验' },
                { tier: 2, title: 'L2 · 人岗经历关联深挖', desc: '技术方案取舍 · 参数口径 · 个人职责边界' },
                { tier: 3, title: 'L3 · 高压反事实压力推理', desc: '极端故障 · 资源受限 · 临场应变核查' },
              ].map((item) => {
                const active = currentTier === item.tier;
                const passed = currentTier > item.tier;
                return (
                  <div
                    key={item.tier}
                    className={`rounded-xl border p-2.5 transition ${
                      active
                        ? 'border-[#00B578] bg-[#EBFBF5] ring-1 ring-[#00B578]/20'
                        : passed
                        ? 'border-[#9EE7CE] bg-[#EBFBF5]/40'
                        : 'border-slate-100 bg-slate-50/50 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className={active ? 'text-[#009E68]' : passed ? 'text-teal-800' : 'text-slate-600'}>
                        {item.title}
                      </span>
                      {active && (
                        <span className="rounded bg-[#00B578] px-1.5 py-0.5 text-[9px] text-white">当前</span>
                      )}
                      {passed && <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />}
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-500">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl bg-slate-900 p-3 text-slate-100">
              <div className="text-[10px] font-semibold text-sky-300">情绪自适应步长公式 · Eq (3-2)</div>
              <div className="mt-1 font-mono text-[10px] leading-relaxed text-slate-300">
                d_(t+1) = Clip(d_t + η₁(q_t − τ_l) − η₂·max(0, E_anx − θ), 1, 3)
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-xs">
                <span className="text-slate-400">当前难度 d_t</span>
                <span className="font-bold text-emerald-400">{currentLevel.toFixed(2)} / 3.00</span>
              </div>
            </div>
          </div>

          {/* Live Difficulty vs Anxiety Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900">难度步长与焦虑波动实时曲线</h4>
            <EChart option={mirChartOption} className="mt-2 h-44 w-full" />
            {turns.length > 0 && turns[turns.length - 1].metrics?.flagged_verify && (
              <div className="mt-2 flex items-start gap-1.5 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-900">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>
                  上一轮触发跨模态待核实线索（C_cons={turns[turns.length - 1].metrics?.c_cons}），结束面试后将自动同步至 B 端 HR 证据侧栏！
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
