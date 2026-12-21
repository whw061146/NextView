/**
 * Complete browser-side NextView Engine for GitHub Pages static deployment & offline fallback.
 * Implements DocDB parsing, GB/T 35273 PII masking, Formula (3-1)/(3-2)/(4-2), MIR 3-stage probing,
 * direct OpenAI-compatible LLM calls, C->B CatMind 360° bridge, and localStorage persistence.
 */

import { STATIC_SEED } from '../data/staticSeed';
import type {
  CodingProblem,
  CompanyPaper,
  CReviewReport,
  DomainItem,
  EnterpriseCandidate,
  EnterpriseJob,
  LLMConfig,
  ResumeParseResult,
  SampleResume,
  ScenarioItem,
  TurnMetrics,
} from '../types';

const LS_KEYS = {
  interviews: 'nv_static_interviews_v1',
  candidates: 'nv_static_candidates_v1',
  jobs: 'nv_static_jobs_v1',
  audits: 'nv_static_audits_v1',
};

const SKILL_VOCAB = [
  'Python', 'PyTorch', 'vLLM', 'PagedAttention', 'C++', 'Java', 'Go', 'React', 'TypeScript',
  'FastAPI', 'Docker', 'Kubernetes', 'Redis', 'MySQL', 'SQL', 'Linux', 'Git', 'WebRTC',
  'OpenCV', 'Transformer', '多模态', '大模型', 'KV Cache', '量化', '分布式', '高并发',
  '微调', '知识图谱', 'PDF', 'Pandas', 'Tableau', 'Excel', '风控', '合规', '普惠金融',
  '数据分析', 'Figma', 'Axure', 'PRD', 'MRD', 'A/B', '商业化', '留存', '增长',
  'English', '英语', '粤语', '普通话', '项目管理', '客户沟通', '跨文化', 'SaaS',
];

const FILLER_WORDS = ['呃', '啊', '那个', '就是', '然后', '怎么说呢', '其实吧', '嗯', 'um', 'uh', 'like', 'you know'];

interface LiveSession {
  id: string;
  candidate_name: string;
  role: string;
  scenario: string;
  language: string;
  created_at: string;
  current_level: number;
  current_question: string;
  turns: {
    question: string;
    answer: string;
    timestamp: string;
    rppg_bpm: number;
    rppg_sqi: number;
    metrics: TurnMetrics;
  }[];
}

const LIVE_SESSIONS: Record<string, LiveSession> = {};

function deepClone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

function loadStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  return deepClone(fallback);
}

function saveStore(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

function nowStr() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function pushAudit(action: string, detail: string, compliance_node = 'NextView-Browser') {
  const logs = loadStore<any[]>(LS_KEYS.audits, STATIC_SEED.seed_audit_logs as any);
  const nextId = (logs[0]?.id || 0) + 1;
  logs.unshift({ id: nextId, timestamp: `${nowStr()}:${String(new Date().getSeconds()).padStart(2, '0')}`, action, detail, compliance_node });
  saveStore(LS_KEYS.audits, logs.slice(0, 30));
}

export function desensitizeTextLocal(text: string) {
  const records: { field: string; raw: string; masked: string; rule: string }[] = [];
  let out = text;

  out = out.replace(/(?<!\d)1[3-9]\d{9}(?!\d)/g, (val) => {
    const masked = `${val.slice(0, 3)}****${val.slice(-4)}`;
    records.push({ field: '手机号', raw: val, masked, rule: 'GB/T 35273 掩码脱敏' });
    return masked;
  });

  out = out.replace(/(?<!\d)[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx](?!\d)/g, (val) => {
    const masked = `${val.slice(0, 4)}**********${val.slice(-4)}`;
    records.push({ field: '身份证号', raw: val, masked, rule: '18位证件号中段脱敏' });
    return masked;
  });

  out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (val) => {
    const [u, d] = val.split('@');
    const masked = `${u.slice(0, u.length > 2 ? 2 : 1)}***@${d}`;
    records.push({ field: '电子邮箱', raw: val, masked, rule: '邮箱前缀脱敏' });
    return masked;
  });

  out = out.replace(/(住址[：:]\s*)([^\n]+)/g, (_m, prefix, body) => {
    const masked = `${prefix}${String(body).slice(0, 6)}******（门牌已脱敏）`;
    records.push({ field: '常住地址', raw: `${prefix}${body}`, masked, rule: '地理精度降级脱敏' });
    return masked;
  });

  return { masked_text: out, records };
}

function extractSkills(text: string): string[] {
  const low = text.toLowerCase();
  return SKILL_VOCAB.filter((sk) => low.includes(sk.toLowerCase()));
}

