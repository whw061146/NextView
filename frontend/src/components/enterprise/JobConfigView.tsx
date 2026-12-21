import { useMemo, useState } from 'react';
import { CheckCircle2, Globe2, Plus, Save, ShieldCheck, Sliders } from 'lucide-react';
import { api } from '../../api';
import { EChart } from '../EChart';
import type { EnterpriseJob } from '../../types';

interface JobConfigViewProps {
  jobs: EnterpriseJob[];
  selectedJob: EnterpriseJob | null;
  onSelectJob: (job: EnterpriseJob) => void;
  onJobUpdated: (job: EnterpriseJob) => void;
}

export function JobConfigView({
  jobs,
  selectedJob,
  onSelectJob,
  onJobUpdated,
}: JobConfigViewProps) {
  const job = selectedJob || jobs[0];
  const [draft, setDraft] = useState<EnterpriseJob | null>(job || null);
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync draft when switching job
  const current = draft && job && draft.id === job.id ? draft : job;

  const selectAnother = (j: EnterpriseJob) => {
    onSelectJob(j);
    setDraft(structuredClone(j));
    setSavedNotice(false);
  };

  const updateWeight = (idx: number, rawVal: number) => {
    if (!current) return;
    const nextWeights = current.weights.map((w, i) => (i === idx ? { ...w, weight: rawVal } : w));
    const sum = nextWeights.reduce((a, b) => a + b.weight, 0) || 1;
    const normalized = nextWeights.map((w) => ({ ...w, weight: Number((w.weight / sum).toFixed(3)) }));
    setDraft({ ...current, weights: normalized });
  };

  const handleSave = async () => {
    if (!current) return;
    setSaving(true);
    try {
      const updated = await api.updateJob(current.id, current);
      onJobUpdated(updated);
      setDraft(updated);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const radarOption = useMemo(() => {
    if (!current) return {};
    return {
      tooltip: {},
      radar: {
        radius: '66%',
        indicator: current.weights.map((w) => ({ name: w.label, max: 0.45 })),
        axisName: { color: '#334155', fontSize: 11, fontWeight: 600 },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: current.weights.map((w) => w.weight),
              name: '胜任力权重 ω_k',
              areaStyle: { color: 'rgba(13, 148, 136, 0.22)' },
              lineStyle: { color: '#0D9488', width: 2.5 },
              itemStyle: { color: '#0D9488' },
            },
          ],
        },
      ],
    };
  }, [current]);

  if (!current) return null;

  return (
    <div className="space-y-5">
      {/* Header & Job Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <span className="rounded-md bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-800">
            Step 1 · 岗位胜任力本体与考核权重配置
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">自定义岗位胜任力模型（ω_k）与防作弊护栏</h2>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-700"
        >
          {savedNotice ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          <span>{savedNotice ? '已同步至初筛引擎' : saving ? '保存中...' : '保存岗位模型配置'}</span>
        </button>
      </div>

      {/* Job Cards Strip */}
      <div className="grid gap-3 md:grid-cols-3">
        {jobs.map((j) => (
          <button
            key={j.id}
            onClick={() => selectAnother(j)}
            className={`rounded-2xl border p-4 text-left transition ${
              current.id === j.id
                ? 'border-teal-600 bg-teal-50/50 ring-2 ring-teal-600/15'
                : 'border-slate-200 bg-white hover:border-teal-300'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{j.department}</span>
              <span className="font-mono font-bold text-teal-700">{j.applicants_total.toLocaleString()} 投递</span>
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900">{j.title}</div>
            <div className="mt-2 flex flex-wrap gap-1">
              {j.languages.map((l) => (
                <span key={l} className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                  {l}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Sliders & Hard Skills */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Sliders className="h-4 w-4 text-teal-600" />
                胜任力考察权重 ω_k（自动归一化 Σω_k = 1.00）
              </span>
              <span className="font-mono text-xs font-bold text-teal-700">
                Σω = {current.weights.reduce((a, b) => a + b.weight, 0).toFixed(2)}
              </span>
            </div>
            <div className="space-y-3.5">
              {current.weights.map((w, idx) => (
                <div key={w.key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{w.label}</span>
                    <span className="font-mono font-bold text-teal-700">{Math.round(w.weight * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.45}
                    step={0.01}
                    value={w.weight}
                    onChange={(e) => updateWeight(idx, Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">图谱硬技能锚点 V_J（调节系数 γ = {current.hard_skill_gamma}）</span>
                <input
                  type="range"
                  min={0.1}
                  max={0.4}
                  step={0.05}
                  value={current.hard_skill_gamma}
                  onChange={(e) => setDraft({ ...current, hard_skill_gamma: Number(e.target.value) })}
                  className="w-28 accent-blue-600"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {current.hard_skills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-200"
                  >
                    {sk}
                    <button
                      onClick={() =>
                        setDraft({ ...current, hard_skills: current.hard_skills.filter((x) => x !== sk) })
                      }
                      className="ml-0.5 text-teal-500 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="新增必选硬技能锚点（如：CUDA / 金融合规）"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-teal-500"
                />
                <button
                  onClick={() => {
                    if (!newSkill.trim()) return;
                    setDraft({ ...current, hard_skills: [...current.hard_skills, newSkill.trim()] });
                    setNewSkill('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" /> 添加
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Radar Preview + Anti-Cheat & Multilingual Switches */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-bold text-slate-900">岗位胜任力权重画像实时预览</h3>
            <EChart option={radarOption} className="h-56 w-full" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>远程 AI 面试防作弊与多语种邀约策略</span>
            </div>
            {(
              [
                ['gaze_monitor', '视线焦点与面部微运动监测（防念稿搜答案）'],
                ['screen_switch', '浏览器切屏 / 截屏录屏监听'],
                ['voiceprint_verify', '全程声纹与单人出镜替考核验'],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-xs">
                <span className="font-medium text-slate-700">{label}</span>
                <input
                  type="checkbox"
                  checked={current.anti_cheat[k]}
                  onChange={(e) =>
                    setDraft({
                      ...current,
                      anti_cheat: { ...current.anti_cheat, [k]: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-teal-600"
                />
              </label>
            ))}

            <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2.5 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-blue-800">
                <Globe2 className="h-4 w-4" /> 自动邀约支持语种
              </span>
              <span className="font-bold text-blue-700">{current.languages.join(' · ')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
