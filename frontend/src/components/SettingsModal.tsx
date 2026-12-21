import { useState } from 'react';
import { CheckCircle2, Cpu, KeyRound, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { api } from '../api';
import type { LLMConfig } from '../types';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  config: LLMConfig;
  onSave: (cfg: LLMConfig) => void;
}

export function SettingsModal({ open, onClose, config, onSave }: SettingsModalProps) {
  const [draft, setDraft] = useState<LLMConfig>(config);
  const [savedToast, setSavedToast] = useState(false);
  const [resetMsg, setResetMsg] = useState('');

  if (!open) return null;

  const handleSave = () => {
    onSave(draft);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00B578] text-white">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">推理引擎与信创合规配置</h3>
              <p className="text-xs text-slate-500">支持任意 OpenAI 兼容 API（DeepSeek / Qwen / vLLM）或零依赖演示模式</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDraft({ ...draft, force_demo: true })}
              className={`rounded-xl border p-3 text-left transition ${
                draft.force_demo
                  ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">内置 MIR 状态机引擎</span>
                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">推荐答辩</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                零外部网络延迟，100% 稳定触发 L1/L2/L3 追问、情绪缓冲与一致性核查。
              </p>
            </button>

            <button
              onClick={() => setDraft({ ...draft, force_demo: false })}
              className={`rounded-xl border p-3 text-left transition ${
                !draft.force_demo
                  ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">真实大模型 API 模式</span>
                <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">vLLM / LLM</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                调用下方配置的兼容接口实时生成个性化动态追问（失败自动平滑回退）。
              </p>
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-blue-600" />
              <span>OpenAI 兼容接口配置（可选）</span>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">API Base URL</label>
              <input
                value={draft.base_url}
                onChange={(e) => setDraft({ ...draft, base_url: e.target.value })}
                placeholder="https://api.deepseek.com/v1 或 http://localhost:8001/v1"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">模型名称 (Model)</label>
                <input
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                  placeholder="deepseek-chat / qwen-plus"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">API Key</label>
                <input
                  type="password"
                  value={draft.api_key}
                  onChange={(e) => setDraft({ ...draft, api_key: e.target.value })}
                  placeholder="sk-..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>信创合规与招聘伦理护栏状态：正常运行</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-emerald-800/90">
              已启用中国电子广西长城兼容模式与 GB/T 35273 简历入库自动脱敏；rPPG 生理心率与微运动一致性信号仅作为人类面试官复核参考线索，不直接做淘汰判定。
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <button
            onClick={async () => {
              const res = await api.resetDemo();
              setResetMsg(res.message);
              setTimeout(() => window.location.reload(), 700);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{resetMsg || '重置答辩演示数据'}</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-full bg-[#00B578] px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#009E68]"
            >
              {savedToast ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
              <span>{savedToast ? '已保存配置' : '保存配置'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