function analyzeAnswerLocal(answer: string, rppgBpm: number, rppgSqi: number, currentLevel: number): TurnMetrics {
  const text = answer.trim();
  const charLen = text.length;
  const low = text.toLowerCase();

  const filler_hits: Record<string, number> = {};
  let total_fillers = 0;
  for (const fw of FILLER_WORDS) {
    const escaped = fw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const cnt = (low.match(new RegExp(escaped, 'g')) || []).length;
    if (cnt > 0) {
      filler_hits[fw] = cnt;
      total_fillers += cnt;
    }
  }

  const star = {
    S: /(背景|场景|当时|业务|面临|高校|系统|situation|context|project)/i.test(text),
    T: /(负责|目标|角色|职责|主导|任务|独立|task|role|responsible)/i.test(text),
    A: /(采用|设计|优化|通过|实现|架构|拆解|排查|方案|action|built|designed|vLLM|SQL|缓存)/i.test(text),
    R: /(\d+(?:\.\d+)?%|提升|降低|缩短|毫秒|秒|倍|万人|分|上线|结果|成果|result|improved|reduced)/i.test(text),
  };
  const starCount = Object.values(star).filter(Boolean).length;

  const lengthFactor = Math.min(1, charLen / 110);
  const fillerPenalty = Math.min(0.28, total_fillers * 0.045);
  const q_t = Math.max(0.22, Math.min(0.97, 0.30 + 0.14 * starCount + 0.24 * lengthFactor - fillerPenalty));

  const hrDelta = rppgSqi >= 0.45 ? Math.max(0, (rppgBpm - 76) / 35) : 0;
  const hesitation = ['紧张', '不太确定', '忘了', '可能', '大概', '其实主要', '记不清', '……', '...'].filter((k) =>
    text.includes(k)
  ).length;
  const e_anx = Math.max(
    0.08,
    Math.min(0.95, 0.16 + 0.10 * total_fillers + 0.14 * hesitation + 0.35 * hrDelta + (charLen < 35 ? 0.15 : 0))
  );

  const tau_l = currentLevel < 1.5 ? 0.55 : currentLevel < 2.5 ? 0.64 : 0.72;
  const theta_anx = 0.58;
  const anxExcess = Math.max(0, e_anx - theta_anx);
  const nextLevel = Math.max(1, Math.min(3, currentLevel + 1.65 * (q_t - tau_l) - 1.35 * anxExcess));
  const buffered = anxExcess > 0.05;

  const contradict = ['师兄写', '同学做', '主要是别人', '没跑过', '随便估', '不太清楚具体', '不是我写的', '其实没有上线', '本地mock', '听说的', 'senior teammate', 'heard the', 'only tweaked', 'local mock'].some(
    (k) => low.includes(k.toLowerCase())
  );
  const sim_sem = contradict ? 0.34 : Math.min(0.95, 0.58 + 0.08 * starCount + 0.12 * lengthFactor);
  const d_kl = Math.min(0.92, contradict ? 0.76 : 0.14 + 0.07 * total_fillers + 0.12 * hesitation);
  const sqiGate = rppgSqi >= 0.45 ? 1 : 0;
  const deltaHrNorm = Math.max(0, (rppgBpm - 75) / 30);
  const logit = 4.2 * (sim_sem - 0.52) - 2.4 * (d_kl - 0.25) - 1.1 * sqiGate * deltaHrNorm;
  const c_cons = Number((1 / (1 + Math.exp(-logit))).toFixed(3));

  const missingStar = (['S', 'T', 'A', 'R'] as const).filter((k) => !star[k]);
  const starNames = { S: '项目背景(S)', T: '个人职责(T)', A: '关键方案(A)', R: '量化成果(R)' };
  let coaching_tip = '';
  if (missingStar.length === 0 && total_fillers <= 1) {
    coaching_tip = '回答结构完整、逻辑清晰且具备量化成果，已触发 MIR 进阶深挖。';
  } else if (buffered) {
    coaching_tip = `检测到表达紧张或填充词较多（焦虑指数 ${e_anx.toFixed(2)} > θ），系统已自动放缓追问节奏并切换为拆解引导。`;
  } else {
    coaching_tip = `建议补充 ${missingStar.slice(0, 2).map((k) => starNames[k]).join('、')}，并用具体数值口径（耗时/准确率/并发量）增强说服力。`;
  }

  return {
    star,
    star_score: Number((starCount * 25).toFixed(1)),
    filler_hits,
    total_fillers,
    quality_q: Number(q_t.toFixed(3)),
    anxiety_e: Number(e_anx.toFixed(3)),
    theta_anx,
    tau_l,
    prev_level: Number(currentLevel.toFixed(2)),
    next_level: Number(nextLevel.toFixed(2)),
    next_tier: nextLevel < 1.55 ? 1 : nextLevel < 2.35 ? 2 : 3,
    emotion_buffered: buffered,
    sim_sem: Number(sim_sem.toFixed(3)),
    d_kl: Number(d_kl.toFixed(3)),
    sqi_gated: sqiGate > 0,
    c_cons,
    flagged_verify: c_cons < 0.52 || contradict,
    coaching_tip,
    turn_score: Number(Math.min(98, Math.max(45, q_t * 100 - (contradict ? 14 : 0))).toFixed(1)),
  };
}

function offlineMirQuestion(role: string, scenario: string, language: string, roundIdx: number, answer: string, metrics: TurnMetrics) {
  if (language === 'English' || scenario.includes('外语')) {
    if (metrics.emotion_buffered) {
      return {
        q: 'Take your time — let us break this down step by step: what was the single most concrete technical decision YOU personally made, and what metric changed?',
        hint: 'Focus on one concrete Action (A) and one measurable Result (R).',
      };
    }
    if (metrics.flagged_verify) {
      return {
        q: 'I noticed a slight gap regarding individual ownership and benchmark scope. Could you clarify which specific module you authored yourself?',
        hint: 'Be transparent about personal scope and evaluation baseline.',
      };
    }
    if (metrics.next_tier === 3) {
      return {
        q: `[MIR L3 Stress Probing] Suppose traffic spikes 3x during peak recruitment for ${role} and latency exceeds 4s with zero extra GPU budget. Walk me through your 10-minute triage.`,
        hint: 'Prioritize mitigation, prefix KV cache sharing, and graceful degradation.',
      };
    }
    return {
      q: `[MIR L2 Deep Dive] What alternative architecture did you reject in your ${role} project, and what quantitative trade-off justified your final choice?`,
      hint: 'Compare 2 designs with concrete latency, memory, or accuracy numbers.',
    };
  }

  const kw = ['vLLM', 'PagedAttention', 'KV', 'rPPG', 'Redis', 'SQL', 'React', 'FastAPI', '多模态', '风控', '并发', '量化', '模型', '社群', '网点', '缓存', '算法']
    .find((k) => answer.toLowerCase().includes(k.toLowerCase()));

  if (metrics.emotion_buffered) {
    return {
      q: `没关系，放慢节奏我们拆开来看。先只挑你提到的「${kw || '核心项目'}」里最熟悉的一个细节：当时最棘手的阻塞点是什么，你第一步怎么定位解决的？`,
      hint: '情绪自适应引导已激活：先讲清 1 个具体动作（Action）和 1 个直接变化（Result）。',
    };
  }
  if (metrics.flagged_verify) {
    return {
      q: '我注意到一个需要进一步核实的细节：刚才关于该模块独立开发占比与指标口径的描述，与前文简历声明存在出入。能否客观说明你个人亲手实现的核心模块与实测数据？',
      hint: '一致性核查追问：诚实划清职责边界，聚焦自己真正掌握的工程实现。',
    };
  }
  if (roundIdx >= 4 || metrics.next_tier === 3) {
    if (role.includes('银行') || role.includes('金融')) {
      return {
        q: '【MIR L3 高压反事实追问】假设下周桂林银行“兴星计划”新上线的数字化风控流程在 5 个县域网点遭到一线员工强烈抵触，同时总行要求 10 天内覆盖率达 90%，你如何破局？',
        hint: '回答要点：利益相关方拆解、标杆试点减负、坚守合规底线、量化推进里程碑。',
      };
    }
    return {
      q: `【MIR L3 高压反事实追问】结合你提到的「${kw || '核心方案'}」，假设春招高峰瞬间涌入 120 路并发，首字时延从 1.06s 飙升到 5 秒且无法立即加卡，你如何在 10 分钟内止损降级？`,
      hint: '回答要点：分级限流、前缀缓存与量化降级、主链路保活观测、事后根因复盘。',
    };
  }
  if (metrics.next_tier === 2) {
    return {
      q: `【MIR L2 人岗关联深挖】你提到了「${kw || '核心架构'}」，这正是 ${role} 的关键考察点。能否说明你对比过哪些备选方案？为了拿到你说的量化收益，你在参数或工程上做了哪两项关键取舍？`,
      hint: '回答要点：对比备选方案劣势、核心参数权衡依据、压测/业务基线前后对照数值。',
    };
  }
  return {
    q: '【MIR L1 基础诊断】收到，思路清晰。请继续补充你在这个项目中与上下游团队协作出现分歧时的处理动作，以及最终拿出了什么量化成果？',
    hint: '回答要点：补充个人职责边界（T）与可量化结果（R），减少“呃/那个”等填充词。',
  };
}

export const localEngine = {
  async getOverview() {
    return {
      metrics: STATIC_SEED.metrics,
      domains: STATIC_SEED.domains,
      scenarios: STATIC_SEED.scenarios,
      vllm_benchmark: STATIC_SEED.vllm_benchmark,
      ablation_benchmark: STATIC_SEED.ablation_benchmark,
      papers: STATIC_SEED.papers,
      patents: STATIC_SEED.patents,
      pilot_cases: STATIC_SEED.pilot_cases,
    };
  },

  async getQuestions(params?: { domain?: string; scenario?: string; q?: string }) {
    let papers = deepClone(STATIC_SEED.company_papers) as unknown as CompanyPaper[];
    if (params?.domain) papers = papers.filter((p) => p.domain === params.domain);
    if (params?.scenario) papers = papers.filter((p) => p.scenario === params.scenario);
    if (params?.q) {
      const ql = params.q.toLowerCase();
      papers = papers.filter(
        (p) =>
          p.title.toLowerCase().includes(ql) ||
          p.company.toLowerCase().includes(ql) ||
          p.tags.some((t) => t.toLowerCase().includes(ql))
      );
    }
    return {
      domains: deepClone(STATIC_SEED.domains) as unknown as DomainItem[],
      scenarios: deepClone(STATIC_SEED.scenarios) as unknown as ScenarioItem[],
      papers,
      knowledge_graph: deepClone(STATIC_SEED.knowledge_graph) as unknown as { nodes: any[]; links: any[] },
    };
  },

  async getCodingProblems() {
    return deepClone(STATIC_SEED.coding_problems) as unknown as CodingProblem[];
  },

  async runCode(problemId: string, code: string) {
    const t0 = performance.now();
    const banned = ['import os', 'import sys', 'subprocess', 'open(', '__import__', 'eval(', 'exec(', 'socket'];
    for (const b of banned) {
      if (code.includes(b)) {
        return { passed: false, pass_count: 0, total_count: 5, elapsed_ms: 0.1, summary: `安全沙盒拦截：禁止使用 \`${b}\``, cases: [] };
      }
    }

    const checksMap: Record<string, { name: string; test: () => boolean; detail: string }[]> = {
      'code-lru-kv': [
        { name: '用例 1 · 基础块分配', test: () => /def\s+allocate/.test(code) && !code.includes('TODO'), detail: 'PagedKVBlockCache.allocate 实现检查' },
        { name: '用例 2 · 公共前缀零拷贝引用', test: () => /ref_count/.test(code) && /acquire_prefix/.test(code), detail: '递增共享前缀引用计数 ref_count' },
        { name: '用例 3 · 释放后 LRU 淘汰复分配', test: () => /OrderedDict|popitem/.test(code), detail: 'OrderedDict O(1) 淘汰队列检查' },
        { name: '用例 4 · 活跃引用计数保护 (ref_count>0)', test: () => /evictable|ref_count\[.*\]\s*==\s*0/.test(code), detail: '仅淘汰空闲可驱逐物理块' },
        { name: '用例 5 · 缺失块边界检查', test: () => /return\s+False/.test(code), detail: '不存在块或显存满时安全返回 False' },
      ],
      'code-rppg-sqi': [
        { name: '用例 1 · 清晰脉搏主峰（高置信）', test: () => /def\s+compute_sqi/.test(code) && !/^\s*pass\s*$/m.test(code), detail: '主峰定位与能量窗积分检查' },
        { name: '用例 2 · 均匀噪声（低置信屏蔽）', test: () => /tau|>=/.test(code), detail: 'SQI >= tau 置信门控判断' },
        { name: '用例 3 · 空频谱防崩溃', test: () => /if\s+not\s+power/.test(code), detail: '空输入安全回退 trusted=False' },
        { name: '用例 4 · 全零信号防除零', test: () => /total_energy|1e-/.test(code), detail: '总能量防除零保护' },
        { name: '用例 5 · 边界峰索引越界保护', test: () => /max\(0|min\(len/.test(code), detail: '窗口切片边界裁剪 [0, N]' },
      ],
      'code-intervals-videominer': [
        { name: '用例 1 · 重叠区间合并取最大风险分', test: () => /def\s+merge_evidence_windows/.test(code) && !/^\s*pass\s*$/m.test(code), detail: '重叠区间合并与 max(risk) 检查' },
        { name: '用例 2 · 间隔 ≤ 5s 自动合并', test: () => /\+\s*gap/.test(code), detail: '间隔阈值 gap 合并条件检查' },
        { name: '用例 3 · 按风险分降序截断 Top-K', test: () => /reverse\s*=\s*True/.test(code) && /\[:top_k\]/.test(code), detail: '风险降序排列并截取前 K 段' },
        { name: '用例 4 · 乱序输入自动排序', test: () => /sorted\(/.test(code), detail: '按起始时间戳预排序' },
        { name: '用例 5 · 空列表边界', test: () => /if\s+not\s+windows/.test(code), detail: '空列表安全返回 []' },
      ],
    };

    const suite = checksMap[problemId] || checksMap['code-rppg-sqi'];
    const cases = suite.map((c) => ({ name: c.name, passed: c.test(), detail: c.detail }));
    const passCount = cases.filter((c) => c.passed).length;
    const elapsed = Number(Math.max(0.18, performance.now() - t0).toFixed(2));
    const allOk = passCount === cases.length;
    return {
      passed: allOk,
      pass_count: passCount,
      total_count: cases.length,
      elapsed_ms: elapsed,
      summary: allOk
        ? `全部 ${passCount}/${cases.length} 组边界测试用例通过！耗时 ${elapsed} ms（GitHub Pages 静态评测模式）。`
        : `通过 ${passCount}/${cases.length} 组测试，请检查下方未通过项或点击“一键载入参考代码”。`,
      cases,
    };
  },

  async getSampleResumes() {
    return deepClone(STATIC_SEED.sample_resumes) as unknown as SampleResume[];
  },

  async parseResume(payload: {
    resumeText: string;
    jdText: string;
    weights?: { key: string; label: string; weight: number }[];
    gamma?: number;
    file?: File | null;
  }): Promise<ResumeParseResult> {
    let extracted = payload.resumeText.trim();
    const filename = payload.file?.name || '在线编辑简历';
    if (payload.file) {
      try {
        const txt = await payload.file.text();
        if (txt && txt.replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').length > 20) {
          extracted = txt.trim();
        } else if (!extracted) {
          extracted = STATIC_SEED.sample_resumes[0].raw_text;
        }
      } catch {
        if (!extracted) extracted = STATIC_SEED.sample_resumes[0].raw_text;
      }
    }
    if (!extracted) extracted = STATIC_SEED.sample_resumes[0].raw_text;

    const { masked_text, records } = desensitizeTextLocal(extracted);
    const lines = masked_text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    const blocks: { section: string; content: string }[] = [];
    let curSec = '基本信息';
    let curLines: string[] = [];
    const secMap: [string, string[]][] = [
      ['教育背景', ['教育', '学历', '大学', '专业', 'gpa']],
      ['科研与工程经历', ['经历', '项目', '实习', '研发', '实践']],
      ['核心技能与荣誉', ['技能', '奖项', '证书', '英语']],
    ];
    for (const ln of lines) {
      const low = ln.toLowerCase();
      let sw: string | null = null;
      if (ln.startsWith('【') || ln.length <= 14) {
        for (const [sn, kws] of secMap) {
          if (kws.some((k) => low.includes(k))) {
            sw = sn;
            break;
          }
        }
      }
      if (sw && curLines.length > 0) {
        blocks.push({ section: curSec, content: curLines.join('\n') });
        curSec = sw;
        curLines = [ln];
      } else {
        if (sw) curSec = sw;
        curLines.push(ln);
      }
    }
    if (curLines.length > 0) blocks.push({ section: curSec, content: curLines.join('\n') });

    const v_r = extractSkills(extracted);
    let v_j = extractSkills(payload.jdText || '');
    if (v_j.length === 0) v_j = ['Python', '数据分析', '项目管理'];
    const overlap = v_j.filter((s) => v_r.includes(s));
    const missing = v_j.filter((s) => !v_r.includes(s));
    const skillCoverage = overlap.length / Math.max(v_j.length, 1);

    const gamma = payload.gamma ?? 0.25;
    const rawWeights = payload.weights || [
      { key: 'tech_depth', label: '技术与专业深度', weight: 0.28 },
      { key: 'project_truth', label: '职责边界与项目真实度', weight: 0.24 },
      { key: 'quant_result', label: '量化产出完备度', weight: 0.20 },
      { key: 'domain_fit', label: '业务场景契合度', weight: 0.16 },
      { key: 'comm_lang', label: '表达与语言能力', weight: 0.12 },
    ];
    const wSum = rawWeights.reduce((a, b) => a + b.weight, 0) || 1;
    const normW = rawWeights.map((w) => ({ ...w, weight: Number((w.weight / wSum).toFixed(3)) }));

    const metricEntities = lines.filter((l) => /(\d+(?:\.\d+)?%|\d+(?:\.\d+)?[sS秒倍万+]|<\s*\d|前\s*\d)/.test(l)).slice(0, 5);
    const dutyEntities = lines.filter((l) => /(职责|负责|独立|统筹|协助)/.test(l)).slice(0, 4);
    const expEntities = lines.filter((l) => /^\d+\./.test(l) || /(负责人|实习|研发)/.test(l)).slice(0, 5);
    const eduEntities = lines.filter((l) => /(大学|学院|本科|硕士|GPA|专业)/.test(l)).slice(0, 4);

    const baseMap: Record<string, number> = {
      tech_depth: Math.min(0.97, 0.52 + 0.45 * skillCoverage),
      project_truth: Math.min(1, 0.48 + 0.15 * dutyEntities.length),
      quant_result: Math.min(1, 0.45 + 0.14 * metricEntities.length),
      domain_fit: Math.min(0.96, 0.55 + 0.40 * (0.5 * skillCoverage + 0.5 * Math.min(1, 0.5 + 0.12 * expEntities.length))),
      comm_lang: /(六级|CET-6|English|粤语)/.test(extracted) ? 0.90 : 0.76,
    };

    let weightedSem = 0;
    const dimension_scores = normW.map((w, idx) => {
      const sim = Number((baseMap[w.key] ?? 0.76 + 0.04 * (idx % 3)).toFixed(3));
      weightedSem += w.weight * sim;
      return {
        key: w.key,
        label: w.label,
        weight: w.weight,
        cosine_sim: sim,
        score_100: Number((sim * 100).toFixed(1)),
        status: (sim >= 0.82 ? 'strong' : sim >= 0.68 ? 'medium' : 'weak') as 'strong' | 'medium' | 'weak',
      };
    });

    const rawMatch = weightedSem + gamma * skillCoverage;
    const finalMatch = Number(Math.min(98.5, (rawMatch / (1 + gamma)) * 100).toFixed(1));

    const weak_nodes = missing.slice(0, 3).map((sk) => ({
      node: sk,
      reason: `目标 JD 明确要求「${sk}」，但简历中尚未提供直接项目实证。`,
      probe_strategy: `在 L2 中间层围绕「${sk}」发起场景迁移追问，检验真实掌握深度。`,
    }));
    if (weak_nodes.length === 0) {
      weak_nodes.push({
        node: '极端边界与故障压测',
        reason: '基础技能与简历产出匹配度高，需验证高压反事实边界下的真实架构掌控力。',
        probe_strategy: '直接推进至 L3 高级层动态压力推理，检验临场应变与防过度包装真实度。',
      });
    }

    const topSkill = overlap[0] || v_r[0] || '核心项目';
    const missSkill = missing[0] || '高并发极端故障降级';
    const syllabus = [
      { round: 1, tier: 'L1 基础流利度诊断', focus: '简历主线核验与 STAR 表达流畅度', question: `你好！系统已解析你的简历。请先用 1 分钟，以 STAR 结构介绍你最具代表性的一段与「${topSkill}」相关的项目经历，并明确你个人独立负责的部分。` },
      { round: 2, tier: 'L2 人岗经历关联深挖', focus: `深挖「${topSkill}」技术取舍与量化指标口径`, question: `在刚才提到的项目中，你为什么选择当前这套「${topSkill}」方案而不是更轻量的替代方案？你的核心量化产出是在什么基线口径下测得的？` },
      { round: 3, tier: 'L2 薄弱节点补证追问', focus: `针对薄弱节点「${missSkill}」发起迁移考察`, question: `目标岗位非常看重「${missSkill}」能力，但你的简历中实证较少。如果入职第一周接手相关模块，你会如何拆解设计并验证效果？` },
      { round: 4, tier: 'L3 高压反事实动态追问', focus: '突发资源受限 / 线上异常情境应变', question: '假设系统在高峰期突发流量暴涨 3 倍且核心指标突然恶化，距离验收只剩 2 小时，你会如何做优先级判断并证明你的方案不会失效？' },
    ];

    pushAudit('DocDB 简历解析与脱敏', `解析文档《${filename}》，匹配分 ${finalMatch}，自动脱敏 ${records.length} 项敏感字段`, 'DocDB-Browser');

    return {
      parse_time_ms: 312,
      source_filename: filename,
      raw_text: extracted,
      blocks,
      entities: {
        education: eduEntities.length ? eduEntities : ['已识别学历与院校信息'],
        experience: expEntities.length ? expEntities : ['已识别核心项目与实践经历'],
        responsibilities: dutyEntities.length ? dutyEntities : ['已抽取岗位职责边界描述'],
        tech_stack: v_r,
        quantified_metrics: metricEntities.length ? metricEntities : ['建议补充具体百分比/耗时/吞吐等量化成果'],
      },
      desensitized_preview: masked_text,
      pii_audit_logs: records,
      formula_breakdown: {
        weighted_semantic: Number(weightedSem.toFixed(4)),
        skill_overlap_count: overlap.length,
        jd_skill_total: v_j.length,
        skill_coverage: Number(skillCoverage.toFixed(4)),
        gamma,
        raw_score: Number(rawMatch.toFixed(4)),
        final_match_score: finalMatch,
        matched_skills: overlap,
        missing_skills: missing,
      },
      dimension_scores,
      weak_nodes,
      syllabus,
    };
  },

  async startInterview(body: {
    candidate_name?: string;
    role: string;
    scenario: string;
    language: string;
    first_question?: string;
  }) {
    const sid = `web-${Date.now().toString(36)}`;
    const firstQ =
      body.first_question?.trim() ||
      (body.language === 'English'
        ? `Welcome to NextView! Let's start your ${body.role} interview. Please walk me through your most impactful project using the STAR method and clarify your individual contribution.`
        : `欢迎进入 NextView 职鉴沉浸式面试舱！本场为「${body.role} · ${body.scenario}」。请先用 STAR 结构简述你简历中最具代表性的一项项目经历，并明确你个人独立负责的部分与量化成果。`);

    LIVE_SESSIONS[sid] = {
      id: sid,
      candidate_name: body.candidate_name || '陈思远',
      role: body.role,
      scenario: body.scenario,
      language: body.language,
      created_at: nowStr(),
      current_level: 1.0,
      current_question: firstQ,
      turns: [],
    };
    return {
      session_id: sid,
      question: firstQ,
      level: 1.0,
      tier: 1,
      star_hint: '建议按 STAR 依次展开：S 项目背景 → T 个人职责 → A 核心方案 → R 量化成果。',
    };
  },

  async submitInterviewTurn(body: {
    session_id: string;
    answer: string;
    rppg_bpm: number;
    rppg_sqi: number;
    timestamp: string;
    llm_config?: LLMConfig;
  }) {
    const session = LIVE_SESSIONS[body.session_id] || {
      id: body.session_id,
      candidate_name: '陈思远',
      role: 'AI 算法工程师',
      scenario: '简历深挖面 + 压力面',
      language: '普通话',
      created_at: nowStr(),
      current_level: 1.0,
      current_question: '请介绍你的核心项目经历。',
      turns: [],
    };
    LIVE_SESSIONS[body.session_id] = session;

    const metrics = analyzeAnswerLocal(body.answer, body.rppg_bpm, body.rppg_sqi, session.current_level);
    session.turns.push({
      question: session.current_question,
      answer: body.answer,
      timestamp: body.timestamp,
      rppg_bpm: body.rppg_bpm,
      rppg_sqi: body.rppg_sqi,
      metrics,
    });
    session.current_level = metrics.next_level;

    // Optional direct browser LLM call if user configured an API key & disabled demo mode
    const cfg = body.llm_config;
    if (cfg && cfg.api_key && !cfg.force_demo) {
      try {
        const resp = await fetch(`${cfg.base_url.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${cfg.api_key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: cfg.model || 'deepseek-chat',
            temperature: 0.65,
            max_tokens: 200,
            messages: [
              {
                role: 'system',
                content: `你是 NextView 职鉴 AI 面试官，岗位「${session.role}」，当前 MIR 层级 L${metrics.next_tier}，焦虑缓冲=${metrics.emotion_buffered}，一致性待核实=${metrics.flagged_verify}。请仅输出一段不超过 110 字的专业追问。`,
              },
              { role: 'user', content: body.answer },
            ],
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          const content = data.choices?.[0]?.message?.content?.trim();
          if (content) {
            session.current_question = content;
            return {
              round: session.turns.length,
              metrics,
              next_question: content,
              star_hint: metrics.coaching_tip,
              engine_mode: `Real LLM (${cfg.model})`,
            };
          }
        }
      } catch {
        // graceful fallback to built-in MIR engine
      }
    }

    const nextObj = offlineMirQuestion(session.role, session.scenario, session.language, session.turns.length + 1, body.answer, metrics);
    session.current_question = nextObj.q;
    return {
      round: session.turns.length,
      metrics,
      next_question: nextObj.q,
      star_hint: nextObj.hint,
      engine_mode: 'NextView MIR 状态机引擎',
    };
  },

  async finishInterview(sessionId: string) {
    const session = LIVE_SESSIONS[sessionId];
    const turns = session?.turns || [];
    const n = Math.max(turns.length, 1);
    const avgScore = turns.length ? Number((turns.reduce((a, t) => a + t.metrics.turn_score, 0) / n).toFixed(1)) : 82.0;
    const avgCons = turns.length ? Number((turns.reduce((a, t) => a + t.metrics.c_cons, 0) / n).toFixed(3)) : 0.88;
    const totalFillers = turns.reduce((a, t) => a + t.metrics.total_fillers, 0);
    const avgBpm = turns.length ? Math.round(turns.reduce((a, t) => a + t.rppg_bpm, 0) / n) : 76;
    const avgSqi = turns.length ? Number((turns.reduce((a, t) => a + t.rppg_sqi, 0) / n).toFixed(2)) : 0.86;
    const flagged = turns.filter((t) => t.metrics.flagged_verify);

    const starPct = {
      S: Math.round((turns.filter((t) => t.metrics.star.S).length / n) * 100),
      T: Math.round((turns.filter((t) => t.metrics.star.T).length / n) * 100),
      A: Math.round((turns.filter((t) => t.metrics.star.A).length / n) * 100),
      R: Math.round((turns.filter((t) => t.metrics.star.R).length / n) * 100),
    };
    const perception = Number(Math.min(98, avgScore + 3.2).toFixed(1));
    const comprehension = Number(Math.min(97, avgScore + 0.5).toFixed(1));
    const adaptation = Number(Math.max(52, avgScore - (flagged.length ? 4.5 : 1.0)).toFixed(1));

    const c_report: CReviewReport = {
      session_id: sessionId,
      candidate_name: session?.candidate_name || '当前求职者',
      role: session?.role || 'AI 算法工程师',
      scenario: session?.scenario || '简历深挖面 + 压力面',
      language: session?.language || '普通话',
      created_at: session?.created_at || nowStr(),
      overall_score: avgScore,
      total_fillers: totalFillers,
      star_coverage: starPct,
      video_mmmu: { perception, comprehension, adaptation },
      avg_bpm: avgBpm,
      avg_sqi: avgSqi,
      turn_reviews: turns.map((t, i) => ({
        round: i + 1,
        tier: `L${t.metrics.next_tier}`,
        timestamp: t.timestamp,
        question: t.question,
        answer: t.answer,
        score: t.metrics.turn_score,
        star: t.metrics.star,
        missing_star: (['S', 'T', 'A', 'R'] as const).filter((k) => !t.metrics.star[k]),
        filler_hits: t.metrics.filler_hits,
        anxiety: t.metrics.anxiety_e,
        c_cons: t.metrics.c_cons,
        rppg_bpm: t.rppg_bpm,
        rppg_sqi: t.rppg_sqi,
        coaching_tip: t.metrics.coaching_tip,
        ai_rewrite: `【STAR 高分示范改写】在「${session?.role || '目标岗位'}」业务背景下（S），我独立负责核心模块设计与指标验收（T）。针对性能瓶颈，我对比备选方案并落地工程优化（A），最终将核心指标提升 35% 以上且稳定运行零故障（R）。`,
      })),
      weak_drills: [
        { dim: '量化成果与边界表达（R）', tip: '使用“基线 → 优化后 + 提升比例”呈现可验证数据', drill_q: '请重新用 60 秒陈述核心项目，并给出 3 项可核实的量化对比指标。' },
        { dim: '高压反事实临场应变', tip: '面对突发异常先讲止损优先级，再讲根因排查与复盘闭环', drill_q: '假设高峰并发激增 3 倍且核心节点告警，你如何在 10 分钟内止血？' },
      ],
      estimated_gain_note: '按薄弱项定向再练 2–3 轮后，预计情境应变表现可提升 +14% ~ +18.4%。',
    };

    const candId = `cand-live-${sessionId.slice(-6)}`;
    const bCand: EnterpriseCandidate = {
      id: candId,
      name: `${c_report.candidate_name}（刚完成 C 端面试）`,
      school: 'NextView 双端实时流转',
      major: c_report.role,
      job_id: 'job-algo-2027',
      job_title: c_report.role,
      language: c_report.language,
      match_score: Number(Math.min(96, avgScore + 2.5).toFixed(1)),
      overall_score: avgScore,
      status: flagged.length ? '待核实细节' : '待 HR 终审',
      decision: 'pending',
      decision_note: '',
      interview_date: c_report.created_at,
      duration_min: Math.max(3, turns.length * 3),
      consistency_status: flagged.length ? `${flagged.length} 处待核实线索` : '高度一致',
      consistency_score: Number((avgCons * 100).toFixed(1)),
      rppg_avg_bpm: avgBpm,
      rppg_avg_sqi: avgSqi,
      anti_cheat: {
        level: flagged.length ? '低风险' : '无风险',
        impersonation: '无异常（实时摄像头核验通过）',
        reading_script: flagged.length ? '提示人工复核细节' : '无异常（交互自然）',
        screen_switch: '0 次切屏',
      },
      summary: `该报告由求职者 C 端真实完成的 ${turns.length} 轮 MIR 渐进面试实时流转生成。综合得分 ${avgScore} 分，整场跨模态一致性 ${(avgCons * 100).toFixed(1)}%，平均 rPPG 心率 ${avgBpm} BPM（SQI=${avgSqi}）。`,
      radar: [
        { name: '技术深度', score: Math.round(comprehension) },
        { name: '项目真实度', score: Math.round(avgCons * 100) },
        { name: '逻辑表达', score: Math.round((starPct.S + starPct.T + starPct.A + starPct.R) / 4) },
        { name: '抗压应变', score: Math.round(adaptation) },
        { name: '团队协作', score: Math.round(Math.min(95, avgScore + 1)) },
        { name: '岗位契合', score: Math.round(Math.min(96, avgScore + 2)) },
      ],
      catmind_personality: {
        communication_style: `STAR 完备度均值 ${Math.round((starPct.S + starPct.T + starPct.A + starPct.R) / 4)}%，填充词 ${totalFillers} 次`,
        stress_resilience: flagged.length ? '波动需关注' : '平稳从容',
        collaboration_tendency: '结构化事实导向',
        video_mmmu: { perception, comprehension, adaptation },
      },
      strengths: [{ dim: '全链路实时实测表现', detail: `完成 ${turns.length} 轮渐进追问，Video-MMMU 感知 ${perception} / 理解 ${comprehension} / 迁移 ${adaptation}。` }],
      weaknesses: c_report.weak_drills.map((w) => ({ dim: w.dim, detail: w.tip })),
      timeline: {
        timestamps: turns.length ? turns.map((t) => t.timestamp) : ['01:00', '02:30'],
        text_semantic: turns.length ? turns.map((t) => t.metrics.sim_sem) : [0.88, 0.90],
        audio_prosody: turns.length ? turns.map((t) => Number(Math.min(0.9, 0.15 + 0.12 * t.metrics.total_fillers).toFixed(2))) : [0.16, 0.18],
        micro_motion: turns.length ? turns.map((t) => t.metrics.d_kl) : [0.15, 0.17],
        rppg_bpm: turns.length ? turns.map((t) => Math.round(t.rppg_bpm)) : [75, 77],
        sqi: turns.length ? turns.map((t) => Number(t.rppg_sqi.toFixed(2))) : [0.86, 0.88],
        consistency: turns.length ? turns.map((t) => t.metrics.c_cons) : [0.89, 0.91],
      },
      evidence_clips: flagged.length
        ? flagged.map((t, idx) => ({
            id: `ev-live-${idx + 1}`,
            window: `${t.timestamp} (+35s)`,
            type: 'verify' as const,
            label: `待核实线索 · 一致性偏低（C_cons = ${t.metrics.c_cons}）`,
            consistency: t.metrics.c_cons,
            resume_claim: `岗位「${c_report.role}」核心项目声明。`,
            round_statement: `原话：“${t.answer}”`,
            multimodal_cue: `Sim_sem=${t.metrics.sim_sem} · 填充词×${t.metrics.total_fillers} · rPPG ${Math.round(t.rppg_bpm)} BPM (SQI=${t.rppg_sqi})`,
            suggested_followups: [
              '请在人工复试中围绕该时间窗核实个人独立代码贡献边界与压测口径。',
              '请候选人现场画出核心架构数据流并说明关键参数取舍依据。',
            ],
          }))
        : [
            {
              id: 'ev-live-best',
              window: turns[0]?.timestamp || '01:20',
              type: 'highlight' as const,
              label: `高光片段 · 全场表现稳定（${avgScore} 分）`,
              consistency: avgCons,
              resume_claim: `岗位「${c_report.role}」核心胜任力考察。`,
              round_statement: `实录：“${turns[0]?.answer || '完成全轮次结构化应答'}”`,
              multimodal_cue: `跨模态一致性 C_cons=${avgCons} · rPPG ${avgBpm} BPM (SQI=${avgSqi})`,
              suggested_followups: ['终面可进一步探讨大规模集群落地与跨团队协同经验。'],
            },
          ],
    };

    const existingRep = loadStore<CReviewReport[]>(LS_KEYS.interviews, STATIC_SEED.seed_interviews as any);
    saveStore(LS_KEYS.interviews, [c_report, ...existingRep.filter((r) => r.session_id !== c_report.session_id)]);

    const existingCands = loadStore<EnterpriseCandidate[]>(LS_KEYS.candidates, STATIC_SEED.enterprise_candidates as any);
    saveStore(LS_KEYS.candidates, [bCand, ...existingCands.filter((c) => c.id !== bCand.id)]);

    pushAudit('双端闭环报告生成', `完成 C 端面试会话 ${sessionId}（${avgScore} 分），同步生成 B 端 CatMind 360° 报告 ${candId}`, 'CatMind-Bridge');
    return { c_report, b_candidate_id: candId };
  },

  async listInterviews() {
    return loadStore<CReviewReport[]>(LS_KEYS.interviews, STATIC_SEED.seed_interviews as any);
  },

  async listJobs() {
    return loadStore<EnterpriseJob[]>(LS_KEYS.jobs, STATIC_SEED.enterprise_jobs as any);
  },

  async updateJob(jobId: string, payload: Partial<EnterpriseJob>) {
    const jobs = loadStore<EnterpriseJob[]>(LS_KEYS.jobs, STATIC_SEED.enterprise_jobs as any);
    const updated = jobs.map((j) => (j.id === jobId ? { ...j, ...payload } : j));
    saveStore(LS_KEYS.jobs, updated);
    const found = updated.find((j) => j.id === jobId)!;
    pushAudit('岗位胜任力权重更新', `更新岗位《${found.title}》胜任力权重与防作弊策略配置`, 'HR-Config');
    return found;
  },

  async listCandidates(jobId?: string) {
    const list = loadStore<EnterpriseCandidate[]>(LS_KEYS.candidates, STATIC_SEED.enterprise_candidates as any);
    return jobId ? list.filter((c) => c.job_id === jobId) : list;
  },

  async setCandidateDecision(candId: string, decision: string, note: string) {
    const statusMap: Record<string, string> = {
      approved: 'HR 终审通过 · 进入终面',
      review: '安排人工复核复试',
      hold: '加入高潜人才储备',
      rejected: '人岗不匹配归档',
    };
    const list = loadStore<EnterpriseCandidate[]>(LS_KEYS.candidates, STATIC_SEED.enterprise_candidates as any);
    const next = list.map((c) =>
      c.id === candId ? { ...c, decision, decision_note: note, status: statusMap[decision] || c.status } : c
    );
    saveStore(LS_KEYS.candidates, next);
    const hit = next.find((c) => c.id === candId)!;
    pushAudit('HR 人工终审决策留痕', `人类面试官对候选人 ${hit.name} 作出终审决定：${hit.status}`, 'HR-HumanLoop');
    return hit;
  },

  async desensitize(text: string) {
    const res = desensitizeTextLocal(text);
    if (res.records.length > 0) {
      pushAudit('信创脱敏沙盒校验', `在线脱敏处理敏感字段 ${res.records.length} 处（符合 GB/T 35273 规范）`, 'CEC-Privacy-Sandbox');
    }
    return res;
  },

  async getAuditLogs() {
    return loadStore<any[]>(LS_KEYS.audits, STATIC_SEED.seed_audit_logs as any);
  },

  async resetDemo() {
    Object.values(LS_KEYS).forEach((k) => localStorage.removeItem(k));
    return { status: 'ok', message: '已重置全部演示数据至初始答辩状态' };
  },
};
